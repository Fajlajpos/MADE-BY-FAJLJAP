'use client'

import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import styles from './Installer.module.css'

/**
 * 03 Jak to probíhá as a Y2K computer desktop where your website is installing, in a black
 * plastic monitor: the desktop with his photo as the wallpaper: an icon for each step on the left, and on
 * the right one compact window with the step that is running: its number, name and time, what
 * happens, a live status line and a progress bar that fills. Click an icon or a taskbar button
 * to open that step. At the bottom a taskbar with Start, a button per step and a clock. Finish on the
 * last step goes to the contact form.
 */

/** The desktop's wallpaper: his photo, a close-up of his eye with the screen in it. Empty: plain dark. */
const WALLPAPER = '/photos/desk-eye.webp'

/** My Lego figure, standing in front of the computer's lower left corner. Empty: none. */
const FIGURE = '/photos/lego-me.webp'

export type InstallerStep = {
  title: string
  time: string
  body: string
  status: string[]
  check?: string
}

export type InstallerCopy = {
  window: string
  stepOf: string
  bar: string
  back: string
  next: string
  finish: string
  finishHint: string
  start: string
}

type Props = { steps: InstallerStep[]; copy: InstallerCopy; finishHref: string }

const no = (i: number) => String(i + 1).padStart(2, '0')

/** An icon per step (Lucide shapes): a message, a call, the design, the launch. */
const ICONS: ReactNode[] = [
  <Fragment key="0">
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
    <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    <path d="M16 13H8" />
    <path d="M16 17H8" />
    <path d="M10 9H8" />
  </Fragment>,
  <path key="call" d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />,
  <Fragment key="1">
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </Fragment>,
  <Fragment key="2">
    <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
    <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
    <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
    <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
  </Fragment>,
]

function Icon({ i }: { i: number }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {ICONS[i % ICONS.length]}
    </svg>
  )
}

