import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { BRAND_PALETTE, PALETTE_GROUPS, TYPE_SCALE } from '../lib/design-tokens'
import { badgeVariants } from '../components/ui/badge'
import { buttonVariants } from '../components/ui/button'

const root = path.join(import.meta.dir, '..')
const globalsCss = readFileSync(path.join(root, 'app', 'globals.css'), 'utf8')

describe('ITRAWS design tokens', () => {
  test('every brand token in globals.css matches the guide hex', () => {
    for (const color of BRAND_PALETTE) {
      const match = globalsCss.match(new RegExp(`${color.token}:\\s*(#[0-9a-fA-F]{6})`))
      expect(match?.[1]?.toUpperCase()).toBe(color.hex)
    }
  })

  test('palette covers all four guide groups with unique tokens', () => {
    for (const group of PALETTE_GROUPS) {
      expect(BRAND_PALETTE.some((color) => color.group === group)).toBe(true)
    }
    expect(BRAND_PALETTE).toHaveLength(13)
    expect(new Set(BRAND_PALETTE.map((color) => color.token)).size).toBe(BRAND_PALETTE.length)
  })

  test('guide type roles map to CSS utilities', () => {
    expect(TYPE_SCALE.map((role) => role.utility)).toEqual([
      'type-display',
      'type-section-heading',
      'type-title',
      'type-body',
      'type-label',
    ])
    for (const role of TYPE_SCALE) {
      const defined =
        globalsCss.includes(`@utility ${role.utility}`) ||
        readFileSync(path.join(root, 'node_modules', 'craft-ds', 'ds.css'), 'utf8').includes(
          `@utility ${role.utility}`,
        )
      expect(defined).toBe(true)
    }
  })

  test('shadcn semantic tokens are wired to the brand palette', () => {
    expect(globalsCss).toContain('--background: var(--brand-white-smoke)')
    expect(globalsCss).toContain('--foreground: var(--brand-black)')
    expect(globalsCss).toContain('--primary: var(--brand-peru)')
    expect(globalsCss).toContain('--primary-foreground: var(--brand-white-smoke)')
    expect(globalsCss).toContain('--font-display: var(--font-rufina)')
    expect(globalsCss).toContain('--font-sans: var(--font-sintony)')
    expect(globalsCss).toContain('--font-mono: var(--font-fragment-mono)')
  })
})

describe('guide component variants', () => {
  test('buttons follow the guide 50px / 24px padding geometry', () => {
    const primary = buttonVariants({ variant: 'default' })
    expect(primary).toContain('h-[50px]')
    expect(primary).toContain('px-6')
    expect(buttonVariants({ variant: 'icon' })).toContain('size-[40px]')
    for (const variant of ['secondary', 'emphasis', 'yellow', 'blue', 'purple'] as const) {
      expect(buttonVariants({ variant })).toContain('h-[50px]')
    }
  })

  test('badges follow the guide 25px mono pill', () => {
    for (const variant of ['default', 'secondary', 'emphasis', 'yellow', 'label'] as const) {
      const classes = badgeVariants({ variant })
      expect(classes).toContain('h-[25px]')
      expect(classes).toContain('font-mono')
      expect(classes).toContain('uppercase')
    }
  })
})
