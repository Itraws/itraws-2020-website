import { Fragment_Mono, Rufina, Sintony } from 'next/font/google'

export const fontDisplay = Rufina({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-rufina',
})

export const fontSans = Sintony({
  subsets: ['latin'],
  weight: ['400', '700'],
  display: 'swap',
  variable: '--font-sintony',
})

export const fontMono = Fragment_Mono({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-fragment-mono',
})

export const fontVariables = `${fontDisplay.variable} ${fontSans.variable} ${fontMono.variable}`
