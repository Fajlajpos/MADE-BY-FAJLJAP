import type { CSSProperties } from 'react'
import Image from 'next/image'
import { Arrow } from '@/components/ui/Arrow'
import { content } from '@/content/server'
import { Words } from '@/components/fx/Words'
import { typo } from '@/lib/typo/czech'
import { SkyClouds } from './SkyClouds'
import { Studio } from './Studio'
import { SocialTilt } from './SocialTilt'
import shared from './home.module.css'
import styles from './Social.module.css'

const IG = 'https://www.instagram.com/fajlajpos/'

/**
 * Your pictures. For now photos that are already on the site; swap them for real posts from
 * Instagram (square crops in /public/social, e.g. '/social/post-1.webp').
 * `fit: 'contain'` for a cut-out (it sits on the dark card instead of being cropped).
 */
type Pic = { src: string; fit?: 'contain' }
const AVATAR = '/photos/profilovka.webp'
/** The four posts fanning out of the phone, left to right. */
const POSTS: Pic[] = [
  { src: '/photos/desk-eye.webp' },
  { src: '/photos/o-mne.webp' },
  { src: '/prices-sm/web-1.webp', fit: 'contain' },
  { src: '/photos/ipod-cover.webp' },
]
/** The grid on the profile in the phone. */
const GRID: Pic[] = [
  { src: '/photos/ipod-cover.webp' },
  { src: '/photos/desk-eye.webp' },
  { src: '/photos/o-mne.webp' },
  { src: '/prices-sm/eshop-1.webp', fit: 'contain' },
  { src: '/projects/cukrarnakapucin.webp' },
  { src: '/projects/karbyvisuals.webp' },
  { src: '/projects/lindashop-karty.webp' },
  { src: '/photos/profilovka.webp' },
  { src: '/prices-sm/web-1.webp', fit: 'contain' },
]
/** The highlight circles, one picture each. */
const HIGHLIGHTS: Pic[] = [
  { src: '/photos/desk-eye.webp' },
  { src: '/projects/lindashop-karty.webp' },
  { src: '/photos/ipod-cover.webp' },
  { src: '/photos/o-mne.webp' },
]

function Photo({ pic, sizes }: { pic: Pic; sizes: string }) {
  return <Image src={pic.src} alt="" fill sizes={sizes} className={styles.img} data-fit={pic.fit} />
}

/** A post's actions: like, comment, share, save (Lucide shapes). */
function Actions() {
  return (
    <span className={styles.actions} aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
      </svg>
      <svg viewBox="0 0 24 24">
        <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
      </svg>
      <svg viewBox="0 0 24 24">
        <path d="m22 2-7 20-4-9-9-4Z" />
        <path d="M22 2 11 13" />
      </svg>
      <svg viewBox="0 0 24 24" className={styles.save}>
        <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
      </svg>
    </span>
  )
}

/**
 * Sleduj mě — a band between the prices and the contact. A dark chrome phone with my profile
 * (avatar, bio, highlights, a grid of posts), and four posts fanning out of it to both sides in
 * perspective, the way a feed spills off the screen; they slide out from behind the phone as
 * the band comes into view. Everything links to the profile. On a phone only the phone shows.
 */
export async function Social() {
  const { home } = await content()
  const s = home.social
  const card = (pic: Pic, i: number, side: 'l' | 'r', depth: 1 | 2) => (
    <a
      key={pic.src + i}
      className={styles.post}
      href={IG}
      target="_blank"
      rel="noopener noreferrer"
      data-side={side}
      data-depth={depth}
      data-reveal=""
      style={{ '--reveal-i': depth } as CSSProperties}
      aria-label={`@${s.handle}: ${s.captions[i] ?? ''}`}
    >
      <span className={styles.postHead} aria-hidden="true">
        <span className={styles.avatarSm}>
          <Photo pic={{ src: AVATAR }} sizes="32px" />
        </span>
        <b>{s.handle}</b>
        <span className={styles.dots}>•••</span>
      </span>
      <span className={styles.postPic} aria-hidden="true">
        <Photo pic={pic} sizes="(min-width: 900px) 16rem, 0px" />
      </span>
      <Actions />
      <span className={styles.caption} aria-hidden="true">
        <b>{s.handle}</b> {typo(s.captions[i] ?? '')}
      </span>
    </a>
  )

  return (
    <section id="sleduj-me" className={`${shared.section} ${styles.section}`} aria-labelledby="sleduj-title">
      <Studio />
      <SkyClouds place="social" />
      <header className={styles.head}>
        <p className={styles.label} data-reveal="">
          @{s.handle} · {s.label}
        </p>
        <h2 id="sleduj-title" className={`${shared.h2} ${styles.h2}`} data-reveal="" style={{ '--reveal-i': 1 } as CSSProperties}>
          <Words text={s.heading} />
        </h2>
        <p className={`${shared.lead} ${styles.lead}`} data-reveal="" style={{ '--reveal-i': 2 } as CSSProperties}>
          {typo(s.lead)}
        </p>
      </header>

      <div className={styles.stage} data-tilt="">
        <SocialTilt />
        {card(POSTS[0]!, 0, 'l', 2)}
        {card(POSTS[1]!, 1, 'l', 1)}

        {/* the phone */}
        <a className={styles.phone} href={IG} target="_blank" rel="noopener noreferrer" aria-label={s.cta} data-reveal="">
          <span className={styles.screen} aria-hidden="true">
            <span className={styles.statusbar}>
              <span>21:37</span>
              <span className={styles.signal}>
                <i />
                <i />
                <i />
              </span>
            </span>

            <span className={styles.profile}>
              <span className={styles.avatar}>
                <Photo pic={{ src: AVATAR }} sizes="80px" />
              </span>
              <span className={styles.who}>
                <b>{s.name}</b>
                <span>@{s.handle}</span>
              </span>
            </span>
            <span className={styles.bio}>{typo(s.bio)}</span>
            <span className={styles.buttons}>
              <span className={styles.follow}>{s.follow}</span>
              <span className={styles.message}>{s.message}</span>
            </span>

            <span className={styles.highlights}>
              {HIGHLIGHTS.map((pic, i) => (
                <span key={pic.src} className={styles.highlight}>
                  <span className={styles.ring}>
                    <Photo pic={pic} sizes="48px" />
                  </span>
                  <span>{s.highlights[i]}</span>
                </span>
              ))}
            </span>

            <span className={styles.grid}>
              {GRID.map((pic, i) => (
                <span key={pic.src + i} className={styles.cell}>
                  <Photo pic={pic} sizes="96px" />
                </span>
              ))}
            </span>
            {/* the home indicator, the bar for the swipe gestures */}
            <span className={styles.homeBar} aria-hidden="true" />
          </span>
          {/* the same real phone frame as in the contact, over the screen */}
          {/* eslint-disable-next-line @next/next/no-img-element -- a frame overlay */}
          <img className={styles.frame} src="/brand/phone-frame.webp" alt="" width={388} height={800} />
        </a>

        {card(POSTS[2]!, 2, 'r', 1)}
        {card(POSTS[3]!, 3, 'r', 2)}
      </div>

      <p className={styles.cta}>
        <a className={shared.button} href={IG} target="_blank" rel="noopener noreferrer" data-magnetic="">
          {s.cta}
          <Arrow className={shared.arrow} />
        </a>
      </p>
    </section>
  )
}
