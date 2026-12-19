import Image from 'next/image'
import styles from './SkyClouds.module.css'

const SHAPE = {
  a: { src: '/hero/cloud-a2.webp', w: 1400, h: 920 },
  b: { src: '/hero/cloud-b2.webp', w: 900, h: 1028 },
  c: { src: '/hero/cloud-c2.webp', w: 900, h: 1098 },
} as const

/** Which clouds stand where; their place, size and light are in the CSS (by place and order). */
const PLACES = {
  video: ['c', 'a'],
  services: ['a', 'a'],
  process: ['a', 'a'],
  work: ['a'],
  about: ['a'],
  prices: ['a'],
  social: ['a', 'a'],
  landing: ['a', 'a', 'a', 'c', 'b'],
} as const

/**
 * The page is one flight down from the hero's clouds: bright at the top, then a
 * lone cloud here and there, each section's dimmer, dimmest at about and prices; two hang behind
 * the phone in "Sleduj mě", and at the end a floor of clouds lights up as you come down to it,
 * above the footer. Each cloud is lit evenly, down to its underside. The same clouds as in the hero
 * (cut from the photo I sit in). Always behind the content, in the gaps between sections; they
 * rise a little faster than the page as you scroll. Decoration only.
 */
export function SkyClouds({ place }: { place: keyof typeof PLACES }) {
  return (
    <div className={styles.sky} data-place={place} aria-hidden="true">
      {PLACES[place].map((shape, i) => {
        const s = SHAPE[shape]
        return (
          <div key={i} className={styles.cloud}>
            <Image src={s.src} alt="" width={s.w} height={s.h} sizes="(min-width: 760px) 40vw, 85vw" />
          </div>
        )
      })}
    </div>
  )
}
