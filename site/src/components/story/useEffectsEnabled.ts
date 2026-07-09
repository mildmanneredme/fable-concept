'use client'

import { useSyncExternalStore } from 'react'

type NetworkInformation = { saveData?: boolean }

function subscribe(callback: () => void) {
  const mql = window.matchMedia('(prefers-reduced-motion: reduce)')
  mql.addEventListener('change', callback)
  return () => mql.removeEventListener('change', callback)
}

function getSnapshot(): boolean {
  if (document.body.dataset.effectsEnabled === 'false') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection
  if (connection?.saveData) return false
  return true
}

/**
 * Single gate for all marketing scroll/motion effects. The CSS kill-switch
 * ([data-effects-enabled="false"]) cannot stop framer-motion inline styles,
 * so every scroll primitive must check this instead. Also honors
 * prefers-reduced-motion and Data Saver.
 *
 * Returns false during SSR/first paint so fallback (static) content is what
 * hydrates; effects mount progressively after.
 */
export function useEffectsEnabled(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}
