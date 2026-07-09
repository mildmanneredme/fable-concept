'use client'

import Image from 'next/image'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  MotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'framer-motion'
import { useEffectsEnabled } from './useEffectsEnabled'

/** Scroll progress (0–1) of the surrounding scrub sequence, for overlay children. */
export const ScrubProgressContext = createContext<MotionValue<number> | null>(null)

export function useScrubProgress(): MotionValue<number> | null {
  return useContext(ScrubProgressContext)
}

interface ScrollScrubSequenceProps {
  /** URL prefix for desktop frames, e.g. "/revamp/hero/v1/desktop" */
  desktopBase: string
  /** URL prefix for mobile frames; falls back to desktopBase */
  mobileBase?: string
  frameCount: number
  /** Zero-padded digits in frame filenames (frame_001.avif → 3) */
  framePad?: number
  poster: string
  posterAlt: string
  /** Total scroll distance as viewport-heights (400 = 4 screens of scrub) */
  heightVh?: number
  /**
   * Ambient looping video shown while the sequence is at rest (progress ≈ 0).
   * Crossfades to the scrubbed canvas as soon as the user scrolls, and back
   * when they return to the top. Should visually match frame 1.
   */
  introLoopSrc?: string
  children?: React.ReactNode
}

const DECODED_WINDOW = 40 // max ImageBitmaps held decoded at once

/**
 * Cula-style scroll-scrubbed frame sequence. Splits into a static gate (this
 * component) and a client-only ScrubStage. useScroll({ target }) lives only in
 * ScrubStage, which never renders during SSR/hydration (effectsEnabled is false
 * until after hydration), avoiding framer-motion's "target ref not hydrated"
 * error.
 */
