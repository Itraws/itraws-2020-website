import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import postcss from 'postcss'
import tailwind from '@tailwindcss/postcss'
import * as React from 'react'
import { BRAND_PALETTE, PALETTE_GROUPS, TYPE_SCALE } from '../lib/design-tokens'
import { cn } from '../lib/utils'
import { badgeVariants } from '../components/ui/badge'
import { buttonVariants } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Container, Nav } from 'craft-ds/ds'
import ShowcaseFooter from '../components/ShowcaseFooter'
import ShowcaseNav from '../components/ShowcaseNav'

const root = path.join(import.meta.dir, '..')
const globalsPath = path.join(root, 'app', 'globals.css')

const GUIDE_PALETTE = {
  '--brand-peru': { hex: '#c2825e', group: 'Primary' },
  '--brand-white-smoke': { hex: '#f6f1ee', group: 'Primary' },
  '--brand-wheat': { hex: '#d8c3b6', group: 'Accent' },
  '--brand-tan': { hex: '#c7a995', group: 'Accent' },
  '--brand-saddle-brown': { hex: '#443223', group: 'Accent' },
  '--brand-black': { hex: '#041314', group: 'Defaults' },
  '--brand-grey': { hex: '#2b322e', group: 'Defaults' },
  '--brand-white': { hex: '#ffffff', group: 'Defaults' },
  '--brand-light-blue': { hex: '#6b8cce', group: 'Secondary' },
  '--brand-dark-blue': { hex: '#1d3e86', group: 'Secondary' },
  '--brand-dark-purple': { hex: '#2a044a', group: 'Secondary' },
  '--brand-yellow': { hex: '#ffe9af', group: 'Secondary' },
  '--brand-tomato': { hex: '#f07241', group: 'Secondary' },
} as const

const GUIDE_FONTS = {
  display: "var(--font-rufina), Georgia, 'Times New Roman', serif",
  sans: 'var(--font-sintony), ui-sans-serif, system-ui, sans-serif',
  mono: 'var(--font-fragment-mono), ui-monospace, SFMono-Regular, monospace',
} as const

const GUIDE_TYPE_ROLES = [
  {
    utility: 'type-display',
    font: GUIDE_FONTS.display,
    size: 'clamp(4rem, 3.5rem + 2.09vw, 6rem)',
    lineHeight: '0.95',
    letterSpacing: '-0.02em',
    weight: '400',
  },
  {
    utility: 'type-section-heading',
    font: GUIDE_FONTS.display,
    size: 'clamp(2.5rem, 2.25rem + 1.05vw, 3.5rem)',
    lineHeight: '0.95',
    letterSpacing: '-0.02em',
    weight: '400',
  },
  {
    utility: 'type-title',
    font: GUIDE_FONTS.sans,
    size: 'clamp(1.5rem, 1.375rem + 0.52vw, 2rem)',
    lineHeight: '1.16',
    letterSpacing: '-0.02em',
    weight: '700',
  },
  {
    utility: 'type-body',
    font: GUIDE_FONTS.sans,
    size: '1rem',
    lineHeight: '1.4',
    letterSpacing: '-0.02em',
    weight: '400',
  },
  {
    utility: 'type-label',
    font: GUIDE_FONTS.mono,
    size: '0.75rem',
    lineHeight: '1.35',
    letterSpacing: '0.05em',
    weight: '400',
  },
] as const

const GUIDE_SEMANTIC_TOKENS = {
  '--background': '--brand-white-smoke',
  '--foreground': '--brand-black',
  '--card': '--brand-white',
  '--card-foreground': '--brand-black',
  '--popover': '--brand-white',
  '--popover-foreground': '--brand-black',
  '--primary': '--brand-peru',
  '--primary-foreground': '--brand-white-smoke',
  '--secondary': '--brand-white',
  '--secondary-foreground': '--brand-black',
  '--muted': '--brand-wheat',
  '--muted-foreground': '--brand-saddle-brown',
  '--accent': '--brand-tan',
  '--accent-foreground': '--brand-black',
  '--destructive': '--brand-tomato',
  '--destructive-foreground': '--brand-black',
  '--border': '--brand-tan',
  '--input': '--brand-tan',
  '--ring': '--brand-peru',
} as const

const GUIDE_THEME_TYPE_TOKENS = {
  '--text-h1': '4rem',
  '--text-h1--line-height': '0.95',
  '--text-h1--letter-spacing': '-0.02em',
  '--text-h1--font-weight': '400',
  '--text-h1-sm': '6rem',
  '--text-h2': '2.5rem',
  '--text-h2--line-height': '0.95',
  '--text-h2--letter-spacing': '-0.02em',
  '--text-h2--font-weight': '400',
  '--text-h2-sm': '3.5rem',
  '--text-h3': '1.5rem',
  '--text-h3--line-height': '1.16',
  '--text-h3--letter-spacing': '-0.02em',
  '--text-h3--font-weight': '700',
  '--text-body': '1rem',
  '--text-body--line-height': '1.4',
  '--text-caption': '0.75rem',
  '--text-caption--line-height': '1.35',
} as const

