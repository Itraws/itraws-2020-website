export type PaletteGroup = 'Primary' | 'Accent' | 'Defaults' | 'Secondary'

export interface BrandColor {
  name: string
  token: string
  group: PaletteGroup
}

export const BRAND_PALETTE: readonly BrandColor[] = [
  { name: 'Peru', token: '--brand-peru', group: 'Primary' },
  { name: 'White Smoke', token: '--brand-white-smoke', group: 'Primary' },
  { name: 'Wheat', token: '--brand-wheat', group: 'Accent' },
  { name: 'Tan', token: '--brand-tan', group: 'Accent' },
  { name: 'Saddle Brown', token: '--brand-saddle-brown', group: 'Accent' },
  { name: 'Black', token: '--brand-black', group: 'Defaults' },
  { name: 'Grey', token: '--brand-grey', group: 'Defaults' },
  { name: 'White', token: '--brand-white', group: 'Defaults' },
  { name: 'Light Blue', token: '--brand-light-blue', group: 'Secondary' },
  { name: 'Dark Blue', token: '--brand-dark-blue', group: 'Secondary' },
  { name: 'Dark Purple', token: '--brand-dark-purple', group: 'Secondary' },
  { name: 'Yellow', token: '--brand-yellow', group: 'Secondary' },
  { name: 'Tomato', token: '--brand-tomato', group: 'Secondary' },
] as const

export const PALETTE_GROUPS: readonly PaletteGroup[] = [
  'Primary',
  'Accent',
  'Defaults',
  'Secondary',
]

export interface TypeRole {
  role: string
  utility: string
  sample: string
}

export const TYPE_SCALE: readonly TypeRole[] = [
  {
    role: 'Hero / Display',
    utility: 'type-display',
    sample: 'We build modern tools',
  },
  {
    role: 'Section Heading',
    utility: 'type-section-heading',
    sample: 'Building technology for Africa',
  },
  {
    role: 'Title',
    utility: 'type-title',
    sample: 'The People of the Kingdom',
  },
  {
    role: 'Body / Subtitles',
    utility: 'type-body',
    sample:
      'The king, seeing how much happier his subjects were, realized the error of his ways and repealed the joke tax.',
  },
  {
    role: 'Label / Mono / Data',
    utility: 'type-label',
    sample: 'Sunnyside Ambassador — Install Complete — 2,400 kWh — Jan 2025',
  },
] as const
