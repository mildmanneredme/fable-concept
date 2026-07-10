'use client'

import Image from 'next/image'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import { ScrubProgressContext, useScrubProgress } from './ScrollScrubSequence'
import { useEffectsEnabled } from './useEffectsEnabled'

export interface StoryPhase {
  /** Ambient loop shown while this phase is at rest */
  loopSrc: string
  poster: string
  /** Step copy overlaid while the phase is at rest */
  content?: React.ReactNode
}

export interface StoryTransition {
  /** URL prefix of the scrubbed frame sequence morphing phase i → i+1 */
  desktopBase: string
  mobileBase?: string
  frameCount: number
}

interface PhaseScrubStoryProps {
  phases: StoryPhase[]
  /** length must be phases.length - 1 */
  transitions: StoryTransition[]
  framePad?: number
  /** Scroll distance each resting phase occupies (vh) */
  plateauVh?: number
  /** Scroll distance each morph occupies (vh) */
  transitionVh?: number
}

type Segment =
  | { type: 'plateau'; index: number; start: number; end: number }
  | { type: 'trans'; index: number; start: number; end: number }

const DECODED_WINDOW = 40
const FADE = 0.35 // fraction of a plateau over which its copy fades in/out
// One-click step timing. The curve is a fast attack (responds almost
// immediately to the gesture), a long constant-velocity cruise (the morph
// plays steadily instead of sprinting through an ease-in-out midpoint),
// then a gentle deceleration into the next phase.
const STEP_DURATION_MS = 3600
const ATTACK = 0.12 // fraction of duration accelerating
const CRUISE_END = 0.72 // cruise until here, then decelerate

/**
 * A chained scroll story: each phase rests on an ambient loop video with its
 * copy visible; scrolling scrubs a pre-rendered transition sequence that
 * morphs one phase into the next (same technique as the homepage hero,
 * generalized to N states). Effects-off fallback renders plain stacked
 * poster sections.
 */
export function PhaseScrubStory(props: PhaseScrubStoryProps) {
  const effectsEnabled = useEffectsEnabled()

  if (!effectsEnabled) {
    // Reduced-motion / effects-off: four stacked framed cards on white.
    return (
      <div style={{ background: 'var(--bg)' }}>
        {props.phases.map((phase, i) => (
          <section key={i} className="section" style={{ paddingBlock: 'clamp(2rem, 5vw, 3.5rem)' }}>
            <div className="container">
              <div style={{ display: 'grid', gap: '1.4rem', maxWidth: '62rem', marginInline: 'auto' }}>
                <StepperDots count={props.phases.length} active={i} />
                {phase.content}
                <div
                  className="card"
                  style={{
                    position: 'relative',
                    overflow: 'hidden',
                    borderRadius: 'var(--r-modal)',
                    aspectRatio: '16 / 9',
                    background: '#0b1119',
                  }}
                >
                  <Image src={phase.poster} alt="" aria-hidden fill sizes="100vw" className="object-cover" />
                </div>
              </div>
            </div>
          </section>
        ))}
      </div>
    )
  }
  return <StoryStage {...props} />
}

/** Numbered-circle stepper with dotted connectors; blue up to the active phase. */
function StepperDots({ count, active }: { count: number; active: number }) {
  return (
    <div role="presentation" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', maxWidth: '30rem' }}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', flex: i < count - 1 ? 1 : '0 0 auto' }}>
          <span className={`step-circle${i === active ? ' is-active' : i < active ? ' is-done' : ''}`}>
            {i + 1}
          </span>
          {i < count - 1 && <span className={`step-connector${i < active ? ' is-done' : ''}`} />}
        </div>
      ))}
    </div>
  )
}