const GUIDE_THEME_UTILITIES = [
  { selector: '.rounded', property: 'border-radius', value: '0.25rem' },
  { selector: '.rounded-input', property: 'border-radius', value: '0.5rem' },
  { selector: '.rounded-journal', property: 'border-radius', value: '0.75rem' },
  { selector: '.rounded-card', property: 'border-radius', value: '1.5rem' },
  { selector: '.max-w-page', property: 'max-width', value: '90rem' },
] as const

interface CompiledGlobals {
  vars: Map<string, string>
  rules: Map<string, Record<string, string>>
}

let compiledGlobals: Promise<CompiledGlobals> | undefined

function compileGlobals(): Promise<CompiledGlobals> {
  compiledGlobals ??= (async () => {
    const result = await postcss([tailwind({ base: root })]).process(
      readFileSync(globalsPath, 'utf8'),
      { from: globalsPath },
    )
    const ast = postcss.parse(result.css)
    const vars = new Map<string, string>()
    const rules = new Map<string, Record<string, string>>()

    ast.walkRules((rule) => {
      if (rule.parent?.type === 'atrule' && rule.parent.name.endsWith('keyframes')) return
      const declarations: Record<string, string> = {}
      for (const node of rule.nodes) {
        if (node.type === 'decl') declarations[node.prop] = node.value
      }
      for (const selector of rule.selectors) {
        if (selector === ':root' || selector === ':host') {
          for (const [prop, value] of Object.entries(declarations)) {
            if (prop.startsWith('--')) vars.set(prop, value)
          }
          continue
        }
        rules.set(selector, { ...rules.get(selector), ...declarations })
      }
    })

    return { vars, rules }
  })()
  return compiledGlobals
}

function resolveVars(
  value: string,
  vars: Map<string, string>,
  seen = new Set<string>(),
): string {
  let result = value
  for (let pass = 0; pass < 10; pass += 1) {
    const next = result.replace(/var\(\s*(--[a-zA-Z0-9-]+)\s*\)/g, (match, name: string) => {
      if (seen.has(name)) return match
      const replacement = vars.get(name)
      if (replacement === undefined) return match
      return resolveVars(replacement, vars, new Set([...seen, name]))
    })
    if (next === result) break
    result = next
  }
  return result.replace(/\s+/g, ' ').trim()
}

describe('ITRAWS design tokens', () => {
  test('compiled brand palette matches the guide and showcase labels', async () => {
    const { vars } = await compileGlobals()

    for (const [token, guide] of Object.entries(GUIDE_PALETTE)) {
      expect(vars.get(token)).toBe(guide.hex)

      const label = BRAND_PALETTE.find((color) => color.token === token)
      expect(label).toBeDefined()
      expect(label?.group).toBe(guide.group)
    }

    expect(BRAND_PALETTE).toHaveLength(Object.keys(GUIDE_PALETTE).length)
    expect(new Set(BRAND_PALETTE.map((color) => color.token)).size).toBe(BRAND_PALETTE.length)
    expect([...PALETTE_GROUPS].sort()).toEqual(
      [...new Set(Object.values(GUIDE_PALETTE).map((color) => color.group))].sort(),
    )
  })

  test('guide type roles resolve to the intended compiled typography', async () => {
    const { vars, rules } = await compileGlobals()
    const body = rules.get('body') ?? {}

    for (const role of GUIDE_TYPE_ROLES) {
      const rule = rules.get(`.${role.utility}`)
      expect(rule).toBeDefined()

      const fontFamily = rule?.['font-family'] ?? body['font-family'] ?? ''
      const letterSpacing = rule?.['letter-spacing'] ?? body['letter-spacing'] ?? ''
      const fontWeight = rule?.['font-weight'] ?? body['font-weight'] ?? '400'

      expect(resolveVars(fontFamily, vars)).toBe(role.font)
      expect(resolveVars(rule?.['font-size'] ?? '', vars)).toBe(role.size)
      expect(resolveVars(rule?.['line-height'] ?? '', vars)).toBe(role.lineHeight)
      expect(resolveVars(letterSpacing, vars)).toBe(role.letterSpacing)
      expect(resolveVars(fontWeight, vars)).toBe(role.weight)
    }

    expect(TYPE_SCALE.map((role) => role.utility)).toEqual(
      GUIDE_TYPE_ROLES.map((role) => role.utility),
    )
  })

  test('craft-ds theme typography is overridden to the guide scale', async () => {
    const { vars } = await compileGlobals()

    for (const [token, value] of Object.entries(GUIDE_THEME_TYPE_TOKENS)) {
      expect(resolveVars(vars.get(token) ?? '', vars)).toBe(value)
    }
  })

  test('compiled shadcn semantic tokens and fonts are wired to brand tokens', async () => {
    const { vars } = await compileGlobals()

    for (const [semantic, brand] of Object.entries(GUIDE_SEMANTIC_TOKENS)) {
      expect(vars.get(semantic)).toBe(`var(${brand})`)
      expect(resolveVars(vars.get(semantic) ?? '', vars)).toBe(
        GUIDE_PALETTE[brand as keyof typeof GUIDE_PALETTE].hex,
      )
    }

    expect(resolveVars(vars.get('--font-display') ?? '', vars)).toBe(GUIDE_FONTS.display)
    expect(resolveVars(vars.get('--font-sans') ?? '', vars)).toBe(GUIDE_FONTS.sans)
    expect(resolveVars(vars.get('--font-mono') ?? '', vars)).toBe(GUIDE_FONTS.mono)
  })

  test('guide radii and container width compile to consumed utilities', async () => {
    const { vars, rules } = await compileGlobals()

    for (const utility of GUIDE_THEME_UTILITIES) {
      const rule = rules.get(utility.selector)
      expect(rule).toBeDefined()
      expect(resolveVars(rule?.[utility.property] ?? '', vars)).toBe(utility.value)
    }
  })

  test('craft-ds headings resolve to the guide bold weight', async () => {
    const { vars, rules } = await compileGlobals()

    const headings = [
      '.type-h3',
      '.type-h3-sm',
      '.type-h4',
      '.type-h4-sm',
      '.type-h5',
      '.type-h5-sm',
      '.type-h6',
      '.type-h6-sm',
      '.ds-prose h3',
      '.ds-prose h4',
      '.ds-prose h5',
      '.ds-prose h6',
    ]

    for (const selector of headings) {
      const rule = rules.get(selector)
      expect(rule).toBeDefined()
      expect(resolveVars(rule?.['font-weight'] ?? '', vars)).toBe('700')
    }
  })
})

