'use client'

import { useEffect, useRef } from 'react'

/**
 * A point of the flight. `page`: `top` is in page coordinates (it sits on something and scrolls
 * with it); otherwise it is on screen (off an edge, between perches). `o`: opacity.
 */
type Stop = { y: number; x: number; top: number; w: number; page?: boolean; o?: number }

/**
 * How it leaves a perch or comes to one: along the left / right edge (half peeking in, so you
 * see it fly), shrinking / popping in place, or `direct` — a straight flight to the next seat.
 */
/** how strong its light is while it still sits in the hero (it comes up in full as you scroll) */
const HERO_LEVEL = 0.15

type Way ='left' | 'right' | 'poof' | 'direct'

type Perch = {
  /** scroll position from which it sits there, and until which */
  from: number
  to: number
  seat: Omit<Stop, 'y'>
  enter: Way
  leave: Way
}

/**
 * Me on the cloud, flying down the page with you — planned so it never covers anything:
 *
 *  hero      sits in its place in the hero, then takes off to the right edge
 *  video     glides down the right edge past the camera
 *  services  swoops in and sits on the end of the heading row above the cards
 *  process   glides down the right edge again and drops into the installer's panel
 *  work      flies off to the left and is gone — the projects have the stage
 *  about     comes back along the left edge and lands on the wallet, later slips into it
 *  prices    comes out on the left beside the PRICES title, then off that way (the questions)
 *  contact   swoops in from the right edge onto the phone and stays on it
 *
 * Where it sits it is pinned to the content (page coordinates), so it scrolls with it and never
 * drifts over text; between perches it flies along the screen's edge, half peeking in, or now
 * and then straight across; it is only gone where that makes sense (the projects, the wallet). It leans into the direction it flies. Phones skip the perches
 * beside headings (no room there). Off under reduced motion (the hero photo then stays put).
 */