function StoryStage({
  phases,
  transitions,
  framePad = 3,
  plateauVh = 90,
  transitionVh = 160,
}: PhaseScrubStoryProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([])

  // Segment map over 0..1 of total scroll
  const totalVh = phases.length * plateauVh + transitions.length * transitionVh
  const segments: Segment[] = useMemo(() => {
    const segs: Segment[] = []
    let cursor = 0
    phases.forEach((_, i) => {
      segs.push({ type: 'plateau', index: i, start: cursor / totalVh, end: (cursor + plateauVh) / totalVh })
      cursor += plateauVh
      if (i < transitions.length) {
        segs.push({ type: 'trans', index: i, start: cursor / totalVh, end: (cursor + transitionVh) / totalVh })
        cursor += transitionVh
      }
    })
    return segs
  }, [phases, transitions, plateauVh, transitionVh, totalVh])

  const [activePhase, setActivePhase] = useState(0)
  const [inTransition, setInTransition] = useState(false)

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start start', 'end end'],
  })

  const pipeline = useRef({
    blobs: transitions.map((t) => new Array<Blob | null>(t.frameCount).fill(null)),
    decoded: new Map<string, ImageBitmap>(),
    decoding: new Set<string>(),
    currentTrans: 0,
    currentFrame: 0,
    lastDrawnKey: '',
    rafPending: false,
    disposed: false,
  })

  const frameUrl = useCallback(
    (t: number, i: number) => {
      const tr = transitions[t]
      const base =
        tr.mobileBase && typeof window !== 'undefined' && window.innerWidth < 768
          ? tr.mobileBase
          : tr.desktopBase
      return `${base}/frame_${String(i + 1).padStart(framePad, '0')}.avif`
    },
    [transitions, framePad]
  )

  const draw = useCallback(() => {
    const p = pipeline.current
    p.rafPending = false
    if (p.disposed) return
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    // nearest decoded frame within the current transition
    let bestKey = ''
    let bestDist = Infinity
    p.decoded.forEach((_bmp, key) => {
      const [t, f] = key.split(':').map(Number)
      if (t !== p.currentTrans) return
      const dist = Math.abs(f - p.currentFrame)
      if (dist < bestDist) {
        bestDist = dist
        bestKey = key
      }
    })
    if (!bestKey || bestKey === p.lastDrawnKey) return

    const bitmap = p.decoded.get(bestKey)!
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
    ctx.drawImage(bitmap, (bitmap.width - sw) / 2, (bitmap.height - sh) / 2, sw, sh, 0, 0, canvas.width, canvas.height)
    p.lastDrawnKey = bestKey
  }, [])

  const ensureDecoded = useCallback(
    (t: number, frame: number) => {
      const p = pipeline.current
      for (let step = -2; step <= 6; step++) {
        const f = frame + step
        if (f < 0 || f >= transitions[t].frameCount) continue
        const key = `${t}:${f}`
        if (p.decoded.has(key) || p.decoding.has(key)) continue
        const blob = p.blobs[t][f]
        if (!blob) continue
        p.decoding.add(key)
        createImageBitmap(blob)
          .then((bitmap) => {
            p.decoding.delete(key)
            if (p.disposed) {
              bitmap.close()
              return
            }
            p.decoded.set(key, bitmap)
            while (p.decoded.size > DECODED_WINDOW) {
              let farKey = ''
              let farDist = -1
              p.decoded.forEach((_b, k) => {
                const [kt, kf] = k.split(':').map(Number)
                const dist = kt === p.currentTrans ? Math.abs(kf - p.currentFrame) : 1000 + Math.abs(kt - p.currentTrans) * 100
                if (dist > farDist) {
                  farDist = dist
                  farKey = k
                }
              })
              if (!farKey) break
              p.decoded.get(farKey)?.close()
              p.decoded.delete(farKey)
            }
            if (!p.rafPending) {
              p.rafPending = true
              requestAnimationFrame(draw)
            }
          })
          .catch(() => p.decoding.delete(key))
      }
    },
    [transitions, draw]
  )

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const p = pipeline.current
    const seg =
      segments.find((s) => v >= s.start && v < s.end) ?? segments[v <= 0 ? 0 : segments.length - 1]
    if (seg.type === 'plateau') {
      setActivePhase(seg.index)
      setInTransition(false)
    } else {
      const local = (v - seg.start) / (seg.end - seg.start)
      const frameCount = transitions[seg.index].frameCount
      p.currentTrans = seg.index
      p.currentFrame = Math.max(0, Math.min(frameCount - 1, Math.round(local * (frameCount - 1))))
      // show the origin phase's copy fading through; mark transition active
      setActivePhase(local < 0.5 ? seg.index : seg.index + 1)
      setInTransition(true)
      ensureDecoded(seg.index, p.currentFrame)
      if (!p.rafPending) {
        p.rafPending = true
        requestAnimationFrame(draw)
      }
    }
  })

  // Play only the resting phase's loop
  useEffect(() => {
    videoRefs.current.forEach((video, i) => {
      if (!video) return
      if (!inTransition && i === activePhase) video.play().catch(() => {})
      else video.pause()
    })
  }, [activePhase, inTransition])

  // One-click phase stepping: while the story is pinned, a wheel gesture
  // animates the scroll to the next/previous plateau with ease-in-out timing,
  // so each transition ramps up to speed and settles gently. Scrollbar drags
  // and touch scrolling remain native; at the story's edges the wheel is
  // released so the page scrolls on naturally.
  const stepper = useRef({ animating: false, raf: 0, cooldownUntil: 0, accum: 0, lastWheelTs: 0 })
  useEffect(() => {
    const wrapper = wrapperRef.current
    if (!wrapper) return
    const s = stepper.current
    const plateauCenters = segments
      .filter((seg): seg is Extract<Segment, { type: 'plateau' }> => seg.type === 'plateau')
      .map((seg) => (seg.start + seg.end) / 2)

    // Piecewise C1 curve: quadratic attack → constant velocity → quadratic
    // landing. Cruise velocity v satisfies v·(ATTACK/2 + (CRUISE_END-ATTACK)
    // + (1-CRUISE_END)/2) = 1.
    const v = 1 / (ATTACK / 2 + (CRUISE_END - ATTACK) + (1 - CRUISE_END) / 2)
    const ease = (t: number) => {
      if (t < ATTACK) return (v * t * t) / (2 * ATTACK)
      if (t <= CRUISE_END) return v * (t - ATTACK / 2)
      const r = 1 - t
      return 1 - (v * r * r) / (2 * (1 - CRUISE_END))
    }

    const animateTo = (targetY: number, duration: number) => {
      s.animating = true
      const startY = window.scrollY
      const startTs = performance.now()
      // The scroll position this animation last drove to. If the real scrollY has
      // moved away from it by more than a few px between frames, something else is
      // driving the scroll (a scrollbar drag, or Home/End/PageDown which we don't
      // intercept) — yield instead of fighting it ~60x/second.
      let lastSet = startY
      const tick = (now: number) => {
        if (Math.abs(window.scrollY - lastSet) > 4) {
          s.animating = false
          s.cooldownUntil = performance.now() + 400
          return
        }
        const t = Math.min(1, (now - startTs) / duration)
        // behavior:'instant' so the per-frame rAF scroll drives position directly;
        // a host `scroll-behavior:smooth` otherwise damps it (freeze-then-snap).
        window.scrollTo({ top: startY + (targetY - startY) * ease(t), behavior: 'instant' })
        lastSet = window.scrollY
        if (t < 1 && s.animating) {
          s.raf = requestAnimationFrame(tick)
        } else {
          s.animating = false
          s.cooldownUntil = performance.now() + 400 // swallow trackpad inertia tail
        }
      }
      s.raf = requestAnimationFrame(tick)
    }

    const isEngaged = () => {
      const rect = wrapper.getBoundingClientRect()
      // 2px tolerance: mobile URL-bar show/hide jitters the viewport height
      return rect.top <= 2 && rect.bottom >= window.innerHeight - 2
    }

    /** Returns true if a step was started (or the edge released control). */
    const triggerStep = (dir: 1 | -1): 'stepped' | 'release' => {
      const rect = wrapper.getBoundingClientRect()
      const scrollable = wrapper.offsetHeight - window.innerHeight
      const wrapperTop = rect.top + window.scrollY
      const progress = (window.scrollY - wrapperTop) / scrollable
      let nearest = 0
      plateauCenters.forEach((c, i) => {
        if (Math.abs(c - progress) < Math.abs(plateauCenters[nearest] - progress)) nearest = i
      })
      const target = nearest + dir
      // At either edge, hand control back to native scrolling
      if (target < 0 || target >= plateauCenters.length) return 'release'
      animateTo(wrapperTop + plateauCenters[target] * scrollable, STEP_DURATION_MS)
      return 'stepped'
    }

    const onWheel = (event: WheelEvent) => {
      if (!isEngaged()) return
      const now = performance.now()
      if (s.animating || now < s.cooldownUntil) {
        // An ongoing gesture (or its inertia tail) keeps extending the
        // swallow window: however long the user scrolls continuously, it
        // still counts as ONE click. A new step needs a pause + fresh scroll.
        if (now < s.cooldownUntil) s.cooldownUntil = Math.max(s.cooldownUntil, now + 300)
        event.preventDefault()
        return
      }
      if (now - s.lastWheelTs > 250) s.accum = 0
      s.lastWheelTs = now
      s.accum += event.deltaY
      // Near-instant response: the first meaningful wheel tick triggers
      if (Math.abs(s.accum) < 8) {
        event.preventDefault()
        return
      }
      const dir = s.accum > 0 ? 1 : -1
      s.accum = 0
      if (triggerStep(dir) === 'stepped') event.preventDefault()
    }

    // Touch: one swipe = one step. The first decisive move of a gesture picks
    // the direction and triggers the step; the rest of that gesture (and any
    // drag during the animation/cooldown) is swallowed, so a long drag still
    // counts as ONE tick. At the story's edges the gesture is released
    // untouched so native scrolling carries the user out.
    const touch = { active: false, startY: 0, decided: false, hijacked: false }
    const onTouchStart = (event: TouchEvent) => {
      if (!isEngaged()) return
      touch.active = true
      touch.decided = false
      touch.hijacked = false
      touch.startY = event.touches[0].clientY
    }
    const onTouchMove = (event: TouchEvent) => {
      if (!touch.active || !isEngaged()) return
      const now = performance.now()
      if (s.animating || now < s.cooldownUntil) {
        if (now < s.cooldownUntil) s.cooldownUntil = Math.max(s.cooldownUntil, now + 300)
        event.preventDefault()
        return
      }
      const dy = touch.startY - event.touches[0].clientY // >0 = swipe up = advance
      if (!touch.decided) {
        if (Math.abs(dy) < 8) {
          event.preventDefault() // hold still until the direction is clear
          return
        }
        touch.decided = true
        const dir: 1 | -1 = dy > 0 ? 1 : -1
        if (triggerStep(dir) === 'stepped') {
          touch.hijacked = true
          event.preventDefault()
        }
        // edge: release — stop preventing and native scroll takes the gesture
      } else if (touch.hijacked) {
        event.preventDefault()
      }
    }
    const onTouchEnd = () => {
      touch.active = false
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
      const target = event.target as HTMLElement | null
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return
      if (!isEngaged()) return
      if (s.animating || performance.now() < s.cooldownUntil) {
        event.preventDefault()
        return
      }
      const dir = event.key === 'ArrowDown' ? 1 : -1
      if (triggerStep(dir) === 'stepped') event.preventDefault()
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
      cancelAnimationFrame(s.raf)
      s.animating = false
    }
  }, [segments])

  // Fetch all transition frames: coarse pass across every transition first
  useEffect(() => {
    const p = pipeline.current
    p.disposed = false
    const order: [number, number][] = []
    transitions.forEach((t, ti) => {
      for (let f = 0; f < t.frameCount; f += 5) order.push([ti, f])
    })
    transitions.forEach((t, ti) => {
      for (let f = 0; f < t.frameCount; f++) if (f % 5 !== 0) order.push([ti, f])
    })
    let cancelled = false
    ;(async () => {
      const CONCURRENCY = 6
      let cursor = 0
      await Promise.all(
        Array.from({ length: CONCURRENCY }, async () => {
          while (cursor < order.length && !cancelled) {
            const [ti, f] = order[cursor++]
            try {
              const res = await fetch(frameUrl(ti, f))
              if (res.ok) p.blobs[ti][f] = await res.blob()
            } catch {
              /* nearest-frame drawing covers gaps */
            }
          }
        })
      )
    })()
    const handleResize = () => {
      p.lastDrawnKey = ''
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
      p.decoded.forEach((b) => b.close())
      p.decoded.clear()
    }
  }, [transitions, frameUrl, draw])

  return (
    <ScrubProgressContext.Provider value={scrollYProgress}>
      <div ref={wrapperRef} style={{ height: `${totalVh}vh`, background: 'var(--bg)' }} className="relative">
        <div className="sticky top-0 h-[100dvh] overflow-hidden">
          <div
            className="container"
            style={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              paddingTop: 'clamp(1.5rem, 4vh, 2.5rem)',
              paddingBottom: 'clamp(1.5rem, 4vh, 2.5rem)',
            }}
          >
            {/* Numbered-circle stepper (phase 1→N) */}
            <StepperDots count={phases.length} active={activePhase} />

            {/* Phase copy above the frame, cross-fading per plateau */}
            <div style={{ position: 'relative', flex: '0 0 auto', height: 'clamp(190px, 30vh, 270px)', marginTop: '1.3rem' }}>
              {phases.map((phase, i) => {
                if (!phase.content) return null
                const seg = segments.find((s) => s.type === 'plateau' && s.index === i)!
                return (
                  <PhaseCopy key={`copy-${i}`} start={seg.start} end={seg.end} isFirst={i === 0}>
                    {phase.content}
                  </PhaseCopy>
                )
              })}
            </div>

            {/* Framed cinematic card on white */}
            <div style={{ flex: '1 1 auto', minHeight: 0, display: 'flex' }}>
              <div
                style={{
                  position: 'relative',
                  flex: 1,
                  minHeight: 0,
                  borderRadius: 'var(--r-modal)',
                  border: '1px solid var(--line)',
                  overflow: 'hidden',
                  background: '#0b1119',
                }}
              >
                {/* Poster of phase 1 behind everything (LCP + pre-video paint). */}
                <Image src={phases[0].poster} alt="" aria-hidden fill priority sizes="100vw" className="object-cover" />
                {/* Scrub canvas. Never faded: retains the last transition frame. */}
                <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
                {/* One ambient loop per phase; only the resting one is visible/playing */}
                {phases.map((phase, i) => (
                  <video
                    key={i}
                    ref={(el) => {
                      videoRefs.current[i] = el
                    }}
                    src={phase.loopSrc}
                    poster={phase.poster}
                    muted
                    loop
                    playsInline
                    preload={i === 0 ? 'auto' : 'metadata'}
                    aria-hidden="true"
                    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
                      !inTransition && activePhase === i ? 'opacity-100' : 'pointer-events-none opacity-0'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ScrubProgressContext.Provider>
  )
}

function PhaseCopy({
  start,
  end,
  isFirst,
  children,
}: {
  start: number
  end: number
  isFirst: boolean
  children: React.ReactNode
}) {
  const progress = useScrubProgressValue()
  const span = end - start
  const opacity = useTransform(progress, (v: number) => {
    const fadeInEnd = start + span * FADE
    const fadeOutStart = end - span * FADE
    if (v <= start) return isFirst ? 1 : 0
    if (v < fadeInEnd) return isFirst ? 1 : (v - start) / (fadeInEnd - start)
    if (v <= fadeOutStart) return 1
    if (v < end) return 1 - (v - fadeOutStart) / (end - fadeOutStart)
    return 0
  })
  // Hidden copy must not intercept clicks: phases may carry interactive
  // content (pointer-events-auto inside), so hide the layer entirely at ~0.
  const visibility = useTransform(opacity, (o) => (o < 0.03 ? 'hidden' : 'visible'))
  return (
    <motion.div style={{ opacity, visibility }} className="pointer-events-none absolute inset-0">
      {children}
    </motion.div>
  )
}

/** Non-null variant of useScrubProgress for use inside the story only. */
function useScrubProgressValue() {
  const progress = useScrubProgress()
  if (!progress) throw new Error('PhaseCopy must render inside PhaseScrubStory')
  return progress
}