describe('card radius', () => {
  function cardClasses(props: Parameters<typeof Card>[0]): string {
    const element = Card(props) as React.ReactElement<{ className: string }>
    return element.props.className
  }

  test('primary and secondary cards render with the 24px guide radius', async () => {
    const { vars, rules } = await compileGlobals()
    const radiusTokens = new Set(
      [...rules.keys()]
        .map((selector) => selector.replace(/^\./, ''))
        .filter((name) => name === 'rounded' || name.startsWith('rounded-')),
    )
    for (const variant of ['primary', 'secondary'] as const) {
      const radiusClasses = cardClasses({ variant })
        .split(/\s+/)
        .filter(
          (token) =>
            radiusTokens.has(token) &&
            !token.startsWith('rounded-t-') &&
            !token.startsWith('rounded-b-'),
        )

      expect(radiusClasses).toEqual(['rounded-card'])
    }

    const radius = rules.get('.rounded-card')?.['border-radius'] ?? ''
    expect(resolveVars(radius, vars)).toBe('1.5rem')

    const defaultRadiusClasses = cardClasses({})
      .split(/\s+/)
      .filter(
        (token) =>
          radiusTokens.has(token) &&
          !token.startsWith('rounded-t-') &&
          !token.startsWith('rounded-b-'),
      )
    expect(defaultRadiusClasses).toEqual(['rounded-xl'])
  })

  test('theme token overrides merge deterministically in cn', () => {
    expect(cn('rounded-xl', 'rounded-card')).toBe('rounded-card')
    expect(cn('rounded-input', 'rounded-none')).toBe('rounded-none')
    expect(cn('max-w-5xl', 'max-w-page')).toBe('max-w-page')
  })

  test('craft-ds containers replace max-w-5xl with the guide width', async () => {
    const { vars, rules } = await compileGlobals()
    const arbitrary = rules.get('.max-w-\\[var\\(--container-page\\)\\]')
    expect(resolveVars(arbitrary?.['max-width'] ?? '', vars)).toBe('90rem')

    const guideWidth = 'max-w-[var(--container-page)]'

    const navElement = ShowcaseNav({ locale: 'en' }) as React.ReactElement<
      React.ComponentProps<typeof Nav>
    >
    const nav = Nav(navElement.props) as React.ReactElement<{
      children: React.ReactElement<{ className: string }>
    }>
    const navContainer = nav.props.children.props.className.split(/\s+/)
    expect(navContainer).toContain(guideWidth)
    expect(navContainer).not.toContain('max-w-5xl')

    const footer = ShowcaseFooter() as React.ReactElement<{
      children: React.ReactElement<React.ComponentProps<typeof Container>>
    }>
    const footerContainer = Container(footer.props.children.props) as React.ReactElement<{
      className: string
    }>
    const footerTokens = footerContainer.props.className.split(/\s+/)
    expect(footerTokens).toContain(guideWidth)
    expect(footerTokens).not.toContain('max-w-5xl')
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
