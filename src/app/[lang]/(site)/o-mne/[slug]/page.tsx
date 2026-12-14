import type { CSSProperties } from 'react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Arrow } from '@/components/ui/Arrow'
import { getContent, LANGS, rootOf } from '@/content'
import { content } from '@/content/server'
import { typo } from '@/lib/typo/czech'
import shared from '@/features/home/home.module.css'
import styles from './page.module.css'

type Photo = { src: string; alt: string; caption: string }
type Item = { k: string; v: string }

/** One page per playlist track, built ahead in both languages. */
export function generateStaticParams() {
  return LANGS.flatMap((lang) => getContent(lang).home.about.now.tracks.map((t) => ({ lang, slug: t.slug })))
}
export const dynamicParams = false

export async function generateMetadata({ params }: PageProps<'/[lang]/o-mne/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const { home } = await content()
  const track = home.about.now.tracks.find((t) => t.slug === slug)
  return track ? { title: track.title, description: track.note } : {}
}

/**
 * A track from the playlist beside the iPod, opened: every one is built differently —
 * the intro (Kdo jsem) as my record: the sleeve with my photo and the PARENTAL FAJLAJP label,
 * the vinyl peeking out, the liner notes beside it, more photos under it; a timeline, what I'm on (as progress bars), my day, and what I do outside
 * websites. At the bottom the previous / next track, like on the player.
 */
