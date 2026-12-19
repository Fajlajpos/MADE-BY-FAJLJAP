'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

/**
 * Any page but the home page: no flight, it just sits small in the bottom-right corner, out of
 * the way, glowing softly (no light thrown on the page, no shadow). Returns the cleanup.
 */
function park(el: HTMLElement, light: HTMLElement | null, spill: HTMLElement | null, shadow: HTMLElement | null) {
  const place = () => {
    const vw = window.innerWidth
    const vh = window.innerHeight
    const w = vw < 768 ? 84 : 120
    const img = el.querySelector('img')
    const aspect = img?.naturalWidth ? img.naturalHeight / img.naturalWidth : 0.8
    el.style.width = `${w}px`
    el.style.transform = `translate3d(${vw - w - (vw < 768 ? 12 : 24)}px, ${vh - w * aspect - (vw < 768 ? 12 : 20)}px, 0)`
    el.style.opacity = '1'
  }
  place()
  if (light) {
    light.style.opacity = '0.55'
    light.style.transform = ''
  }
  if (spill) spill.style.opacity = '0'
  if (shadow) shadow.style.opacity = '0'
  const tilt = el.firstElementChild as HTMLElement | null
  if (tilt) tilt.style.rotate = '0deg'
  window.addEventListener('resize', place)
  // the photo may not be loaded yet: its real proportions, once it is
  const img = el.querySelector('img')
  img?.addEventListener('load', place)
  return () => {
    window.removeEventListener('resize', place)
    img?.removeEventListener('load', place)
    el.style.opacity = '0'
  }
}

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

/** the light it throws onto the page around it is painted at this size, then moved and scaled */
const SPILL = 1000