export function CloudBuddy() {
  const ref = useRef<HTMLDivElement>(null)
  const tilt = useRef<HTMLDivElement>(null)
  const light = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    const slot = document.querySelector<HTMLElement>('[data-cloud-slot]')
    if (!el || !slot || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    document.documentElement.dataset.cloudFlying = ''

    let stops: Stop[] = []
    const build = () => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      const sy = window.scrollY
      const narrow = vw < 768
      const edge = narrow ? 12 : 24
      const img = el.querySelector('img')
      const aspect = img?.naturalWidth ? img.naturalHeight / img.naturalWidth : 0.8
      const rect = (q: string) => {
        const e = [...document.querySelectorAll<HTMLElement>(q)].find((n) => n.offsetWidth > 0)
        if (!e) return null
        const r = e.getBoundingClientRect()
        return { left: r.left, right: r.right, top: r.top + sy, bottom: r.bottom + sy, width: r.width, height: r.height }
      }
      // from when an anchor is coming up the screen until it is well up
      const span = (top: number, height: number) => {
        const from = top - vh * 0.72
        return { from, to: Math.max(from + vh * 0.35, top + Math.min(height, vh) * 0.45 - vh * 0.2) }
      }

      const perches: Perch[] = []

      // services: on the right end of the heading row, above the cards
      const sv = narrow ? null : rect('[data-cloud-perch="services"]')
      if (sv) {
        const w = Math.min(230, vw * 0.17)
        perches.push({
          ...span(sv.top, sv.height),
          seat: { x: vw - edge - w - 20, top: sv.bottom - w * aspect + 8, w, page: true },
          enter: 'right',
          leave: 'right',
        })
      }

      // process: in the installer's panel
      const dk = rect('[data-cloud-dock]')
      if (dk) {
        const w = Math.min(dk.width * 0.8, (dk.height * 1.08) / aspect)
        perches.push({
          from: dk.top - vh * 0.8,
          to: dk.top - vh * 0.02,
          seat: { x: dk.left + (dk.width - w) / 2, top: dk.bottom - w * aspect - 4, w, page: true },
          enter: 'right',
          leave: 'left',
        })
      }

      // about: sits on the wallet's top edge, then slips into it
      const wl = rect('[data-cloud-perch="wallet"]')
      if (wl) {
        const w = Math.min(narrow ? 130 : 210, vw * (narrow ? 0.3 : 0.16))
        perches.push({
          ...span(wl.top, wl.height),
          seat: { x: wl.left + wl.width * 0.72 - w / 2, top: wl.top + wl.height * 0.1 - w * aspect * 0.78, w, page: true },
          // flies in from the left edge and lands on it, later slips into it
          enter: 'left',
          leave: 'poof',
        })
      }

      // prices: pops up beside the PRICES title
      const pr = narrow ? null : rect('[data-cloud-perch="prices"]')
      if (pr) {
        const w = Math.min(200, vw * 0.15)
        perches.push({
          ...span(pr.top, pr.height),
          seat: { x: Math.max(edge, pr.left - w * 1.2), top: pr.top + pr.height / 2 - (w * aspect) / 2, w, page: true },
          // comes out on the left; flies off that way again before the questions
          enter: 'left',
          leave: 'left',
        })
      }

      // contact: lands on the phone (the chat on a phone) and stays
      const ph = rect('[data-phone]')
      if (ph) {
        const w = Math.min(260, vw * (narrow ? 0.4 : 0.2))
        perches.push({
          from: ph.top - vh * 0.75,
          to: Number.POSITIVE_INFINITY,
          seat: { x: ph.left + ph.width / 2 - w / 2, top: ph.top - w * 0.55, w, page: true },
          // swoops in from the right edge, beside the phone
          enter: 'right',
          leave: 'right',
        })
      }

      perches.sort((a, b) => a.from - b.from)

      // the seat, moved to an edge (half peeking in: visible) or shrunk to nothing in place
      const away = (s: Perch['seat'], way: Way, y: number, hidden = false): Stop => {
        if (way === 'poof') return { y, x: s.x + s.w / 2, top: s.top + (s.w * aspect) / 2, w: 0, page: true, o: 0 }
        const t = s.page ? s.top - y : s.top
        const top = Math.min(vh * 0.7, Math.max(vh * 0.12, t))
        const w = s.w * 0.75
        const left = way === 'left'
        // hidden: fully past the edge and faded, for the long stretches it is away
        if (hidden) return { y, x: left ? -w - 80 : vw + 80, top, w, o: 0 }
        return { y, x: left ? -w * 0.4 : vw - w * 0.6, top, w }
      }

      // the start: exactly over the hero slot; as the hero scrolls away it takes off to the right
      // edge and glides down it to the next seat
      const r = slot.getBoundingClientRect()
      const hero: Perch = {
        from: 0,
        to: vh * 0.15,
        seat: { x: r.left, top: r.top + sy, w: r.width, page: true },
        enter: 'direct',
        leave: 'right',
      }
      stops = []
      let prev: Perch | null = null
      let last = -1
      for (const p of [hero, ...perches]) {
        if (p.to <= last + 10) continue
        const from = Math.max(p.from, last + vh * 0.15)
        if (prev) {
          const out = prev.leave
          const inn = p.enter
          const gap = from - last
          if (out === 'direct' || inn === 'direct') {
            // a straight flight from the last seat to this one: nothing to add
          } else {
            const a = away(prev.seat, out, last + Math.min(vh * 0.3, gap * 0.35))
            const b = away(p.seat, inn, from - Math.min(vh * 0.3, gap * 0.35))
            stops.push(a)
            // the same edge and not too far: it glides along it, in sight. Otherwise it is gone
            // for a while (past the edge, or into the wallet) and comes back on the other side
            const glide = out === inn && out !== 'poof' && b.y - a.y < vh * 1.1
            if (!glide) {
              if (out !== 'poof') stops.push(away(prev.seat, out, a.y + vh * 0.12, true))
              if (inn !== 'poof') stops.push(away(p.seat, inn, b.y - vh * 0.12, true))
            }
            stops.push(b)
          }
        }
        stops.push({ y: from, ...p.seat })
        if (Number.isFinite(p.to)) {
          stops.push({ y: p.to, ...p.seat })
          last = p.to
        } else last = from
        prev = p
      }
      stops.sort((a, b) => a.y - b.y)
    }

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t
    const ease = (t: number) => t * t * (3 - 2 * t)
    let raf = 0
    let lastX = 0
    let still = 0
    const update = () => {
      raf = 0
      const y = window.scrollY
      let i = 0
      while (i < stops.length - 1 && stops[i + 1]!.y <= y) i++
      const a = stops[i]!
      const b = stops[Math.min(i + 1, stops.length - 1)]!
      const t = b === a ? 0 : ease(Math.min(1, Math.max(0, (y - a.y) / (b.y - a.y))))
      const aTop = a.page ? a.top - y : a.top
      const bTop = b.page ? b.top - y : b.top
      const x = lerp(a.x, b.x, t)
      const top = lerp(aTop, bTop, t)
      const w = lerp(a.w, b.w, t)
      const o = lerp(a.o ?? 1, b.o ?? 1, t)
      el.style.width = `${w.toFixed(1)}px`
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${top.toFixed(1)}px, 0)`
      el.style.opacity = o.toFixed(3)
      // the light: barely there in the hero, comes up in full over the first ~40% of a screen
      const k = ease(Math.min(1, y / (window.innerHeight * 0.4)))
      light.current?.style.setProperty('--level', lerp(HERO_LEVEL, 1, k).toFixed(3))
      // lean into the flight, then settle back when the scroll stops
      const dx = x - lastX
      lastX = x
      if (tilt.current) tilt.current.style.rotate = `${Math.max(-12, Math.min(12, dx * 0.5)).toFixed(2)}deg`
      window.clearTimeout(still)
      still = window.setTimeout(() => {
        if (tilt.current) tilt.current.style.rotate = '0deg'
      }, 140)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    const onResize = () => {
      build()
      onScroll()
    }
    build()
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    // the page settles (fonts, images, the camera opening): measure again
    const t1 = window.setTimeout(onResize, 1200)
    const t2 = window.setTimeout(onResize, 4000)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(still)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      delete document.documentElement.dataset.cloudFlying
    }
  }, [])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={{ position: 'fixed', left: 0, top: 0, zIndex: 30, width: 0, opacity: 0, pointerEvents: 'none', willChange: 'transform, width, opacity' }}
    >
      <div ref={tilt} style={{ position: 'relative', isolation: 'isolate', transition: 'rotate 450ms cubic-bezier(0.22, 1, 0.36, 1)', transformOrigin: '50% 80%' }}>
        {/* the light it gives off into the dark around it (as in the hero) */}
        <span ref={light} className="cloud-light-level" style={{ ['--level' as string]: HERO_LEVEL }}>
          <span className="cloud-light" />
        </span>
        {/* eslint-disable-next-line @next/next/no-img-element -- the hero photo, flying */}
        <img
          src="/photos/cloud-me-v8.webp"
          alt=""
          style={{ display: 'block', width: '100%', height: 'auto', animation: 'cloudFloat 5s ease-in-out infinite', filter: 'var(--cloud-glow)' }}
        />
      </div>
    </div>
  )
}