export default async function TrackPage({ params }: PageProps<'/[lang]/o-mne/[slug]'>) {
  const { slug } = await params
  const { home, lang } = await content()
  const { now } = home.about
  const i = now.tracks.findIndex((t) => t.slug === slug)
  const track = now.tracks[i]
  if (!track) notFound()
  const t = now.page
  const base = `${lang === 'cs' ? '' : '/en'}/o-mne`
  const prev = now.tracks[i - 1]
  const next = now.tracks[i + 1]
  const photos: Photo[] = track.photos
  const items: Item[] = track.items
  const num = String(i + 1).padStart(2, '0')
  const intro = track.kind === 'photos'
  // with a police record, the mugshot is the cover and every photo goes in the row under it
  const rec = 'record' in track ? track.record : undefined
  const cover = rec ? undefined : photos.find((ph) => ph.src)

  return (
    <article className={`${shared.section} ${styles.page}`} data-kind={track.kind} aria-labelledby="skladba-title">
      <Link href={base} className={styles.back}>
        <Arrow className={styles.backIcon} />
        {t.backList}
      </Link>

      {/* the intro as my police record: an open case folder on the desk — the mugshot clipped
          to the left sheet, the typed file on the right; my story under it */}
      {rec && (
        <>
          <header className={styles.caseHead}>
            <p className={styles.meta}>
              <span className={styles.eq} aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              {t.chapter} {num} / {String(now.tracks.length).padStart(2, '0')} · {track.len}
            </p>
            <h1 id="skladba-title" className={`${shared.h2} ${styles.title}`}>
              {typo(track.title)}
            </h1>
          </header>

          <div className={styles.folder}>
            <span className={styles.folderTab} aria-hidden="true">
              FAJLAJP
            </span>

            {/* left: the mugshot, clipped on */}
            <div className={`${styles.paper} ${styles.paperPhoto}`}>
              <figure className={styles.mugPhoto}>
                <Image src={rec.photo.src} alt={rec.photo.alt} fill priority sizes="(min-width: 1024px) 26rem, 80vw" className={styles.mugImg} />
                <figcaption className={styles.mugTag}>{rec.file}</figcaption>
              </figure>
              <svg className={styles.clip} viewBox="0 0 30 90" aria-hidden="true">
                <path
                  d="M9 30 V10 a6 6 0 0 1 12 0 V70 a9 9 0 0 1 -18 0 V22"
                  fill="none"
                  stroke="url(#clipChrome)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="clipChrome" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#8b8e96" />
                    <stop offset="0.5" stopColor="#f4f5f8" />
                    <stop offset="1" stopColor="#6c6f77" />
                  </linearGradient>
                </defs>
              </svg>
              <span className={styles.stamp} aria-hidden="true">
                {rec.stamp}
              </span>
            </div>

            {/* right: the typed file */}
            <div className={`${styles.paper} ${styles.paperFile}`}>
              <p className={styles.fileNo}>{rec.file}</p>

              <section aria-labelledby="spis-udaje">
                <h2 id="spis-udaje" className={styles.typedHead}>
                  {rec.factsHead}
                </h2>
                <dl className={styles.typedList}>
                  {rec.facts.map((it) => (
                    <div key={it.k} className={styles.typedRow}>
                      <dt>{it.k}:</dt>
                      <dd>{typo(it.v)}</dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section aria-labelledby="spis-obvineni">
                <h2 id="spis-obvineni" className={styles.typedHead}>
                  {rec.chargesHead}
                </h2>
                <ol className={styles.chargeList} role="list">
                  {rec.charges.map((c, k) => (
                    <li key={k}>
                      <span className={styles.para} aria-hidden="true">
                        § {k + 1}
                      </span>
                      {typo(c)}
                    </li>
                  ))}
                </ol>
              </section>

              <section aria-labelledby="spis-znameni">
                <h2 id="spis-znameni" className={styles.typedHead}>
                  {rec.marksHead}
                </h2>
                <dl className={styles.typedList}>
                  {rec.marks.map((it) => (
                    <div key={it.k} className={styles.typedRow}>
                      <dt>{it.k}:</dt>
                      <dd>{typo(it.v)}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            </div>
          </div>

          <div className={styles.caseStory}>
            {track.story.map((p, k) => (
              <p key={k} className={k === 0 ? styles.first : styles.text}>
                {typo(p)}
              </p>
            ))}
          </div>

          <aside className={styles.verdict} aria-labelledby="spis-poznamka">
            <h2 id="spis-poznamka" className={styles.typedHead}>
              {rec.noteHead}
            </h2>
            <p className={styles.verdictText}>{typo(rec.note)}</p>
            <Link href={`${rootOf(lang)}#kontakt`} className={styles.cta}>
              {rec.cta}
              <Arrow className={styles.ctaIcon} />
            </Link>
          </aside>
        </>
      )}

      {/* the intro: my record. The sleeve on the left, the liner notes on the right */}
      {intro && !rec && cover && (
        <div className={styles.record}>
          <figure className={styles.sleeveWrap}>
            <span className={styles.vinyl} aria-hidden="true">
              <span className={styles.vinylLabel}>
                <b>FAJLAJP</b>
                <span>{track.len}</span>
              </span>
            </span>
            <span className={styles.sleeve}>
              <Image className={styles.cover} src={cover.src} alt={cover.alt} fill priority sizes="(min-width: 1024px) 36rem, 86vw" />
              <span className={styles.coverText} aria-hidden="true">
                <b>FAJLAJP</b>
                <span>{typo(track.title)}</span>
              </span>
              {/* the label, bottom right, printed on the sleeve as on a real record */}
              <Image className={styles.advisory} src="/brand/parental-fajlajp.webp" alt="" width={2560} height={1600} sizes="(min-width: 1024px) 14rem, 34vw" />
            </span>
          </figure>

          <div className={styles.liner}>
            <p className={styles.meta}>
              <span className={styles.eq} aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              {t.chapter} {num} / {String(now.tracks.length).padStart(2, '0')} · {track.len}
            </p>
            <h1 id="skladba-title" className={`${shared.h2} ${styles.title}`}>
              {typo(track.title)}
            </h1>
            <div className={styles.story}>
              {track.story.map((p, k) => (
                <p key={k} className={k === 0 ? styles.first : styles.text}>
                  {typo(p)}
                </p>
              ))}
            </div>

            {/* the facts as the notes printed on the back of a record */}
            <div className={styles.notes}>
              <p className={styles.notesHead}>{t.notes}</p>
              <dl className={styles.notesList}>
                {items.map((it, k) => (
                  <div key={k} className={styles.note}>
                    <dt>{it.k}</dt>
                    <dd>{typo(it.v)}</dd>
                  </div>
                ))}
              </dl>
              <p className={styles.credits}>{typo(t.credits)}</p>
            </div>
          </div>
        </div>
      )}

      {/* the "now playing" head: track number, the bars, how long it plays */}
      {!intro && (
      <header className={styles.head}>
        <p className={styles.meta}>
          <span className={styles.eq} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          {t.chapter} {num} / {String(now.tracks.length).padStart(2, '0')} · {track.len}
        </p>
        <h1 id="skladba-title" className={`${shared.h2} ${styles.title}`}>
          {typo(track.title)}
        </h1>
        <div className={styles.story}>
          {track.story.map((p, k) => (
            <p key={k} className={k === 0 ? styles.first : styles.text}>
              {typo(p)}
            </p>
          ))}
        </div>
      </header>
      )}

      {/* ── what the track is made of: different for each ── */}
      {intro && photos.length > 1 && <h2 className={styles.moreHead}>{t.more}</h2>}
      {photos.length > 0 && (
        <ul className={styles.photos} role="list">
          {(intro ? photos.filter((ph) => ph !== cover) : photos).map((ph, k) => (
            <li key={k} className={styles.photo} style={{ '--tilt': `${[-2, 1.5, -1, 2][k % 4]}deg` } as CSSProperties}>
              <div className={styles.frame}>
                {ph.src ? (
                  // eslint-disable-next-line @next/next/no-img-element -- my photos
                  <img src={ph.src} alt={ph.alt} loading={k < 2 ? 'eager' : 'lazy'} decoding="async" />
                ) : (
                  <span className={styles.empty}>{t.empty}</span>
                )}
              </div>
              <span className={styles.caption}>{typo(ph.caption)}</span>
            </li>
          ))}
        </ul>
      )}

      {intro ? null : track.kind === 'timeline' ? (
        <ol className={styles.timeline} role="list">
          {items.map((it, k) => (
            <li key={k} className={styles.step}>
              <span className={styles.year}>{it.k}</span>
              <p className={styles.stepText}>{typo(it.v)}</p>
            </li>
          ))}
        </ol>
      ) : track.kind === 'now' ? (
        <ul className={styles.bars} role="list">
          {items.map((it, k) => (
            <li key={k} className={styles.bar}>
              <span className={styles.barHead}>
                <span>{typo(it.k)}</span>
                <span className={styles.barPct}>{it.v} %</span>
              </span>
              <span className={styles.rail} aria-hidden="true">
                <span className={styles.fill} style={{ '--p': Number(it.v) / 100 } as CSSProperties} />
              </span>
            </li>
          ))}
        </ul>
      ) : track.kind === 'day' ? (
        <ol className={styles.day} role="list">
          {items.map((it, k) => (
            <li key={k} className={styles.slot}>
              <time className={styles.time}>{it.k}</time>
              <p className={styles.stepText}>{typo(it.v)}</p>
            </li>
          ))}
        </ol>
      ) : (
        <dl className={styles.facts}>
          {items.map((it, k) => (
            <div key={k} className={styles.fact}>
              <dt>{it.k}</dt>
              <dd>{typo(it.v)}</dd>
            </div>
          ))}
        </dl>
      )}

      {track.kind === 'outside' && (
        <a className={styles.cta} href="https://www.instagram.com/fajlajpos/" target="_blank" rel="noopener noreferrer">
          {t.instagram}
          <Arrow className={styles.ctaIcon} />
        </a>
      )}

      {/* previous / next track, like on the player */}
      <nav className={styles.skip} aria-label={t.chapter}>
        {prev ? (
          <Link href={`${base}/${prev.slug}`} className={styles.skipLink}>
            <span className={styles.skipLabel}>
              <Arrow className={styles.skipBack} />
              {t.prev}
            </span>
            <span className={styles.skipTitle}>{typo(prev.title)}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={`${base}/${next.slug}`} className={`${styles.skipLink} ${styles.skipNext}`}>
            <span className={styles.skipLabel}>
              {t.next}
              <Arrow className={styles.skipIcon} />
            </span>
            <span className={styles.skipTitle}>{typo(next.title)}</span>
          </Link>
        ) : (
          <Link href={base} className={`${styles.skipLink} ${styles.skipNext}`}>
            <span className={styles.skipLabel}>{t.backList}</span>
            <span className={styles.skipTitle}>{t.heading}</span>
          </Link>
        )}
      </nav>
    </article>
  )
}
