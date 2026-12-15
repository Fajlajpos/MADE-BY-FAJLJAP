import { Courier_Prime, Instrument_Sans, Mrs_Saint_Delafield } from 'next/font/google'

// One family for everything: Instrument Sans. Quiet, precise, a little narrow when it is set
// large (the wdth axis), so the chrome and the work carry the page, not the type.
export const instrument = Instrument_Sans({
  subsets: ['latin', 'latin-ext'],
  axes: ['wdth'],
  display: 'swap',
  variable: '--font-instrument',
})

/** Typewriter, only for the typed note in O mně. */
export const typewriter = Courier_Prime({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '700'],
  display: 'swap',
  variable: '--font-typewriter',
})

/** A handwritten signature, only for my signature on the record in Kdo jsem (not preloaded). */
export const signature = Mrs_Saint_Delafield({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  preload: false,
  variable: '--font-signature',
})

/** All font variables, for the className on <html>. */
export const fontVariables = `${instrument.variable} ${typewriter.variable} ${signature.variable}`
