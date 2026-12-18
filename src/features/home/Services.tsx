import type { CSSProperties } from 'react'
import { Arrow } from '@/components/ui/Arrow'
import { content } from '@/content/server'
import type { Service } from '@/content/home'
import { Words } from '@/components/fx/Words'
import { typo } from '@/lib/typo/czech'
import { ServiceMock, type ServiceMockKind } from './ServiceMock'
import { SkyClouds } from './SkyClouds'
import { Studio } from './Studio'
import shared from './home.module.css'
import styles from './Services.module.css'

/** What each service looks like when it is done: the little drawn preview (ServiceMock). */
const MOCK: Record<Service['id'], ServiceMockKind> = {
  weby: 'web',
  'e-shopy': 'shop',
  redesign: 'redesign',
  aplikace: 'app',
}

/**
 * Your own picture for a service instead of the drawn preview (a screenshot or render in
 * /public, e.g. '/brand/service-weby.webp'). Empty: the drawn preview.
 */
const ART: Partial<Record<Service['id'], string>> = {}

/**
 * 02 Co dělám — four cards, each one first shows what you get (a small live preview: a website,
 * a shop with a basket, an old site next to the new one, a phone app) in a chrome screen frame,
 * then says it in words. On a wide screen the cards go big–small / small–big. Each keeps its
 * id (#sluzba-weby …): other parts link to them.
 */
export async function Services() {
  const { home } = await content()
  const { services } = home
  return (
    <section id="co-delam" className={shared.section} aria-labelledby="co-delam-title">
      <Studio />
      <SkyClouds place="services" />
      <header className={styles.head} data-cloud-perch="services">
        <p className={shared.label} data-reveal="">
          <b>{services.index}</b> {services.label}
        </p>
        <h2 id="co-delam-title" className={`${shared.h2} ${styles.h2}`} data-reveal="" style={{ '--reveal-i': 1 } as CSSProperties}>
          <Words text={services.heading} />
        </h2>
        <p className={`${shared.lead} ${styles.lead}`} data-reveal="" style={{ '--reveal-i': 2 } as CSSProperties}>
          {typo(services.lead)}
        </p>
      </header>

      <ul className={styles.grid} role="list">
        {services.items.map((item, i) => {
          const art = ART[item.id]
          return (
            <li
              key={item.id}
              id={`sluzba-${item.id}`}
              className={styles.card}
              data-cloud-lit=""
              data-kind={MOCK[item.id]}
              data-reveal=""
              style={{ '--reveal-i': i % 2 } as CSSProperties}
            >
              <article aria-labelledby={`sluzba-${item.id}-title`}>
                {/* a small chrome window, like the installer in 03: a title bar, a black screen, the preview */}
                <div className={styles.win} aria-hidden="true">
                  <div className={styles.titlebar}>
                    <span className={styles.titleIcon} />
                    <span className={styles.titleText}>{item.id}.exe</span>
                    <span className={styles.winButtons}>
                      <i />
                      <i />
                      <i />
                    </span>
                  </div>
                  <div className={styles.view}>
                    {art ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className={styles.art} src={art} alt="" loading="lazy" />
                    ) : (
                      <div className={styles.mock}>
                        <ServiceMock kind={MOCK[item.id]} labels={services.mock} />
                      </div>
                    )}
                  </div>
                </div>

                <div className={styles.text}>
                  <div className={styles.top}>
                    <span className={styles.num} aria-hidden="true">
                      {item.index}
                    </span>
                    <h3 id={`sluzba-${item.id}-title`} className={styles.title}>
                      {item.title}
                    </h3>
                    {item.tag && <span className={styles.tag}>{item.tag}</span>}
                  </div>
                  <p className={styles.body}>{typo(item.body)}</p>
                  <ul className={styles.points} role="list">
                    {item.points.map((point) => (
                      <li key={point}>{typo(point)}</li>
                    ))}
                  </ul>
                </div>

                {/* the tray's corner: straight to the form */}
                <a className={styles.corner} href="#kontakt" aria-label={`${services.cta}: ${item.title}`}>
                  <Arrow />
                </a>
              </article>
            </li>
          )
        })}
      </ul>

      <p className={styles.cta}>
        <a className={shared.button} href="#kontakt" data-magnetic="">
          {services.cta}
          <Arrow className={shared.arrow} />
        </a>
      </p>
    </section>
  )
}
