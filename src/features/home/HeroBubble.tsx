'use client'

import { useEffect, useState } from 'react'
import { prefersReducedMotion } from '@/lib/dom'
import styles from './Hero.module.css'

type Props = { name: string; typing: string; lines: string[] }

/** My time in Prague, so the bubble's clock is mine, not the visitor's. */
const pragueTime = () =>
  new Intl.DateTimeFormat('cs-CZ', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Prague' }).format(new Date())

/**
 * A message from me beside the cloud, like an old messenger: "typing…" dots, then the lines one
 * by one. Reduced motion: all lines at once. The full text is always there for screen readers.
 */
export function HeroBubble({ name, typing, lines }: Props) {
  // how many lines are out, and whether the dots are showing
  const [shown, setShown] = useState(0)
  const [dots, setDots] = useState(false)
  const [time, setTime] = useState('')

  useEffect(() => {
    const t0 = window.setTimeout(() => setTime(pragueTime()), 0)
    const clock = window.setInterval(() => setTime(pragueTime()), 30_000)
    if (prefersReducedMotion()) {
      const t = window.setTimeout(() => setShown(lines.length), 0)
      return () => {
        window.clearTimeout(t0)
        window.clearTimeout(t)
        window.clearInterval(clock)
      }
    }
    const timers: number[] = []
    let at = 1400 // after the hero has come in
    lines.forEach((line, i) => {
      timers.push(window.setTimeout(() => setDots(true), at))
      at += 700 + line.length * 22
      timers.push(
        window.setTimeout(() => {
          setDots(false)
          setShown(i + 1)
        }, at),
      )
      at += 500
    })
    return () => {
      window.clearTimeout(t0)
      window.clearInterval(clock)
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [lines])

  return (
    <div className={styles.bubble} data-on={shown > 0 || dots || undefined}>
      <span className="visually-hidden">
        {name}: {lines.join(' ')}
      </span>
      <div aria-hidden="true">
        <p className={styles.bubbleHead}>
          <i className={styles.bubbleDot} />
          {name}
          <span className={styles.bubbleTime}>{time}</span>
        </p>
        {lines.slice(0, shown).map((line) => (
          <p key={line} className={styles.bubbleLine}>
            {line}
          </p>
        ))}
        {dots && (
          <p className={styles.bubbleTyping} title={typing}>
            <i />
            <i />
            <i />
          </p>
        )}
      </div>
    </div>
  )
}
