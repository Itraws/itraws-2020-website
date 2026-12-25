import { describe, expect, test } from 'bun:test'
import {
  DESIRED_COMPONENTS,
  DESIRED_CONTENT_TYPES,
  STARTER_COMPONENTS_TO_DELETE,
  STARTER_CONTENT_TYPES_TO_DELETE,
  syncContentTypes,
} from '../scripts/strapi-sync-content-types'
import {
  isSubsetEqual,
  matchesContent,
  requestJson,
  type FetchImpl,
} from '../scripts/lib/strapi-admin'

const EXPECTED_COMPONENT_UIDS = [
  'shared.link',
  'shared.nav-link',
  'shared.social-link',
  'shared.captioned-image',
  'shared.logo',
  'shared.principle',
  'shared.detailed-principle',
  'shared.key-label',
  'shared.share-channel',
  'shared.article-tag',
  'shared.article-author',
  'shared.home-hero',
  'shared.home-mission',
  'shared.home-product',
  'shared.home-journal',
  'shared.about-hero',
  'shared.about-approach',
  'shared.about-work',
  'shared.product-showcase',
  'shared.blog-masthead',
  'shared.blog-featured',
  'shared.blog-archive',
  'shared.site-footer',
  'shared.privacy-hero',
]

const EXPECTED_CONTENT_TYPE_UIDS = [
  'api::site-setting.site-setting',
  'api::home.home',
  'api::about.about',
  'api::products-page.products-page',
  'api::blog-page.blog-page',
  'api::blog-post-page.blog-post-page',
  'api::privacy.privacy',
  'api::article.article',
]

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('Strapi schema definitions', () => {
  test('declares the full component and content type UID lists', () => {
    expect(Object.keys(DESIRED_COMPONENTS).sort()).toEqual([...EXPECTED_COMPONENT_UIDS].sort())
    expect(Object.keys(DESIRED_CONTENT_TYPES).sort()).toEqual(
      [...EXPECTED_CONTENT_TYPE_UIDS].sort(),
    )
  })

  test('components belong to the shared category and reference valid components', () => {
    for (const [uid, component] of Object.entries(DESIRED_COMPONENTS)) {
      expect(component.category, uid).toBe('shared')
      const apiId = uid.split('.')[1]
      expect(component.displayName.toLowerCase().replace(/\s+/g, '-')).toBe(apiId)
      for (const [attributeName, attribute] of Object.entries(component.attributes)) {
        if (attribute.type === 'component') {
          expect(
            DESIRED_COMPONENTS[attribute.component ?? ''],
            `${uid}.${attributeName}`,
          ).toBeDefined()
        }
        expect(attributeName).not.toBe('id')
      }
    }
  })

  test('content types are localized and reference valid components', () => {
    for (const [uid, contentType] of Object.entries(DESIRED_CONTENT_TYPES)) {
      expect(contentType.pluginOptions, uid).toEqual({ i18n: { localized: true } })
      for (const [name, attribute] of Object.entries(contentType.attributes)) {
        if (attribute.type === 'component') {
          expect(DESIRED_COMPONENTS[attribute.component ?? '']).toBeDefined()
        }
        expect(attribute.pluginOptions, `${uid}.${name}`).toEqual({
          i18n: { localized: true },
        })
      }
    }
  })

  test('single types and article draft/publish flags match the contract', () => {
    const singleTypes = Object.entries(DESIRED_CONTENT_TYPES).filter(
      ([uid]) => uid !== 'api::article.article',
    )
    expect(singleTypes).toHaveLength(7)
    for (const [uid, contentType] of singleTypes) {
      expect(contentType.kind, uid).toBe('singleType')
      expect(contentType.draftAndPublish, uid).toBe(false)
    }
    expect(DESIRED_CONTENT_TYPES['api::article.article']).toMatchObject({
      kind: 'collectionType',
      draftAndPublish: true,
    })
    expect(DESIRED_CONTENT_TYPES['api::article.article']?.attributes.featured).toMatchObject({
      type: 'boolean',
      default: false,
      pluginOptions: { i18n: { localized: true } },
    })
    expect(DESIRED_CONTENT_TYPES['api::article.article']?.attributes.slug).toMatchObject({
      type: 'uid',
      targetField: 'title',
      required: true,
      pluginOptions: { i18n: { localized: true } },
    })
  })

  test('components required by the mappers are required in the schema', () => {
    const requiredComponents: Record<string, string[]> = {
      'shared.home-product': ['logo', 'image'],
      'shared.about-work': ['image'],
      'api::site-setting.site-setting': ['footer'],
      'api::home.home': ['hero', 'mission', 'product', 'journal'],
      'api::about.about': ['hero', 'approach', 'work'],
      'api::blog-page.blog-page': ['masthead', 'featured', 'archive'],
      'api::privacy.privacy': ['hero'],
    }

    for (const [uid, fields] of Object.entries(requiredComponents)) {
      const attributes =
        DESIRED_CONTENT_TYPES[uid]?.attributes ?? DESIRED_COMPONENTS[uid]?.attributes
      expect(attributes, uid).toBeDefined()
      for (const field of fields) {
        expect(attributes?.[field], `${uid}.${field}`).toMatchObject({
          type: 'component',
          required: true,
        })
      }
    }
  })

  test('site settings expose the social link component with display flags', () => {
    expect(DESIRED_COMPONENTS['shared.social-link']?.attributes.display).toMatchObject({
      type: 'boolean',
      default: false,
    })
    expect(
      DESIRED_CONTENT_TYPES['api::site-setting.site-setting']?.attributes.socialLinks,
    ).toMatchObject({
      type: 'component',
      component: 'shared.social-link',
      repeatable: true,
      pluginOptions: { i18n: { localized: true } },
    })
  })

  test('starter content types and components to remove are listed', () => {
    expect(STARTER_CONTENT_TYPES_TO_DELETE).toEqual([
      'api::author.author',
      'api::category.category',
      'api::global.global',
    ])
    expect(STARTER_COMPONENTS_TO_DELETE).toEqual([
      'shared.media',
      'shared.quote',
      'shared.rich-text',
      'shared.seo',
      'shared.slider',
    ])
    for (const uid of [...STARTER_CONTENT_TYPES_TO_DELETE, ...STARTER_COMPONENTS_TO_DELETE]) {
      expect(DESIRED_CONTENT_TYPES[uid]).toBeUndefined()
      expect(DESIRED_COMPONENTS[uid]).toBeUndefined()
    }
  })

  test('dry-run sync reports drift without mutating Strapi', async () => {
    const calls: Array<{ url: string; method: string }> = []
    const fetchImpl: FetchImpl = async (input, init) => {
      const url = String(input)
      calls.push({ url, method: init?.method ?? 'GET' })
      if (url.includes('/content-type-builder/components')) {
        return jsonResponse({ data: [] })
      }
      if (url.includes('/content-type-builder/content-types')) {
        return jsonResponse({ data: [] })
      }
      throw new Error(`Unexpected request: ${url}`)
    }

    const summary = await syncContentTypes({
      baseUrl: 'https://cms.example.com',
      token: 'test-token',
      fetchImpl,
      dryRun: true,
    })

    expect(summary.componentsCreated).toHaveLength(24)
    expect(summary.componentsUpdated).toHaveLength(0)
    expect(summary.contentTypesCreated).toHaveLength(8)
    expect(summary.starterTypesMissing).toHaveLength(3)
    expect(summary.starterComponentsMissing).toHaveLength(5)
    expect(calls.every((call) => call.method === 'GET')).toBe(true)
    expect(calls.some((call) => call.url.includes('/admin/init'))).toBe(false)
  })

  test('existing content types without per-attribute localization are updated', async () => {
    const components = Object.entries(DESIRED_COMPONENTS).map(([uid, desired]) => ({
      uid,
      category: desired.category,
      apiId: uid.split('.')[1],
      schema: {
        displayName: desired.displayName,
        description: desired.description,
        icon: desired.icon,
        attributes: desired.attributes,
      },
    }))
    const contentTypes = Object.entries(DESIRED_CONTENT_TYPES).map(([uid, desired]) => ({
      uid,
      schema: {
        ...desired,
        attributes: Object.fromEntries(
          Object.entries(desired.attributes).map(([name, attribute]) => {
            const { pluginOptions: _pluginOptions, ...legacy } = attribute
            return [name, legacy]
          }),
        ),
      },
    }))
    const fetchImpl: FetchImpl = async (input) => {
      const url = String(input)
      if (url.includes('/content-type-builder/components')) {
        return jsonResponse({ data: components })
      }
      return jsonResponse({ data: contentTypes })
    }

    const summary = await syncContentTypes({
      baseUrl: 'https://cms.example.com',
      token: 'test-token',
      fetchImpl,
      dryRun: true,
    })

    expect(summary.contentTypesSkipped).toHaveLength(0)
    expect(summary.contentTypesUpdated).toHaveLength(8)
  })

  test('sync skips a schema that already matches', async () => {
    const components = Object.entries(DESIRED_COMPONENTS).map(([uid, desired]) => ({
      uid,
      category: desired.category,
      apiId: uid.split('.')[1],
      schema: {
        displayName: desired.displayName,
        description: desired.description,
        icon: desired.icon,
        attributes: desired.attributes,
      },
    }))
    const contentTypes = Object.entries(DESIRED_CONTENT_TYPES).map(([uid, desired]) => ({
      uid,
      schema: { ...desired },
    }))
    const methods: string[] = []
    const fetchImpl: FetchImpl = async (input, init) => {
      methods.push(init?.method ?? 'GET')
      const url = String(input)
      if (url.includes('/content-type-builder/components')) {
        return jsonResponse({ data: components })
      }
      return jsonResponse({ data: contentTypes })
    }

    const summary = await syncContentTypes({
      baseUrl: 'https://cms.example.com',
      token: 'test-token',
      fetchImpl,
    })

    expect(summary.componentsSkipped).toHaveLength(24)
    expect(summary.contentTypesSkipped).toHaveLength(8)
    expect(summary.componentsCreated).toHaveLength(0)
    expect(summary.contentTypesUpdated).toHaveLength(0)
    expect(methods.every((method) => method === 'GET')).toBe(true)
  })
})

