'use client'

import { useEffect } from 'react'

const MAX_Y = 7
const MAX_X = 4

/**
 * Sleduj mě: the phone and the posts lean a little towards the cursor. Sets --rx / --ry on the
 * stage (data-tilt), eased every frame, only while the band is on screen. Mouse only; with
 * reduced motion it stays still.
 */
export function SocialTilt() {
  useEffect(() => {
    const stage = document.querySelector<HTMLElement>('[data-tilt]')
    if (!stage) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let tx = 0
    let ty = 0
    let x = 0
    let y = 0
    let raf = 0
    let visible = false

    const tick = () => {
      x += (tx - x) * 0.08
      y += (ty - y) * 0.08
      stage.style.setProperty('--ry', `${(x * MAX_Y).toFixed(3)}deg`)
      stage.style.setProperty('--rx', `${(-y * MAX_X).toFixed(3)}deg`)
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(tick) : 0
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const onMove = (e: PointerEvent) => {
      if (!visible) return
      const r = stage.getBoundingClientRect()
      tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2)))
      ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2)))
      kick()
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting
      if (!visible) {
        tx = 0
        ty = 0
        kick()
      }
    })
    io.observe(stage)
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [])
  return null
}
