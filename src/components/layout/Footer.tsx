import Image from 'next/image'
import { content } from '@/content/server'
import { typo } from '@/lib/typo/czech'
import { NavList } from './NavList'
import styles from './Footer.module.css'

const YEAR = 2026

/**
 * The foot of every page: quiet columns — a line
 * and the address, the sections, elsewhere, the operator's details (§ 435 OZ) — and the base row.
 */
export async function Footer() {
  const { site, ui } = await content()
  const t = ui.footer
  const { business } = site
  return (
    <footer className={styles.footer}>
      {/* a thin torn-paper line along the top edge (public/textures, cut from a photo) */}
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative cut-out */}
      <img className={styles.tear} src="/textures/rip-04.webp" alt="" aria-hidden="true" width={2937} height={219} loading="lazy" decoding="async" />

      <div className={styles.inner}>
        <div className={styles.lead}>
          <p className={styles.statement}>{typo(t.statement)}</p>
          <a className={styles.mail} href={`mailto:${site.contact.email}`}>
            <span>{site.contact.email}</span>
            <svg className={styles.mailArrow} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </a>
        </div>

        <nav className={`${styles.col} ${styles.colNav}`} aria-labelledby="pata-stranka">
          <h2 id="pata-stranka" className={styles.colTitle}>
            {t.onPage}
          </h2>
          <NavList className={styles.list} linkClassName={styles.link} indexClassName={styles.index} indexes />
        </nav>

        <section className={`${styles.col} ${styles.colElse}`} aria-labelledby="pata-jinde">
          <h2 id="pata-jinde" className={styles.colTitle}>
            {t.elsewhere}
          </h2>
          <ul className={styles.list} role="list">
            {site.socials.map((s) => (
              <li key={s.label}>
                <a className={styles.link} href={s.href}>
                  <span>{s.label}</span>
                  <svg className={styles.out} viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 17L17 7M9 7h8v8" />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className={`${styles.col} ${styles.colOperator}`} aria-labelledby="pata-provozovatel">
          <h2 id="pata-provozovatel" className={styles.colTitle}>
            {t.operator}
          </h2>
          <address className={styles.operator}>
            <span>{business.name}</span>
            <span>{business.address}</span>
            <span>{t.ico} {business.ico}</span>
            <span className={styles.registry}>{typo(business.registry)}</span>
          </address>
        </section>
      </div>

      <div className={styles.base}>
        <p>
          © {YEAR} {site.brand}
        </p>
        {/* the signature I put on every job: small, in the middle */}
        <span className={styles.signature}>
          <Image src="/brand/made-by-fajlajp-liquid-small.webp" alt="Made by FAJLAJP" width={705} height={120} unoptimized />
          {/* a small glint that runs across it now and then */}
          <span className={styles.signatureGlint} aria-hidden="true" />
        </span>
        <a className={styles.top} href="#obsah">
          {t.top}
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 19V6M6 11l6-6 6 6" />
          </svg>
        </a>
      </div>
    </footer>
  )
}
