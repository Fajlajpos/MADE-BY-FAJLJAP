'use client'

import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '@/lib/dom'

/**
 * Feeds the pointer's place over the hero into two CSS variables on the section (--mx, --my,
 * from -1 to 1, eased), which the atmosphere's layers use to shift by their depth. Only with a
 * fine pointer and motion allowed; stops while the hero is off screen.
 */
export function HeroParallax() {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const section = ref.current?.closest('section')
    if (!section || prefersReducedMotion() || !matchMedia('(pointer: fine)').matches) return
    let tx = 0
    let ty = 0
    let x = 0
    let y = 0
    let raf = 0
    const loop = () => {
      x += (tx - x) * 0.06
      y += (ty - y) * 0.06
      section.style.setProperty('--mx', x.toFixed(4))
      section.style.setProperty('--my', y.toFixed(4))
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(loop) : 0
    }
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / innerWidth) * 2 - 1
      ty = (e.clientY / innerHeight) * 2 - 1
      if (!raf) raf = requestAnimationFrame(loop)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])
  return <span ref={ref} hidden />
}
