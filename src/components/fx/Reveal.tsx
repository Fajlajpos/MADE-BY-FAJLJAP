'use client'

import { useEffect } from 'react'

/**
 * Gentle reveals: every `[data-reveal]` fades and rises 12 px the first time it enters the
 * viewport (globals.css). Optional `--reveal-i` staggers siblings. Without JS — and with reduced
 * motion, where durations are ~0 — everything is simply there.
 */
export function Reveal() {
  useEffect(() => {
    const seen = new WeakSet<Element>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.setAttribute('data-in', '')
          io.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    )
    const collect = () => {
      for (const el of document.querySelectorAll('[data-reveal]:not([data-in])')) {
        if (seen.has(el)) continue
        seen.add(el)
        io.observe(el)
      }
    }
    // the glowing rims of cards run only while the card is on screen (globals.css › Glow cards)
    const glowSeen = new WeakSet<Element>()
    const glow = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) entry.target.toggleAttribute('data-on', entry.isIntersecting)
      },
      { rootMargin: '80px 0px' },
    )
    const collectGlow = () => {
      for (const el of document.querySelectorAll('.glow-card')) {
        if (glowSeen.has(el)) continue
        glowSeen.add(el)
        glow.observe(el)
      }
    }

    // whole sections hold their animations while they are well off screen (globals.css)
    const sleep = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) entry.target.toggleAttribute('data-asleep', !entry.isIntersecting)
      },
      { rootMargin: '400px 0px' },
    )
    const collectSections = () => {
      for (const el of document.querySelectorAll('main > section, body footer')) sleep.observe(el)
    }

    collect()
    collectGlow()
    collectSections()
    const mo = new MutationObserver(() => {
      collect()
      collectGlow()
      collectSections()
    })
    mo.observe(document.body, { childList: true, subtree: true })
    return () => {
      io.disconnect()
      glow.disconnect()
      sleep.disconnect()
      mo.disconnect()
    }
  }, [])
  return null
}