describe('Strapi admin helpers', () => {
  test('isSubsetEqual and matchesContent compare media ids and nested arrays', () => {
    expect(
      isSubsetEqual(
        { type: 'string', required: true },
        { type: 'string', required: true, private: false },
      ),
    ).toBe(true)
    expect(
      isSubsetEqual({ type: 'string', required: true }, { type: 'string', required: false }),
    ).toBe(false)
    expect(
      matchesContent(
        { image: 7, caption: 'x' },
        { image: { id: 7, url: '/uploads/x' }, caption: 'x', id: 1 },
      ),
    ).toBe(true)
    expect(matchesContent({ image: 7 }, { image: { id: 8 } })).toBe(false)
    expect(matchesContent([{ name: 'a' }], [{ name: 'a', id: 2 }])).toBe(true)
    expect(matchesContent([{ name: 'a' }], [{ name: 'b', id: 2 }])).toBe(false)
  })

  test('requestJson retries transient 502 responses and never leaks the token in errors', async () => {
    let calls = 0
    const fetchImpl: FetchImpl = async () => {
      calls += 1
      if (calls === 1) {
        return jsonResponse({ error: { message: 'Bad Gateway' } }, 502)
      }
      return jsonResponse({ ok: true })
    }
    const body = await requestJson<{ ok: boolean }>(
      fetchImpl,
      'https://cms.example.com',
      '/admin/init',
      { sleep: async () => {} },
    )
    expect(body).toEqual({ ok: true })
    expect(calls).toBe(2)

    const failing: FetchImpl = async () =>
      jsonResponse({ error: { message: 'Policy Failed' } }, 403)
    await expect(
      requestJson(
        failing,
        'https://cms.example.com',
        '/content-manager/single-types/api::home.home',
        {
          headers: { Authorization: 'Bearer super-secret-token' },
        },
      ),
    ).rejects.toThrow(
      'Strapi request failed: GET /content-manager/single-types/api::home.home -> 403 Policy Failed',
    )
  })
})
