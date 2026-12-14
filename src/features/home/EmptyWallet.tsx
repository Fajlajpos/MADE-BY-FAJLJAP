'use client'

import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import styles from './EmptyWallet.module.css'

/** how many shakes until it gives up what is (not) in it */
const SHAKES = 5

type Flight = { id: number; x: number; y: number }

/**
 * Easter egg: the wallet is empty. Every click shakes it a little; the fifth time a fly buzzes
 * out of it and off across the screen — that is all there is. Then it starts over.
 * An invisible button over the photo (the @fajlajpos tag stays on top and clickable). The fly
 * is drawn in a layer over the whole page (a portal), so nothing in the section can clip it.
 */
export function EmptyWallet() {
  const btn = useRef<HTMLButtonElement>(null)
  const count = useRef(0)
  const [fly, setFly] = useState<Flight | null>(null)

  const onClick = () => {
    const fig = btn.current?.closest('figure')
    if (!fig) return
    count.current += 1
    // shake it (restart the animation); the last clicks harder
    fig.removeAttribute('data-shake')
    void fig.offsetWidth
    fig.setAttribute('data-shake', count.current >= SHAKES - 1 ? 'hard' : '')
    if (count.current < SHAKES) return
    count.current = 0

    // out of the wallet's open top, a bit right of the middle
    const r = fig.getBoundingClientRect()
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!still) {
      setFly({ id: Date.now(), x: r.left + r.width * 0.58, y: r.top + r.height * 0.25 })
      buzz()
    }
  }

  return (
    <>
      <button ref={btn} type="button" className={styles.hit} onClick={onClick} aria-label="Zatřást peněženkou" />
      {fly && createPortal(<Fly key={fly.id} x={fly.x} y={fly.y} onDone={() => setFly(null)} />, document.body)}
    </>
  )
}

/** the fly: a wobbly, zig-zagging flight up and off the screen (a new path every time) */
function Fly({ x, y, onDone }: { x: number; y: number; onDone: () => void }) {
  const start = (el: SVGSVGElement | null) => {
    if (!el || el.dataset.go) return
    el.dataset.go = '1'
    const vw = window.innerWidth
    const side = Math.random() < 0.5 ? -1 : 1
    const pts: [number, number][] = [[0, 0]]
    // a few random zig-zags, rising, then out past the screen's edge
    for (let i = 1; i <= 7; i++) {
      pts.push([side * i * 40 + (Math.random() - 0.5) * 160, -i * 55 + (Math.random() - 0.5) * 70])
    }
    pts.push([side * (vw * 0.7 + 120), -y - 120])
    const frames = pts.map(([dx, dy], i) => {
      const prev = pts[Math.max(0, i - 1)]!
      const ang = (Math.atan2(dy - prev[1], dx - prev[0]) * 180) / Math.PI + 90
      return { transform: `translate(${dx}px, ${dy}px) rotate(${i ? ang : 0}deg) scale(${i ? 1 : 0.4})`, opacity: i === 0 ? 0 : 1 }
    })
    const a = el.animate(frames, { duration: 2600, easing: 'ease-in-out', fill: 'forwards' })
    a.onfinish = onDone
  }

  return (
    <svg ref={start} className={styles.fly} style={{ left: x - 22, top: y - 22 }} viewBox="0 0 44 44" width="44" height="44" aria-hidden="true">
      {/* wings: glassy, buzzing */}
      <g className={styles.wings}>
        <ellipse cx="14" cy="17" rx="9" ry="5" transform="rotate(-35 14 17)" fill="rgb(220 230 255 / 0.55)" stroke="rgb(255 255 255 / 0.5)" strokeWidth="0.6" />
        <ellipse cx="30" cy="17" rx="9" ry="5" transform="rotate(35 30 17)" fill="rgb(220 230 255 / 0.55)" stroke="rgb(255 255 255 / 0.5)" strokeWidth="0.6" />
      </g>
      {/* legs */}
      <g stroke="#1a1a1a" strokeWidth="1" strokeLinecap="round">
        <path d="M19 22 L13 26 M19 25 L13 30 M20 28 L15 33 M25 22 L31 26 M25 25 L31 30 M24 28 L29 33" />
      </g>
      {/* body, head, big red eyes */}
      <ellipse cx="22" cy="27" rx="5" ry="8" fill="#2a2d33" />
      <ellipse cx="22" cy="25" rx="3" ry="4" fill="#4a5a52" opacity="0.6" />
      <circle cx="22" cy="17" r="4.5" fill="#22252a" />
      <circle cx="19.3" cy="15.6" r="2.4" fill="#8e2a22" />
      <circle cx="24.7" cy="15.6" r="2.4" fill="#8e2a22" />
    </svg>
  )
}

/** a short buzz, made on the spot (no sound file): a rough, wobbling hum that fades away */
function buzz() {
  try {
    const W = window as unknown as { __eggCtx?: AudioContext }
    const ctx = (W.__eggCtx ??= new AudioContext())
    const t = ctx.currentTime
    const o = ctx.createOscillator()
    o.type = 'sawtooth'
    o.frequency.setValueAtTime(190, t)
    // the wobble of a fly's wings
    const lfo = ctx.createOscillator()
    const depth = ctx.createGain()
    lfo.frequency.value = 23
    depth.gain.value = 28
    lfo.connect(depth).connect(o.frequency)
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 900
    filter.Q.value = 1.2
    const v = ctx.createGain()
    v.gain.setValueAtTime(0, t)
    v.gain.linearRampToValueAtTime(0.09, t + 0.08)
    v.gain.setValueAtTime(0.09, t + 1.2)
    v.gain.exponentialRampToValueAtTime(0.0001, t + 2.5)
    o.connect(filter).connect(v).connect(ctx.destination)
    o.start(t)
    lfo.start(t)
    o.stop(t + 2.6)
    lfo.stop(t + 2.6)
  } catch {
    // no sound: fine
  }
}
