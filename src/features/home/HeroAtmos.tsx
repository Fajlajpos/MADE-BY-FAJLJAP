import styles from './HeroAtmos.module.css'

/**
 * The hero's air, in layers at different distances: far back the night with one soft light from
 * above, then slow banks of mist far away, nearer ones in the middle, and (with `front`) a thin
 * veil of mist in front of everything, low down. Each bank drifts sideways at its own speed; as
 * you scroll away the far ones lag and the near one rushes past and grows, as if the camera flew
 * through. Monochrome, decoration only.
 */
export function HeroAtmos({ front = false }: { front?: boolean }) {
  if (front) {
    return (
      <div className={`${styles.layer} ${styles.front}`} aria-hidden="true">
        <i />
      </div>
    )
  }
  return (
    <div className={styles.atmos} aria-hidden="true">
      <div className={styles.sky} />
      <div className={`${styles.layer} ${styles.far}`}>
        <i />
      </div>
      <div className={`${styles.layer} ${styles.mid}`}>
        <i />
      </div>
      {/* light falling through the mist from above */}
      <div className={styles.rays}>
        <i />
        <i />
        <i />
      </div>
      {/* the dark heart behind the title and the cloud, and the light caught round its edge */}
      <div className={styles.core} />
      <div className={styles.halo} />
      {/* the page's dots, brighter in the dark heart, like stars at the end of a tunnel */}
      <div className={styles.dots} />
    </div>
  )
}
