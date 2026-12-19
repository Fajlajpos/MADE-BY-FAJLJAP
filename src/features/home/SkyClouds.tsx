import Image from 'next/image'
import styles from './SkyClouds.module.css'

/** Which clouds stand where: [picture, its height at 1100 px wide]. No picture is used twice on
 *  the page; their place, size and light are in the CSS (by place and order). */
const PLACES = {
  video: [['19', 655], ['20', 565]],
  services: [['15', 546], ['13', 217]],
  process: [['07', 632], ['08', 436]],
  work: [['02', 801]],
  about: [['03', 281]],
  prices: [['09', 954]],
  social: [['05', 615], ['04', 879]],
  landing: [['01', 500], ['06', 571], ['16', 625], ['17', 615], ['18', 686]],
} as const

/**
 * The page is one flight down from the hero's clouds: bright at the top, then a
 * lone cloud here and there, each section's dimmer, dimmest at about and prices; two hang behind
 * the phone in "Sleduj mě", and at the end a floor of clouds lights up as you come down to it,
 * above the footer. Each cloud is lit evenly, down to its underside. Every cloud has its own shape,
 * all built from the cloud in the photo I sit in. Always behind the content, in the gaps between sections; they
 * rise a little faster than the page as you scroll. Decoration only.
 */
export function SkyClouds({ place }: { place: keyof typeof PLACES }) {
  return (
    <div className={styles.sky} data-place={place} aria-hidden="true">
      {PLACES[place].map(([n, h]) => (
        <div key={n} className={styles.cloud}>
          <Image src={`/hero/sky-${n}.webp`} alt="" width={1100} height={h} sizes="(min-width: 760px) 40vw, 85vw" />
        </div>
      ))}
    </div>
  )
}