export function ScrollScrubSequence(props: ScrollScrubSequenceProps) {
  const effectsEnabled = useEffectsEnabled()

  if (!effectsEnabled) {
    return (
      <section className="relative min-h-[100dvh] overflow-hidden bg-[#0b1119]">
        <Image
          src={props.poster}
          alt={props.posterAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="relative z-10 h-full min-h-[100dvh]">{props.children}</div>
      </section>
    )
  }

  return <ScrubStage {...props} />
}

function ScrubStage({
  desktopBase,
  mobileBase,
  frameCount,
  framePad = 3,
  poster,
  posterAlt,
  heightVh = 400,
  introLoopSrc,
  children,
}: ScrollScrubSequenceProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const introVideoRef = useRef<HTMLVideoElement>(null)
  const [firstFrameDrawn, setFirstFrameDrawn] = useState(false)
  // At rest the ambient intro loop plays; once the user scrolls, the scrubbed
  // canvas takes over (with hysteresis so the boundary doesn't flicker)
  const [atRest, setAtRest] = useState(true)

  const pipeline = useRef({
    blobs: [] as (Blob | null)[],
    decoded: new Map<number, ImageBitmap>(),
    decoding: new Set<number>(),
    currentIndex: 0,
    lastDrawn: -1,
    direction: 1,
    rafPending: false,
    disposed: false,
  })

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start start', 'end end'],
  })
  const frameIndex = useTransform(scrollYProgress, [0, 1], [0, frameCount - 1])

  const frameUrl = useCallback(
    (i: number) => {
      const base =
        mobileBase && typeof window !== 'undefined' && window.innerWidth < 768
          ? mobileBase
          : desktopBase
      return `${base}/frame_${String(i + 1).padStart(framePad, '0')}.avif`
    },
    [desktopBase, mobileBase, framePad]
  )

  const draw = useCallback(() => {
    const p = pipeline.current
    p.rafPending = false
    if (p.disposed) return
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    let best = -1
    let bestDist = Infinity
    p.decoded.forEach((_bitmap, idx) => {
      const dist = Math.abs(idx - p.currentIndex)
      if (dist < bestDist) {
        bestDist = dist
        best = idx
      }
    })
    if (best === -1 || best === p.lastDrawn) return

    const bitmap = p.decoded.get(best)!
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const cssW = canvas.clientWidth
    const cssH = canvas.clientHeight
    if (canvas.width !== cssW * dpr || canvas.height !== cssH * dpr) {
      canvas.width = cssW * dpr
      canvas.height = cssH * dpr
    }
    const scale = Math.max(canvas.width / bitmap.width, canvas.height / bitmap.height)
    const sw = canvas.width / scale
    const sh = canvas.height / scale
    const sx = (bitmap.width - sw) / 2
    const sy = (bitmap.height - sh) / 2
    ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height)
    p.lastDrawn = best
    if (best === 0 || bestDist === 0) setFirstFrameDrawn(true)
  }, [])

  const ensureDecoded = useCallback(
    (idx: number) => {
      const p = pipeline.current
      const targets: number[] = []
      for (let step = 0; step <= 6; step++) {
        const t = idx + step * p.direction
        if (t >= 0 && t < frameCount) targets.push(t)
      }
      targets.forEach((t) => {
        if (p.decoded.has(t) || p.decoding.has(t)) return
        const blob = p.blobs[t]
        if (!blob) return
        p.decoding.add(t)
        createImageBitmap(blob)
          .then((bitmap) => {
            p.decoding.delete(t)
            if (p.disposed) {
              bitmap.close()
              return
            }
            p.decoded.set(t, bitmap)
            while (p.decoded.size > DECODED_WINDOW) {
              let far = -1
              let farDist = -1
              p.decoded.forEach((_b, i) => {
                const dist = Math.abs(i - p.currentIndex)
                if (dist > farDist) {
                  farDist = dist
                  far = i
                }
              })
              if (far === -1) break
              p.decoded.get(far)?.close()
              p.decoded.delete(far)
            }
            if (!p.rafPending) {
              p.rafPending = true
              requestAnimationFrame(draw)
            }
          })
          .catch(() => p.decoding.delete(t))
      })
    },
    [frameCount, draw]
  )

  useMotionValueEvent(frameIndex, 'change', (value) => {
    const p = pipeline.current
    const idx = Math.max(0, Math.min(frameCount - 1, Math.round(value)))
    p.direction = idx >= p.currentIndex ? 1 : -1
    p.currentIndex = idx
    ensureDecoded(idx)
    if (!p.rafPending) {
      p.rafPending = true
      requestAnimationFrame(draw)
    }
  })

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (!introLoopSrc) return
    setAtRest((prev) => (prev ? v < 0.008 : v < 0.003))
  })

  // Play the ambient loop only while it's visible; pause during the scrub
  useEffect(() => {
    const video = introVideoRef.current
    if (!video) return
    if (atRest) video.play().catch(() => {})
    else video.pause()
  }, [atRest])

  useEffect(() => {
    const p = pipeline.current
    p.disposed = false
    p.blobs = new Array(frameCount).fill(null)
    const order: number[] = []
    for (let i = 0; i < frameCount; i += 5) order.push(i)
    for (let i = 0; i < frameCount; i++) if (i % 5 !== 0) order.push(i)

    let cancelled = false
    ;(async () => {
      const CONCURRENCY = 6
      let cursor = 0
      await Promise.all(
        Array.from({ length: CONCURRENCY }, async () => {
          while (cursor < order.length && !cancelled) {
            const idx = order[cursor++]
            try {
              const res = await fetch(frameUrl(idx))
              if (res.ok) {
                p.blobs[idx] = await res.blob()
                if (Math.abs(idx - p.currentIndex) <= 6) ensureDecoded(p.currentIndex)
              }
            } catch {
              /* missing frame: nearest-frame drawing covers the gap */
            }
          }
        })
      )
    })()

    const handleResize = () => {
      p.lastDrawn = -1
      if (!p.rafPending) {
        p.rafPending = true
        requestAnimationFrame(draw)
      }
    }
    window.addEventListener('resize', handleResize)
    return () => {
      cancelled = true
      p.disposed = true
      window.removeEventListener('resize', handleResize)
      p.decoded.forEach((bitmap) => bitmap.close())
      p.decoded.clear()
      p.blobs = []
    }
  }, [frameCount, frameUrl, ensureDecoded, draw])

  return (
    <ScrubProgressContext.Provider value={scrollYProgress}>
      <div ref={wrapperRef} style={{ height: `${heightVh}vh` }} className="relative bg-[#0b1119]">
        <div className="sticky top-0 h-[100dvh] overflow-hidden">
          <Image
            src={poster}
            alt={posterAlt}
            fill
            priority
            sizes="100vw"
            className={`object-cover transition-opacity duration-500 ${
              firstFrameDrawn || (introLoopSrc && atRest) ? 'opacity-0' : 'opacity-100'
            }`}
          />
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
          {introLoopSrc && (
            <video
              ref={introVideoRef}
              src={introLoopSrc}
              poster={poster}
              muted
              loop
              autoPlay
              playsInline
              preload="auto"
              aria-hidden="true"
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                atRest ? 'opacity-100' : 'pointer-events-none opacity-0'
              }`}
            />
          )}
          <div className="absolute inset-0 z-10">{children}</div>
        </div>
      </div>
    </ScrubProgressContext.Provider>
  )
}