/** its shadow, painted at this size and scaled the same way */
const SHADOW_W = 400
const SHADOW_H = 100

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
  const spill = useRef<HTMLDivElement>(null)
  const shadow = useRef<HTMLDivElement>(null)

  // it lives in the site's layout, which stays when you move to another page: start over on
  // every page (before, it kept flying to the home page's spots, right over the new page)
  const pathname = usePathname()

  useEffect(() => {
    const el = ref.current
    const spillEl = spill.current
    const shadowEl = shadow.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const slot = document.querySelector<HTMLElement>('[data-cloud-slot]')
    if (!slot) return park(el, light.current, spill.current, shadow.current)
    document.documentElement.dataset.cloudFlying = ''

    let stops: Stop[] = []
    let aspect = 0.8
    // drawn once at its largest size and only scaled from there (a transform, on the GPU):
    // changing its width every frame made the browser repaint the photo and its glow filter
    let base = 1
    const build = () => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      const sy = window.scrollY
      const narrow = vw < 768
      const edge = narrow ? 12 : 24
      const img = el.querySelector('img')
      aspect = img?.naturalWidth ? img.naturalHeight / img.naturalWidth : 0.8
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
      base = Math.max(1, ...stops.map((s) => s.w))
    }

    // the things its light catches on: each gets a thin rim (.cloud-rim) lit on the side that
    // faces the cloud. Looked up again on every measure (the chat can mount later)
    let rims: { host: HTMLElement; rim: HTMLElement; lit: boolean }[] = []
    const findRims = () => {
      rims = [...document.querySelectorAll<HTMLElement>('[data-cloud-lit]')].map((host) => {
        let rim = host.querySelector<HTMLElement>(':scope > .cloud-rim')
        if (!rim) {
          rim = document.createElement('span')
          rim.className = 'cloud-rim'
          rim.setAttribute('aria-hidden', 'true')
          if (getComputedStyle(host).position === 'static') host.style.position = 'relative'
          host.appendChild(rim)
        }
        return { host, rim, lit: true }
      })
    }

    // writes only what changed, so a still frame costs (almost) nothing
    const last = new WeakMap<HTMLElement, Record<string, string>>()
    const put = (node: HTMLElement | null, key: string, value: string) => {
      if (!node) return
      let m = last.get(node)
      if (!m) last.set(node, (m = {}))
      if (m[key] === value) return
      m[key] = value
      if (key.startsWith('--')) node.style.setProperty(key, value)
      else (node.style as unknown as Record<string, string>)[key] = value
    }

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t
    const ease = (t: number) => t * t * (3 - 2 * t)
    const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))

    // the pointer, for the cloud to notice you
    let mx = -9999
    let my = -9999
    let tap = 0
    const onPointer = (e: PointerEvent) => {
      mx = e.clientX
      my = e.clientY
    }
    let cx = 0
    let cy = 0
    let cw = 0
    const onDown = (e: PointerEvent) => {
      onPointer(e)
      if (Math.hypot(e.clientX - cx, e.clientY - cy) < cw * 0.9) tap = 1
    }

    // state that eases from frame to frame
    let raf = 0
    let lastCx = Number.NaN
    let lastCy = 0
    let vx = 0
    let vy = 0
    let lean = 0
    let hover = 0
    let shade = 0
    let dip = 0
    const t0 = performance.now()

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const time = (now - t0) / 1000

      // ── where it is (from the scroll, as before) ──
      const y = window.scrollY
      let i = 0
      while (i < stops.length - 1 && stops[i + 1]!.y <= y) i++
      const a = stops[i]!
      const b = stops[Math.min(i + 1, stops.length - 1)]!
      const t = b === a ? 0 : ease(clamp((y - a.y) / (b.y - a.y)))
      const aTop = a.page ? a.top - y : a.top
      const bTop = b.page ? b.top - y : b.top
      const x = lerp(a.x, b.x, t)
      const top = lerp(aTop, bTop, t)
      const w = lerp(a.w, b.w, t)
      const o = lerp(a.o ?? 1, b.o ?? 1, t)
      const h = w * aspect
      cx = x + w / 2
      cy = top + h / 2
      cw = w
      // sitting on something (between the two stops of one perch), not flying
      // (or at its last seat, the phone, where it stays)
      const seated = a === b ? !!a.page : !!(a.page && b.page && a.x === b.x && a.top === b.top && a.w === b.w)

      // ── how it moves: speed and direction, smoothed ──
      if (Number.isNaN(lastCx)) lastCx = cx
      const dx = cx - lastCx
      const dy = cy - lastCy
      lastCx = cx
      lastCy = cy
      // a jump (resize, a link to an anchor) is not a flight
      const jump = Math.abs(dx) > 400 || Math.abs(dy) > 400
      vx = lerp(vx, jump ? 0 : dx, 0.18)
      vy = lerp(vy, jump ? 0 : dy, 0.18)
      const speed = Math.hypot(vx, vy)

      // ── you near it: it lights up a little (a tap on it: a quick flash) ──
      const near = clamp(1 - Math.hypot(mx - cx, my - cy) / (w * 1.1))
      hover = lerp(hover, ease(near), 0.07)
      tap *= 0.93

      // ── a living light, never quite regular: three slow waves that never line up, and now
      //    and then a tiny dip, like a filament ──
      if (dip < 0.02 && Math.random() < 0.004) dip = 0.6 + Math.random() * 0.4
      dip *= 0.88
      const flicker = 0.045 * Math.sin(time * 1.7) + 0.03 * Math.sin(time * 3.13 + 1.3) + 0.02 * Math.sin(time * 7.7 + 0.4) - 0.1 * dip

      // the light: barely there in the hero, comes up in full over the first ~40% of a screen
      const level = lerp(HERO_LEVEL, 1, ease(clamp(y / (window.innerHeight * 0.4))))
      const glow = clamp(0.86 + flicker + 0.14 * hover + 0.25 * tap)
      const grow = 1 + 0.1 * hover + 0.15 * tap
      const I = level * glow

      // ── read every rim's box before writing anything (no layout thrash) ──
      const reach = w * 1.8
      const lightOn = o * I > 0.01
      const boxes = lightOn ? rims.map((r) => r.host.getBoundingClientRect()) : []

      // ── writes ──
      put(el, 'width', `${base.toFixed(0)}px`)
      put(el, 'transform', `translate3d(${x.toFixed(1)}px, ${top.toFixed(1)}px, 0) scale(${(w / base).toFixed(4)})`)
      put(el, 'opacity', o.toFixed(3))

      // lean into the flight, back level when it stops
      lean = lerp(lean, clamp(vx * 0.6, -12, 12), 0.15)
      put(tilt.current, 'rotate', `${lean.toFixed(2)}deg`)

      // the glow round it: stronger and a little bigger when you come near (always round)
      // (opacity itself, not a CSS variable: no style recalculation every frame)
      put(light.current, 'opacity', I.toFixed(3))
      put(light.current, 'transform', `scale(${grow.toFixed(3)})`)

      // its light falling on the page round it, the same
      const s = Math.max(0.001, (w * 1.6 * grow) / (SPILL / 2))
      put(
        spill.current,
        'transform',
        `translate3d(${(cx - SPILL / 2).toFixed(1)}px, ${(cy - SPILL / 2).toFixed(1)}px, 0) scale(${s.toFixed(4)})`,
      )
      put(spill.current, 'opacity', (o * I).toFixed(3))

      // its shadow on what it sits on: close and dark when seated, gone while it flies
      shade = lerp(shade, seated ? 1 - clamp(speed / 6) : 0, 0.1)
      put(
        shadow.current,
        'transform',
        `translate3d(${(cx - SHADOW_W / 2).toFixed(1)}px, ${(top + h * 0.86 - SHADOW_H / 2).toFixed(1)}px, 0) scale(${((w * 0.9) / SHADOW_W).toFixed(4)}, ${((w * 0.2) / SHADOW_H).toFixed(4)})`,
      )
      put(shadow.current, 'opacity', (o * shade * 0.85).toFixed(3))

      // the rims: lit on the side facing the cloud, the nearer the stronger
      rims.forEach((r, n) => {
        const box = boxes[n]
        let f = 0
        if (box) {
          const nx = clamp(cx, box.left, box.right)
          const ny = clamp(cy, box.top, box.bottom)
          f = clamp(1 - Math.hypot(cx - nx, cy - ny) / reach) ** 2 * o * I
        }
        if (f < 0.005) {
          if (r.lit) put(r.rim, 'opacity', '0')
          r.lit = false
          return
        }
        r.lit = true
        put(r.rim, 'opacity', f.toFixed(3))
        put(r.rim, '--rim-x', `${(cx - box!.left).toFixed(0)}px`)
        put(r.rim, '--rim-y', `${(cy - box!.top).toFixed(0)}px`)
        put(r.rim, '--rim-r', `${(w * 1.4).toFixed(0)}px`)
      })
    }

    const onResize = () => {
      build()
      findRims()
    }
    onResize()
    raf = requestAnimationFrame(frame)
    window.addEventListener('resize', onResize)
    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    // the page settles (fonts, images, the camera opening): measure again
    const t1 = window.setTimeout(onResize, 1200)
    const t2 = window.setTimeout(onResize, 4000)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('pointerdown', onDown)
      rims.forEach((r) => r.rim.remove())
      delete document.documentElement.dataset.cloudFlying
      // hand the next page a clean slate
      el.style.opacity = '0'
      if (spillEl) spillEl.style.opacity = '0'
      if (shadowEl) shadowEl.style.opacity = '0'
    }
  }, [pathname])

  return (
    <>
    {/* its light falling on the page: whatever is near the cloud (cards, chrome, type) brightens
        and pulses with it; the black stays black (blend: overlay), just under the cloud itself */}
    <div
      ref={spill}
      aria-hidden="true"
      className="cloud-spill"
      style={{ width: SPILL, height: SPILL, opacity: 0 }}
    >
      <span />
    </div>
    {/* its soft shadow on whatever it sits on */}
    <div ref={shadow} aria-hidden="true" className="cloud-shadow" style={{ width: SHADOW_W, height: SHADOW_H, opacity: 0 }} />
    <div
      ref={ref}
      aria-hidden="true"
      style={{ position: 'fixed', left: 0, top: 0, zIndex: 30, width: 0, opacity: 0, pointerEvents: 'none', transformOrigin: '0 0', willChange: 'transform, opacity' }}
    >
      <div ref={tilt} style={{ position: 'relative', isolation: 'isolate', transformOrigin: '50% 80%' }}>
        {/* the light it gives off into the dark around it (as in the hero) */}
        <span ref={light} className="cloud-light-level" style={{ ['--level' as string]: HERO_LEVEL }}>
          <span className="cloud-light" />
        </span>
        {/* eslint-disable-next-line @next/next/no-img-element -- the hero photo, flying */}
        <img
          src="/photos/cloud-me-v9-1600.webp"
          alt=""
          style={{ display: 'block', width: '100%', height: 'auto', animation: 'cloudFloat 5s ease-in-out infinite', filter: 'var(--cloud-glow)' }}
        />
      </div>
    </div>
    </>
  )
}
