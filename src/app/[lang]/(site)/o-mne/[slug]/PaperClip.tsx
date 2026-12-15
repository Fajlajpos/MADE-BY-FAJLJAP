import { useId } from 'react'
import styles from './page.module.css'

/**
 * A real paper clip (a Gem: three bends of steel wire) slid over a sheet's top edge. The paper
 * sits between its loops: the big outer loop lies in front of the sheet, the small inner loop is
 * behind it, so only the part above the edge shows (clipped at y = 30, where the sheet starts:
 * the svg sits 30px above it). The wire is drawn three times: a dark edge, the steel, a thin
 * highlight along it — so it reads as round, polished wire, not a line.
 */
const FRONT = 'M28 30 V18 A10 10 0 0 0 8 18 V100 A12 12 0 0 0 32 100 V46'
const BACK = 'M16 36 V88 A6 6 0 0 0 28 88 V30'

export function PaperClip({ className = '' }: { className?: string }) {
  // two clips on one page: each needs its own clip-path id
  const id = `clip${useId().replace(/:/g, '')}`
  return (
    <svg className={`${styles.clip} ${className}`} viewBox="0 0 40 118" width="40" height="118" aria-hidden="true">
      <defs>
        <clipPath id={id}>
          <rect x="0" y="0" width="40" height="30" />
        </clipPath>
      </defs>
      {/* the inner loop, behind the paper: only above its edge, a little darker */}
      <g clipPath={`url(#${id})`} opacity="0.85">
        <path d={BACK} className={styles.wireEdge} />
        <path d={BACK} className={styles.wireSteel} />
        <path d={BACK} className={styles.wireShine} />
      </g>
      {/* the outer loop, in front of the paper */}
      <path d={FRONT} className={styles.wireEdge} />
      <path d={FRONT} className={styles.wireSteel} />
      <path d={FRONT} className={styles.wireShine} />
    </svg>
  )
}
