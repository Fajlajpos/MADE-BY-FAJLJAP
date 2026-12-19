import Image from 'next/image'
import styles from './HeroAtmos.module.css'

/** The clouds, far to near. The place, size and light of each one are in the CSS ([data-c]). */
const CLOUDS = [
  { id: 'far-l', src: '/hero/sky-10.webp', w: 1100, h: 521, sizes: '(min-width: 760px) 20vw, 50vw' },
  { id: 'far-r', src: '/hero/sky-12.webp', w: 1100, h: 535, sizes: '(min-width: 760px) 17vw, 45vw' },
  { id: 'mid-l', src: '/hero/sky-14.webp', w: 1100, h: 742, sizes: '(min-width: 760px) 36vw, 75vw' },
  { id: 'mid-r', src: '/hero/sky-11.webp', w: 1100, h: 663, sizes: '(min-width: 760px) 34vw, 70vw' },
  { id: 'near-l', src: '/hero/cloud-c.webp', w: 900, h: 1067, sizes: '54vw' },
  { id: 'near-r', src: '/hero/cloud-b.webp', w: 900, h: 1000, sizes: '54vw' },
]

/**
 * The hero's background: clouds cut out of the same photo as the one I sit on, so they share its
 * texture and light. Three distances (far ones small and dark, near ones big and lighter) on both
 * sides, the middle left dark for the title and me. They float slowly, shift with the pointer and
 * part on scroll, each by its distance. `front` renders only the near pair: it goes after the 3D
 * objects, so those clouds stand in front of them (still under the text). Decoration only.
 */
export function HeroAtmos({ front = false }: { front?: boolean }) {
  return (
    <div className={styles.atmos} data-atmos="" data-front={front || undefined} aria-hidden="true">
      {!front && <div className={styles.sky} />}
      {CLOUDS.filter((c) => c.id.startsWith('near') === front).map((c) => (
        <div key={c.id} className={styles.cloud} data-c={c.id}>
          <Image src={c.src} alt="" width={c.w} height={c.h} sizes={c.sizes} loading="eager" />
        </div>
      ))}
    </div>
  )
}
