'use client'

import { useEffect, useImperativeHandle, useRef, useState, type ReactNode, type Ref } from 'react'
import styles from './Reel.module.css'

/** What the buttons under the camera can do with the film. */
export type YouTubeApi = {
  /** play or pause (loads the player first if it is not there yet) */
  toggle: () => void
  /** sound on or off; turning it on also plays */
  setMuted: (muted: boolean) => void
  /** the film over the whole screen (where the browser cannot, on YouTube itself) */
  fullscreen: () => void
}

type Props = {
  /** the YouTube video id (an unlisted video works) */
  id: string
  title: string
  playLabel: string
  /** something drawn over the poster (optional) */
  button?: ReactNode
  /** told whenever the film starts or stops, so the viewfinder can show REC / STBY */
  onPlaying: (playing: boolean) => void
  /** the viewfinder's timecode element, written straight from the player's clock */
  timecode: React.RefObject<HTMLSpanElement | null>
  /** filled with the film's controls, for buttons outside the screen */
  api?: Ref<YouTubeApi>
}

const ORIGIN = 'https://www.youtube-nocookie.com'
/** A message to the YouTube player inside the frame. */
const send = (frame: HTMLIFrameElement | null, msg: object) => {
  frame?.contentWindow?.postMessage(JSON.stringify(msg), ORIGIN)
}

const tc = (t: number) => {
  const p = (n: number) => String(Math.floor(n)).padStart(2, '0')
  return `${p(t / 3600)}:${p((t / 60) % 60)}:${p(t % 60)}:${p((t % 1) * 25)}`
}

/**
 * The film from YouTube on the camcorder's screen. Until it is clicked only the poster and the
 * chrome play button are there — nothing from YouTube loads, no cookies (youtube-nocookie).
 * Then the player starts in place, and its state and time drive the viewfinder (REC, timecode)
 * through the player's own messages, without loading YouTube's API script.
 */
export function YouTubeScreen({ id, title, playLabel, button, onPlaying, timecode, api }: Props) {
  const [started, setStarted] = useState(false)
  const [poster, setPoster] = useState(`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`)
  const frame = useRef<HTMLIFrameElement>(null)
  const box = useRef<HTMLDivElement>(null)
  /** the film's clock: the last time the player reported, when, and whether it is running */
  const clockRef = useRef({ at: 0, stamp: 0, playing: false })
  /** paused by hand: scrolling back to the camera must not start it again */
  const userPaused = useRef(false)
  /** commands given before the player was ready, sent once it is */
  const queue = useRef<object[]>([])
  const ready = useRef(false)

  const command = (func: string) => {
    const msg = { event: 'command', func, args: [] }
    if (ready.current) send(frame.current, msg)
    else queue.current.push(msg)
  }
  const flush = () => {
    if (ready.current) return
    ready.current = true
    for (const msg of queue.current) send(frame.current, msg)
    queue.current = []
  }

  useImperativeHandle(api, () => ({
    toggle: () => {
      if (!started) {
        userPaused.current = false
        setStarted(true)
        return
      }
      const playing = clockRef.current.playing
      userPaused.current = playing
      command(playing ? 'pauseVideo' : 'playVideo')
    },
    setMuted: (muted) => {
      if (!muted) userPaused.current = false
      if (!started) setStarted(true)
      command(muted ? 'mute' : 'unMute')
      if (!muted) command('playVideo')
    },
    fullscreen: () => {
      const el = frame.current
      if (el && document.fullscreenEnabled && el.requestFullscreen) {
        el.requestFullscreen().catch(() => window.open(`https://www.youtube.com/watch?v=${id}`, '_blank', 'noopener'))
      } else {
        // an iPhone has no full screen for a page's element: the film opens on YouTube (or its app)
        window.open(`https://www.youtube.com/watch?v=${id}`, '_blank', 'noopener')
      }
    },
  }))

  // starts on its own (muted, as browsers allow) once the camera is on screen, pauses when it
  // scrolls away and carries on when it comes back
  useEffect(() => {
    const el = box.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(
      ([entry]) => {
        const on = Boolean(entry?.isIntersecting)
        if (on && userPaused.current) return
        if (on) setStarted(true)
        send(frame.current, { event: 'command', func: on ? 'playVideo' : 'pauseVideo', args: [] })
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!started) return
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== ORIGIN || e.source !== frame.current?.contentWindow) return
      let data: { event?: string; info?: { playerState?: number; currentTime?: number } }
      try {
        data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data
      } catch {
        return
      }
      // the player answers the handshake: from now on it takes commands
      if (!ready.current) {
        ready.current = true
        for (const msg of queue.current) send(frame.current, msg)
        queue.current = []
      }
      const info = data?.info
      if (!info) return
      if (typeof info.playerState === 'number') {
        clock.playing = info.playerState === 1
        onPlaying(clock.playing)
      }
      if (typeof info.currentTime === 'number') {
        clock.at = info.currentTime
        clock.stamp = performance.now()
      }
    }
    // the player reports its time only a few times a second: between reports the timecode runs
    // on from the last one by itself, so it counts smoothly, frame by frame
    const clock = clockRef.current
    let raf = 0
    let shown = ''
    const tick = (now: number) => {
      const t = clock.at + (clock.playing ? (now - clock.stamp) / 1000 : 0)
      // write only when the frame number changes (25 a second), not on every screen refresh
      const text = tc(t)
      if (text !== shown && timecode.current) {
        timecode.current.textContent = text
        shown = text
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    window.addEventListener('message', onMessage)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('message', onMessage)
    }
  }, [started, onPlaying, timecode])

  const params = new URLSearchParams({
    autoplay: '1',
    // browsers only let a film start by itself without sound; the player's own button unmutes
    mute: '1',
    loop: '1',
    playlist: id,
    playsinline: '1',
    rel: '0',
    modestbranding: '1',
    iv_load_policy: '3',
    enablejsapi: '1',
  })

  // one box the whole time (the observer keeps watching it), the poster or the player inside
  return (
    <div ref={box} className={styles.ytBox}>
      {/* open the connections to YouTube early, so the player is up sooner */}
      <link rel="preconnect" href={ORIGIN} />
      <link rel="preconnect" href="https://i.ytimg.com" />
      {started ? (
        <iframe
          ref={frame}
          className={styles.ytFrame}
          src={`${ORIGIN}/embed/${id}?${params}&origin=${encodeURIComponent(window.location.origin)}`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          // ask the player to report its state and time back to this page
          onLoad={() => {
            send(frame.current, { event: 'listening', id: 'reel', channel: 'widget' })
            // if the player never answers, send what was asked anyway
            window.setTimeout(flush, 1500)
            // it starts by itself: run the viewfinder at once, the player's reports correct it
            Object.assign(clockRef.current, { at: 0, stamp: performance.now(), playing: true })
            onPlaying(true)
          }}
        />
      ) : (
        <button
          type="button"
          className={styles.ytPoster}
          onClick={() => setStarted(true)}
          aria-label={`${playLabel}: ${title}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- YouTube's own still of the film */}
          <img
            src={poster}
            alt=""
            loading="lazy"
            decoding="async"
            // older or short uploads have no maxres still: fall back to the always-present one
            onLoad={(e) => {
              if (e.currentTarget.naturalWidth <= 120) setPoster(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`)
            }}
            onError={() => setPoster(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`)}
          />
          {button && <span className={styles.ytPlay}>{button}</span>}
        </button>
      )}
    </div>
  )
}
