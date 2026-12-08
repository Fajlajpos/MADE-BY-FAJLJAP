import styles from './ServiceMock.module.css'

export type ServiceMockKind = 'web' | 'shop' | 'redesign' | 'app'

/**
 * What each service gives you, drawn in the page's own look (black glass, chrome, the
 * holographic sheen) so it reads at a glance: a website, a shop with a basket, an old site
 * next to the new one, a phone app. Sized in container units, so it scales with its box.
 * Decorative: the words next to it say the same.
 */
export function ServiceMock({ kind, labels }: { kind: ServiceMockKind; labels: { buy: string; before: string; after: string } }) {
  return (
    <div className={styles.mock} data-kind={kind} aria-hidden="true">
      {kind === 'web' && <Web />}
      {kind === 'shop' && <Shop buy={labels.buy} />}
      {kind === 'redesign' && <Redesign before={labels.before} after={labels.after} />}
      {kind === 'app' && <App />}
    </div>
  )
}

function Bar({ url }: { url: string }) {
  return (
    <div className={styles.bar}>
      <span className={styles.dots}>
        <i />
        <i />
        <i />
      </span>
      <span className={styles.url}>{url}</span>
    </div>
  )
}

function Web() {
  return (
    <div className={styles.browser}>
      <Bar url="tvujweb.cz" />
      <div className={styles.page}>
        <div className={styles.nav}>
          <b />
          <span />
          <span />
          <span />
        </div>
        <div className={styles.hero}>
          <div className={styles.heroText}>
            <span className={styles.line} />
            <span className={styles.line} data-short="" />
            <span className={styles.pill} />
          </div>
          <span className={styles.photo} />
        </div>
        <div className={styles.row}>
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  )
}

function Shop({ buy }: { buy: string }) {
  return (
    <div className={styles.browser}>
      <Bar url="tvujobchod.cz" />
      <div className={styles.page}>
        <div className={styles.nav}>
          <b />
          <span />
          <span />
          <em className={styles.cart}>2</em>
        </div>
        <div className={styles.products}>
          {[0, 1, 2].map((n) => (
            <div key={n} className={styles.product} style={{ ['--h' as string]: `${(n - 1) * 12}deg` }}>
              <span className={styles.pic} />
              <span className={styles.line} data-short="" />
              <span className={styles.price} />
            </div>
          ))}
        </div>
        <span className={styles.buy}>{buy}</span>
      </div>
    </div>
  )
}

function Redesign({ before, after }: { before: string; after: string }) {
  return (
    <div className={styles.browser}>
      <Bar url="tvujstarejweb.cz" />
      <div className={styles.split}>
        {/* before: crowded, grey, tiny */}
        <div className={styles.old}>
          <span className={styles.oldLogo} />
          <span className={styles.oldMenu} />
          <div className={styles.oldBody}>
            <span className={styles.oldImg} />
            <span className={styles.oldText} />
          </div>
          <span className={styles.oldText} />
          <span className={styles.badge}>{before}</span>
        </div>
        {/* after: the same thing, redrawn */}
        <div className={styles.new}>
          <span className={styles.line} />
          <span className={styles.line} data-short="" />
          <span className={styles.photo} />
          <span className={styles.pill} />
          <span className={styles.badge} data-new="">
            {after}
          </span>
        </div>
        <span className={styles.handle} />
      </div>
    </div>
  )
}

function App() {
  return (
    <div className={styles.phone}>
      <span className={styles.notch} />
      <div className={styles.appHead}>
        <b />
        <span />
      </div>
      <span className={styles.card} />
      <ul className={styles.list}>
        <li data-done="" />
        <li data-done="" />
        <li />
      </ul>
      <span className={styles.pill} data-wide="" />
    </div>
  )
}
