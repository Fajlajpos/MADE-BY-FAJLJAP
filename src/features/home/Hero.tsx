import Image from 'next/image'
import { Arrow } from '@/components/ui/Arrow'
import { content } from '@/content/server'
import { typo } from '@/lib/typo/czech'
import { ArchTitle } from './ArchTitle'
import { HeroBubble } from './HeroBubble'
import { HeroStage } from './HeroStage'
import { HeroAtmos } from './HeroAtmos'
import { HeroParallax } from './HeroParallax'
import atmos from './HeroAtmos.module.css'
import shared from './home.module.css'
import styles from './Hero.module.css'

/**
 * The opening: „MADE BY FAJLAJP“ in one line, bent over the top in an arch;
 * under it me on the sofa with a laptop (a cut-out photo; until it comes, a framed stand-in);
 * short notes on either side, the intro and the way on at the bottom. The chrome cluster stays
 * behind, at the sides.
 */
/** The chrome sparkles round the title: [left %, top %, size px, delay s]. From the 7th on only on a wide screen. */
const SPARKLES: [number, number, number, number][] = [
  [16, 2, 22, 0],
  [82, 10, 14, 1.2],
  [8, 28, 10, 2.4],
  [90, 26, 16, 3.6],
  [48, -4, 12, 0.6],
  [30, 46, 9, 3],
  [70, 44, 11, 1.8],
  [3, 8, 13, 4.2],
  [96, 4, 9, 0.3],
  [24, 20, 8, 2.1],
  [62, 18, 10, 3.9],
  [86, 52, 14, 1.5],
  [12, 56, 12, 2.7],
  [40, 8, 7, 4.5],
  [54, 30, 9, 1.1],
  [76, 2, 12, 2.9],
  [20, 36, 10, 4],
  [92, 40, 8, 0.9],
  [5, 44, 9, 3.3],
  [58, 6, 8, 2.2],
  [34, 0, 11, 3.7],
  [100, 18, 11, 1.7],
]

export async function Hero() {
  const { home, getSlot, ui } = await content()
  const { hero } = home
  const sofa = getSlot('home.sofa')
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <HeroAtmos />
      <HeroParallax />
      <HeroStage />

      <div className={styles.inner}>
        <div className={styles.top}>
          <p className="label">{typo(hero.tag)}</p>
        </div>

        <div className={styles.stage}>
          {/* small chrome sparkles around the title, twinkling one after another */}
          <span className={styles.sparkles} aria-hidden="true">
            {SPARKLES.map(([x, y, s, d], i) => (
              <i key={i} data-far={i >= 6 || undefined} style={{ left: `${x}%`, top: `${y}%`, ['--s' as string]: `${s}px`, animationDelay: `${d}s` }} />
            ))}
          </span>

          <h1 id="hero-title" className={styles.arch}>
            <span className="visually-hidden">{hero.arch.join(' ')} – {ui.hero.label}</span>
            <ArchTitle />
          </h1>

          {/* the mist runs between the title and me: over the foot of the letters, behind the
              cloud; and the light behind the cloud that lifts it out of the dark */}
          <span className={atmos.weave} aria-hidden="true">
            <i />
          </span>
          <span className={atmos.backlight} aria-hidden="true" />

          <div className={styles.photo} data-cloud-slot="">
            {/* faint in the hero (the flying copy brings it up in full as you scroll) */}
            <span className="cloud-light-level" style={{ ['--level' as string]: 0.15 }} aria-hidden="true">
              <span className="cloud-light" />
            </span>
            {sofa.src ? (
              <Image src={sofa.src} alt={sofa.alt} fill priority sizes="(min-width: 1024px) 50vw, 90vw" className={styles.photoImg} />
            ) : (
              <div className={styles.photoStandIn} role="img" aria-label={sofa.alt}>
                <span>{ui.hero.photoSoon}</span>
              </div>
            )}
            <HeroBubble name={hero.bubble.name} typing={hero.bubble.typing} lines={hero.bubble.lines.map((l) => typo(l))} />
          </div>

          <ul className={styles.notes} role="list">
            {hero.notes.map((n) => (
              <li key={n.k}>
                <b>{n.k}</b>
                <span>{typo(n.v)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.bottom}>
          <p className={styles.intro}>{typo(hero.intro)}</p>
          <div className={styles.actions}>
            <a className={shared.button} href="#kontakt" data-magnetic="">
              {hero.ctaPrimary}
              <Arrow className={shared.arrow} />
            </a>
            <a className={shared.link} href="#co-delam">
              {hero.ctaSecondary}
            </a>
          </div>
          {/* the way down: a thin line with a light running along it */}
          <span className={styles.scrollCue} aria-hidden="true" />
        </div>
      </div>

      <HeroAtmos front />
    </section>
  )
}
