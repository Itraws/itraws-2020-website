export type PaletteGroup = 'Primary' | 'Accent' | 'Defaults' | 'Secondary'

export interface BrandColor {
  name: string
  token: string
  hex: string
  group: PaletteGroup
}

export const BRAND_PALETTE: readonly BrandColor[] = [
  { name: 'Peru', token: '--brand-peru', hex: '#C2825E', group: 'Primary' },
  { name: 'White Smoke', token: '--brand-white-smoke', hex: '#F6F1EE', group: 'Primary' },
  { name: 'Wheat', token: '--brand-wheat', hex: '#D8C3B6', group: 'Accent' },
  { name: 'Tan', token: '--brand-tan', hex: '#C7A995', group: 'Accent' },
  { name: 'Saddle Brown', token: '--brand-saddle-brown', hex: '#443223', group: 'Accent' },
  { name: 'Black', token: '--brand-black', hex: '#041314', group: 'Defaults' },
  { name: 'Grey', token: '--brand-grey', hex: '#2B322E', group: 'Defaults' },
  { name: 'White', token: '--brand-white', hex: '#FFFFFF', group: 'Defaults' },
  { name: 'Light Blue', token: '--brand-light-blue', hex: '#6B8CCE', group: 'Secondary' },
  { name: 'Dark Blue', token: '--brand-dark-blue', hex: '#1D3E86', group: 'Secondary' },
  { name: 'Dark Purple', token: '--brand-dark-purple', hex: '#2A044A', group: 'Secondary' },
  { name: 'Yellow', token: '--brand-yellow', hex: '#FFE9AF', group: 'Secondary' },
  { name: 'Tomato', token: '--brand-tomato', hex: '#F07241', group: 'Secondary' },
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
  font: string
  weight: number
  size: string
  lineHeight: string
  letterSpacing: string
  sample: string
}

export const TYPE_SCALE: readonly TypeRole[] = [
  {
    role: 'Hero / Display',
    utility: 'type-display',
    font: 'Rufina',
    weight: 400,
    size: '64–96px',
    lineHeight: '95%',
    letterSpacing: '-2%',
    sample: 'We build modern tools',
  },
  {
    role: 'Section Heading',
    utility: 'type-section-heading',
    font: 'Rufina',
    weight: 400,
    size: '40–56px',
    lineHeight: '95%',
    letterSpacing: '-2%',
    sample: 'Building technology for Africa',
  },
  {
    role: 'Title',
    utility: 'type-title',
    font: 'Sintony Bold',
    weight: 700,
    size: '24–32px',
    lineHeight: '116%',
    letterSpacing: '-2%',
    sample: 'The People of the Kingdom',
  },
  {
    role: 'Body / Subtitles',
    utility: 'type-body',
    font: 'Sintony Regular',
    weight: 400,
    size: '16px',
    lineHeight: '140%',
    letterSpacing: '-2%',
    sample:
      'The king, seeing how much happier his subjects were, realized the error of his ways and repealed the joke tax.',
  },
  {
    role: 'Label / Mono / Data',
    utility: 'type-label',
    font: 'Fragment Mono',
    weight: 400,
    size: '12px or 16px',
    lineHeight: '135%',
    letterSpacing: '+5%',
    sample: 'Sunnyside Ambassador — Install Complete — 2,400 kWh — Jan 2025',
  },
] as const