export function Installer({ steps, copy, finishHref }: Props) {
  const total = steps.length
  const screen = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  /** Which status line of the running step is showing. */
  const [tick, setTick] = useState(0)
  const [checks, setChecks] = useState<boolean[]>(() => steps.map(() => true))
  const [clock, setClock] = useState('')

  // the running step's status ticks along while the desktop is on screen
  useEffect(() => {
    const el = screen.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timer = 0
    const io = new IntersectionObserver(([e]) => {
      window.clearInterval(timer)
      if (!e?.isIntersecting) return
      timer = window.setInterval(() => setTick((t) => t + 1), 1700)
    })
    io.observe(el)
    return () => {
      io.disconnect()
      window.clearInterval(timer)
    }
  }, [step])

  // the taskbar clock (set on the client only, so the server and the browser agree)
  useEffect(() => {
    const set = () => setClock(new Date().toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' }))
    set()
    const timer = window.setInterval(set, 20_000)
    return () => window.clearInterval(timer)
  }, [])

  const go = useCallback(
    (i: number) => {
      setStep(Math.max(0, Math.min(total - 1, i)))
      setTick(0)
    },
    [total],
  )

  const current = steps[step]!
  const n = current.status.length
  const shown = tick % n
  const status = current.status[shown]
  /** The bar fills a little with every status line, then starts over. */
  const fill = (shown + 1) / n
  const last = step === total - 1
  const stepOf = copy.stepOf.replace('{n}', String(step + 1)).replace('{total}', String(total))

  return (
    <div className={styles.monitor} data-reveal="">
      <div ref={screen} className={styles.screen}>
        <div className={styles.wallpaper} aria-hidden="true">
          {WALLPAPER && (
            // eslint-disable-next-line @next/next/no-img-element -- his own wallpaper
            <img src={WALLPAPER} alt="" loading="lazy" decoding="async" />
          )}
        </div>

        <div className={styles.desk}>
          {/* ── the desktop icons, one per step ── */}
          <ul className={styles.icons} role="list">
            {steps.map((s, i) => (
              <li key={s.title}>
                <button
                  type="button"
                  className={styles.icon}
                  aria-current={i === step ? 'step' : undefined}
                  data-done={i < step || undefined}
                  onClick={() => go(i)}
                >
                  <span className={styles.iconTile}>
                    <Icon i={i} />
                  </span>
                  <span className={styles.iconLabel}>{s.title}</span>
                </button>
              </li>
            ))}
          </ul>

          {/* ── the running step's window, on the right; the photo shows beside it ── */}
          <div className={styles.stack}>
            <section className={styles.win} aria-live="polite" aria-label={`${copy.window}: ${current.title}`}>
              <div className={styles.titlebar}>
                <span className={styles.barIcon} aria-hidden="true">
                  <Icon i={step} />
                </span>
                <p className={styles.titleText}>
                  {copy.window}: {current.title}
                </p>
                <span className={styles.winButtons} aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              </div>

              <div key={step} className={styles.content}>
                <div className={styles.head}>
                  <span className={styles.num} aria-hidden="true">
                    {no(step)}
                  </span>
                  <div className={styles.headText}>
                    <p className={styles.stepOf}>{stepOf}</p>
                    <h3 className={styles.title}>{current.title}</h3>
                  </div>
                  <p className={styles.time}>{current.time}</p>
                </div>

                <p className={styles.text}>{current.body}</p>

                {current.check && (
                  <label className={styles.check}>
                    <input
                      type="checkbox"
                      checked={checks[step]}
                      onChange={(e) => setChecks((c) => c.map((v, j) => (j === step ? e.target.checked : v)))}
                    />
                    <span className={styles.box} aria-hidden="true">
                      <svg viewBox="0 0 12 12">
                        <path d="M2.5 6.2l2.4 2.4 4.6-5" />
                      </svg>
                    </span>
                    <span>{current.check}</span>
                  </label>
                )}

                <div className={styles.progress} aria-hidden="true">
                  <p className={styles.status}>
                    <span className={styles.spinner} />
                    <span key={status}>{status}</span>
                  </p>
                  <span className={styles.track}>
                    <i style={{ transform: `scaleX(${fill})` }} />
                  </span>
                </div>
              </div>

              <div className={styles.footer}>
                <button type="button" className={styles.btn} onClick={() => go(step - 1)} disabled={step === 0}>
                  {copy.back}
                </button>
                {last ? (
                  <a className={`${styles.btn} ${styles.primary}`} href={finishHref}>
                    {copy.finish} <span className={styles.hint}>{copy.finishHint}</span>
                  </a>
                ) : (
                  <button type="button" className={`${styles.btn} ${styles.primary}`} onClick={() => go(step + 1)}>
                    {copy.next}
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M6 3.5L10.5 8 6 12.5" />
                    </svg>
                  </button>
                )}
              </div>
            </section>
          </div>
        </div>

        {/* ── taskbar ── */}
        <div className={styles.taskbar}>
          <span className={styles.start} aria-hidden="true">
            <span className={styles.startLogo} />
            {copy.start}
          </span>
          <div className={styles.tasks} role="group" aria-label={copy.bar}>
            {steps.map((s, i) => (
              <button
                key={s.title}
                type="button"
                className={styles.task}
                aria-current={i === step ? 'step' : undefined}
                data-done={i < step || undefined}
                onClick={() => go(i)}
              >
                <span className={styles.taskIcon} aria-hidden="true">
                  <Icon i={i} />
                </span>
                <span className={styles.taskText}>{s.title}</span>
              </button>
            ))}
          </div>
          <span className={styles.tray} aria-hidden="true">
            <i className={styles.led} />
            <span suppressHydrationWarning>{clock}</span>
          </span>
        </div>
      </div>
      {FIGURE && (
        // eslint-disable-next-line @next/next/no-img-element -- a cut-out, standing in front of the monitor
        <img className={styles.figure} src={FIGURE} alt="" aria-hidden="true" loading="lazy" decoding="async" width={1174} height={1964} />
      )}
      {/* the monitor's chin: a few buttons and the power light */}
      <span className={styles.chin} aria-hidden="true">
        <i />
        <i />
        <i />
        <b />
      </span>
    </div>
  )
}
