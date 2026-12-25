#!/usr/bin/env bun
/**
 * Idempotently syncs the Itraws Strapi components and content types through the
 * Content-Type Builder API.
 *
 * Usage:
 *   bun scripts/strapi-sync-content-types.ts [--check]
 *
 * The admin token is read from STRAPI_ADMIN_TOKEN or the local token file and
 * is never printed.
 */
import {
  createStrapiAdminFetch,
  isSubsetEqual,
  requestJson,
  resolveStrapiAdminToken,
  resolveStrapiUrl,
  waitForStrapiReady,
  type FetchImpl,
  type JsonObject,
} from './lib/strapi-admin'

export interface StrapiAttribute {
  type: string
  required?: boolean
  component?: string
  repeatable?: boolean
  multiple?: boolean
  allowedTypes?: string[]
  targetField?: string
  enum?: string[]
  default?: unknown
  pluginOptions?: JsonObject
  [key: string]: unknown
}

export interface DesiredComponent {
  category: string
  displayName: string
  icon: string
  description: string
  attributes: Record<string, StrapiAttribute>
}

export interface DesiredContentType {
  displayName: string
  singularName: string
  pluralName: string
  draftAndPublish: boolean
  description: string
  kind: 'singleType' | 'collectionType'
  pluginOptions: JsonObject
  attributes: Record<string, StrapiAttribute>
}

interface ExistingComponent {
  uid: string
  category?: string
  apiId?: string
  schema?: {
    displayName?: string
    description?: string
    icon?: string
    attributes?: Record<string, StrapiAttribute>
  }
}

interface ExistingContentType {
  uid?: string
  schema?: {
    displayName?: string
    singularName?: string
    pluralName?: string
    draftAndPublish?: boolean
    description?: string
    kind?: string
    pluginOptions?: JsonObject
    attributes?: Record<string, StrapiAttribute>
  }
}

const string = (required = false): StrapiAttribute =>
  required ? { type: 'string', required: true } : { type: 'string' }
const text = (required = false): StrapiAttribute =>
  required ? { type: 'text', required: true } : { type: 'text' }
const integer = (required = false): StrapiAttribute =>
  required ? { type: 'integer', required: true } : { type: 'integer' }
const boolean = (defaultValue?: boolean): StrapiAttribute => ({
  type: 'boolean',
  ...(defaultValue === undefined ? {} : { default: defaultValue }),
})
const date = (required = false): StrapiAttribute =>
  required ? { type: 'date', required: true } : { type: 'date' }
const uid = (targetField: string, required = true): StrapiAttribute => ({
  type: 'uid',
  targetField,
  ...(required ? { required: true } : {}),
})
const enumeration = (values: string[], defaultValue?: string): StrapiAttribute => ({
  type: 'enumeration',
  enum: values,
  ...(defaultValue === undefined ? {} : { default: defaultValue }),
})
const media = (required = false): StrapiAttribute => ({
  type: 'media',
  multiple: false,
  allowedTypes: ['images'],
  ...(required ? { required: true } : {}),
})
const component = (
  componentUid: string,
  options: { repeatable?: boolean; required?: boolean } = {},
): StrapiAttribute => ({
  type: 'component',
  component: componentUid,
  repeatable: options.repeatable ?? false,
  ...(options.required ? { required: true } : {}),
})
const i18nLocalized: JsonObject = { i18n: { localized: true } }

/**
 * Strapi 5 only keeps localized values separate when the attribute itself is
 * marked localized; otherwise syncNonLocalizedAttributes copies en/fr values
 * over each other (strapi issue #25802). Mark every data attribute of a
 * localized content type explicitly.
 */
function localizeAttributes(
  attributes: Record<string, StrapiAttribute>,
): Record<string, StrapiAttribute> {
  return Object.fromEntries(
    Object.entries(attributes).map(([name, attribute]) => [
      name,
      { ...attribute, pluginOptions: { i18n: { localized: true } } },
    ]),
  )
}

export const DESIRED_COMPONENTS: Record<string, DesiredComponent> = {
  'shared.link': {
    category: 'shared',
    displayName: 'link',
    icon: 'link',
    description: '',
    attributes: {
      label: string(true),
      href: string(true),
    },
  },
  'shared.nav-link': {
    category: 'shared',
    displayName: 'nav link',
    icon: 'link',
    description: '',
    attributes: {
      label: string(true),
      href: string(true),
    },
  },
  'shared.social-link': {
    category: 'shared',
    displayName: 'social link',
    icon: 'link',
    description: '',
    attributes: {
      label: string(true),
      href: string(true),
      display: boolean(false),
    },
  },
  'shared.captioned-image': {
    category: 'shared',
    displayName: 'captioned image',
    icon: 'image',
    description: '',
    attributes: {
      image: media(true),
      caption: string(),
    },
  },
  'shared.logo': {
    category: 'shared',
    displayName: 'logo',
    icon: 'image',
    description: '',
    attributes: {
      image: media(true),
      width: integer(),
      height: integer(),
      alt: string(),
    },
  },
  'shared.principle': {
    category: 'shared',
    displayName: 'principle',
    icon: 'puzzle-piece',
    description: '',
    attributes: {
      index: string(),
      title: string(true),
    },
  },
  'shared.detailed-principle': {
    category: 'shared',
    displayName: 'detailed principle',
    icon: 'puzzle-piece',
    description: '',
    attributes: {
      index: string(),
      title: string(true),
      description: text(),
    },
  },
  'shared.key-label': {
    category: 'shared',
    displayName: 'key label',
    icon: 'tag',
    description: '',
    attributes: {
      key: string(true),
      label: string(true),
    },
  },
  'shared.share-channel': {
    category: 'shared',
    displayName: 'share channel',
    icon: 'share',
    description: '',
    attributes: {
      label: string(true),
    },
  },
  'shared.article-tag': {
    category: 'shared',
    displayName: 'article tag',
    icon: 'tag',
    description: '',
    attributes: {
      name: string(true),
      slug: string(true),
      canonicalName: string(),
    },
  },
  'shared.article-author': {
    category: 'shared',
    displayName: 'article author',
    icon: 'user',
    description: '',
    attributes: {
      // Strapi reserves `id` for system keys, so the author's slug/id is
      // stored as `authorId`. lib/strapi/mappers.ts maps it back to `id`.
      authorId: string(true),
      name: string(true),
    },
  },
  'shared.home-hero': {
    category: 'shared',
    displayName: 'home hero',
    icon: 'layout',
    description: '',
    attributes: {
      kicker: string(),
      headline: string(true),
      description: text(true),
      primaryAction: component('shared.link'),
      secondaryAction: component('shared.link'),
      image: component('shared.captioned-image', { required: true }),
    },
  },
  'shared.home-mission': {
    category: 'shared',
    displayName: 'home mission',
    icon: 'layout',
    description: '',
    attributes: {
      kicker: string(),
      headline: string(true),
      description: text(true),
      mapAlt: string(),
      mapCaption: string(),
      principles: component('shared.principle', { repeatable: true }),
    },
  },
  'shared.home-product': {
    category: 'shared',
    displayName: 'home product',
    icon: 'layout',
    description: '',
    attributes: {
      kicker: string(),
      logo: component('shared.logo', { required: true }),
      description: text(true),
      action: component('shared.link'),
      image: component('shared.captioned-image', { required: true }),
    },
  },
  'shared.home-journal': {
    category: 'shared',
    displayName: 'home journal',
    icon: 'layout',
    description: '',
    attributes: {
      kicker: string(),
      heading: string(true),
      deck: text(),
      action: component('shared.link'),
    },
  },
  'shared.about-hero': {
    category: 'shared',
    displayName: 'about hero',
    icon: 'layout',
    description: '',
    attributes: {
      kicker: string(),
      headline: string(true),
      lead: text(true),
      body: text(),
      mapAlt: string(),
      mapCaption: string(),
    },
  },
  'shared.about-approach': {
    category: 'shared',
    displayName: 'about approach',
    icon: 'layout',
    description: '',
    attributes: {
      kicker: string(),
      heading: string(true),
      principles: component('shared.detailed-principle', { repeatable: true }),
    },
  },
  'shared.about-work': {
    category: 'shared',
    displayName: 'about work',
    icon: 'layout',
    description: '',
    attributes: {
      kicker: string(),
      title: string(true),
      description: text(true),
      action: component('shared.link'),
      image: component('shared.captioned-image', { required: true }),
    },
  },
  'shared.product-showcase': {
    category: 'shared',
    displayName: 'product showcase',
    icon: 'layout',
    description: '',
    attributes: {
      anchor: string(true),
      category: string(),
      description: text(true),
      action: component('shared.link'),
      logo: component('shared.logo', { required: true }),
      imagePosition: enumeration(['center', 'top'], 'center'),
      image: component('shared.captioned-image', { required: true }),
      overviewLabel: string(),
      overviewHeading: string(),
      benefits: component('shared.detailed-principle', { repeatable: true }),
      journalLabel: string(),
      journalTitle: string(),
      journalAction: component('shared.link'),
    },
  },
  'shared.blog-masthead': {
    category: 'shared',
    displayName: 'blog masthead',
    icon: 'layout',
    description: '',
    attributes: {
      label: string(),
      title: string(true),
      introduction: text(),
    },
  },
  'shared.blog-featured': {
    category: 'shared',
    displayName: 'blog featured',
    icon: 'layout',
    description: '',
    attributes: {
      label: string(),
      actionLabel: string(),
    },
  },
  'shared.blog-archive': {
    category: 'shared',
    displayName: 'blog archive',
    icon: 'layout',
    description: '',
    attributes: {
      heading: string(true),
      postsCountLabel: string(),
      categoriesLabel: string(),
      searchLabel: string(),
      searchPlaceholder: string(),
      empty: string(),
      readPostLabel: string(),
    },
  },
  'shared.site-footer': {
    category: 'shared',
    displayName: 'site footer',
    icon: 'layout',
    description: '',
    attributes: {
      tagline: string(),
      slogan: string(),
      findLabel: string(),
      copyright: string(),
      socials: component('shared.social-link', { repeatable: true }),
      privacyLink: component('shared.link'),
    },
  },
  'shared.privacy-hero': {
    category: 'shared',
    displayName: 'privacy hero',
    icon: 'layout',
    description: '',
    attributes: {
      kicker: string(),
      headline: string(true),
      text: text(),
    },
  },
}

export const DESIRED_CONTENT_TYPES: Record<string, DesiredContentType> = {
  'api::site-setting.site-setting': {
    displayName: 'Site Setting',
    singularName: 'site-setting',
    pluralName: 'site-settings',
    draftAndPublish: false,
    description: 'Site metadata, navigation, language label and footer.',
    kind: 'singleType',
    pluginOptions: i18nLocalized,
    attributes: {
      title: string(true),
      slogan: string(),
      description: text(),
      keywords: string(),
      author: string(),
      metaImage: media(),
      metaImageWidth: integer(),
      metaImageHeight: integer(),
      navigation: component('shared.nav-link', { repeatable: true }),
      languageLabel: string(),
      footer: component('shared.site-footer', { required: true }),
      socialLinks: component('shared.social-link', { repeatable: true }),
    },
  },
  'api::home.home': {
    displayName: 'Home',
    singularName: 'home',
    pluralName: 'homes',
    draftAndPublish: false,
    description: 'Home page content.',
    kind: 'singleType',
    pluginOptions: i18nLocalized,
    attributes: {
      metaTitle: string(true),
      metaDescription: text(),
      hero: component('shared.home-hero', { required: true }),
      mission: component('shared.home-mission', { required: true }),
      product: component('shared.home-product', { required: true }),
      journal: component('shared.home-journal', { required: true }),
    },
  },
  'api::about.about': {
    displayName: 'About',
    singularName: 'about',
    pluralName: 'abouts',
    draftAndPublish: false,
    description: 'About page content.',
    kind: 'singleType',
    pluginOptions: i18nLocalized,
    attributes: {
      metaTitle: string(true),
      metaDescription: text(),
      hero: component('shared.about-hero', { required: true }),
      approach: component('shared.about-approach', { required: true }),
      work: component('shared.about-work', { required: true }),
    },
  },
  'api::products-page.products-page': {
    displayName: 'Products Page',
    singularName: 'products-page',
    pluralName: 'products-pages',
    draftAndPublish: false,
    description: 'Products page content.',
    kind: 'singleType',
    pluginOptions: i18nLocalized,
    attributes: {
      metaTitle: string(true),
      metaDescription: text(),
      heading: string(),
      backLink: component('shared.link'),
      externalLinkHint: string(),
      products: component('shared.product-showcase', { repeatable: true }),
    },
  },
  'api::blog-page.blog-page': {
    displayName: 'Blog Page',
    singularName: 'blog-page',
    pluralName: 'blog-pages',
    draftAndPublish: false,
    description: 'Blog archive page content.',
    kind: 'singleType',
    pluginOptions: i18nLocalized,
    attributes: {
      metaTitle: string(true),
      metaDescription: text(),
      masthead: component('shared.blog-masthead', { required: true }),
      featured: component('shared.blog-featured', { required: true }),
      archive: component('shared.blog-archive', { required: true }),
      categoryLabels: component('shared.key-label', { repeatable: true }),
    },
  },
  'api::blog-post-page.blog-post-page': {
    displayName: 'Blog Post Page',
    singularName: 'blog-post-page',
    pluralName: 'blog-post-pages',
    draftAndPublish: false,
    description: 'Blog article page chrome.',
    kind: 'singleType',
    pluginOptions: i18nLocalized,
    attributes: {
      breadcrumb: string(),
      publishedLabel: string(),
      authorLabel: string(),
      shareLabel: string(),
      shareChannels: component('shared.share-channel', { repeatable: true }),
      relatedHeading: string(),
      viewAllLabel: string(),
      illustrationAlt: string(),
    },
  },
  'api::privacy.privacy': {
    displayName: 'Privacy',
    singularName: 'privacy',
    pluralName: 'privacies',
    draftAndPublish: false,
    description: 'Privacy policy page content.',
    kind: 'singleType',
    pluginOptions: i18nLocalized,
    attributes: {
      metaTitle: string(true),
      metaDescription: text(),
      hero: component('shared.privacy-hero', { required: true }),
      markdown: text(true),
    },
  },
  'api::article.article': {
    displayName: 'Article',
    singularName: 'article',
    pluralName: 'articles',
    draftAndPublish: true,
    description: 'Blog articles.',
    kind: 'collectionType',
    pluginOptions: i18nLocalized,
    attributes: {
      title: string(true),
      slug: uid('title', true),
      excerpt: text(true),
      date: date(true),
      featured: boolean(false),
      cover: media(),
      content: text(true),
      tags: component('shared.article-tag', { repeatable: true }),
      authors: component('shared.article-author', { repeatable: true }),
    },
  },
}

for (const contentType of Object.values(DESIRED_CONTENT_TYPES)) {
  contentType.attributes = localizeAttributes(contentType.attributes)
}

export const STARTER_CONTENT_TYPES_TO_DELETE = [
  'api::author.author',
  'api::category.category',
  'api::global.global',
]

export const STARTER_COMPONENTS_TO_DELETE = [
  'shared.media',
  'shared.quote',
  'shared.rich-text',
  'shared.seo',
  'shared.slider',
]

export const SyncSummary = {
  empty: (): SyncSummaryShape => ({
    componentsCreated: [],
    componentsUpdated: [],
    componentsSkipped: [],
    contentTypesCreated: [],
    contentTypesUpdated: [],
    contentTypesSkipped: [],
    starterTypesDeleted: [],
    starterTypesMissing: [],
    starterComponentsDeleted: [],
    starterComponentsMissing: [],
  }),
}

export interface SyncSummaryShape {
  componentsCreated: string[]
  componentsUpdated: string[]
  componentsSkipped: string[]
  contentTypesCreated: string[]
  contentTypesUpdated: string[]
  contentTypesSkipped: string[]
  starterTypesDeleted: string[]
  starterTypesMissing: string[]
  starterComponentsDeleted: string[]
  starterComponentsMissing: string[]
}

export interface SyncOptions {
  baseUrl?: string
  token?: string
  fetchImpl?: FetchImpl
  dryRun?: boolean
  log?: (line: string) => void
}

function attributesMatch(
  desiredAttributes: Record<string, StrapiAttribute>,
  existingAttributes: Record<string, StrapiAttribute> = {},
): boolean {
  const desiredKeys = Object.keys(desiredAttributes)
  const existingKeys = Object.keys(existingAttributes)
  if (desiredKeys.length !== existingKeys.length) return false
  return desiredKeys.every(
    (key) =>
      Object.hasOwn(existingAttributes, key) &&
      isSubsetEqual(desiredAttributes[key], existingAttributes[key]),
  )
}

function buildComponentPayload(
  existing: ExistingComponent | undefined,
  desired: DesiredComponent,
): JsonObject {
  return {
    component: {
      displayName: desired.displayName,
      category: existing?.category ?? desired.category,
      icon: desired.icon,
      description: desired.description,
      attributes: desired.attributes,
    },
  }
}

function componentNeedsUpdate(
  uid: string,
  desired: DesiredComponent,
  existing: ExistingComponent,
): boolean {
  const expectedApiId = uid.slice(uid.indexOf('.') + 1)
  if (
    (existing.category ?? desired.category) !== desired.category ||
    (existing.apiId && existing.apiId !== expectedApiId)
  ) {
    throw new Error(
      `Component ${existing.uid} has unexpected category/apiId (${existing.category}/${existing.apiId})`,
    )
  }
  return (
    existing.schema?.displayName !== desired.displayName ||
    existing.schema?.icon !== desired.icon ||
    (existing.schema?.description ?? '') !== desired.description ||
    !attributesMatch(desired.attributes, existing.schema?.attributes)
  )
}

function buildContentTypePayload(desired: DesiredContentType): JsonObject {
  return {
    contentType: {
      displayName: desired.displayName,
      singularName: desired.singularName,
      pluralName: desired.pluralName,
      draftAndPublish: desired.draftAndPublish,
      description: desired.description,
      kind: desired.kind,
      pluginOptions: desired.pluginOptions,
      attributes: desired.attributes,
    },
  }
}

function contentTypeNeedsUpdate(
  desired: DesiredContentType,
  existing: ExistingContentType,
): boolean {
  const schema = existing.schema
  if (!schema) return true
  return (
    schema.displayName !== desired.displayName ||
    schema.singularName !== desired.singularName ||
    schema.pluralName !== desired.pluralName ||
    schema.draftAndPublish !== desired.draftAndPublish ||
    (schema.description ?? '') !== desired.description ||
    schema.kind !== desired.kind ||
    !isSubsetEqual(desired.pluginOptions, schema.pluginOptions ?? {}) ||
    !attributesMatch(desired.attributes, schema.attributes)
  )
}

export async function syncContentTypes({
  baseUrl: rawBaseUrl,
  token,
  fetchImpl = fetch as unknown as FetchImpl,
  dryRun = false,
  log = () => {},
}: SyncOptions = {}): Promise<SyncSummaryShape> {
  const baseUrl = resolveStrapiUrl(rawBaseUrl)
  const resolvedToken = await resolveStrapiAdminToken(token)
  const adminFetch = createStrapiAdminFetch(fetchImpl, resolvedToken)
  const summary = SyncSummary.empty()

  const mutate = async (path: string, options: RequestOptions): Promise<JsonObject> => {
    const result = await requestJson<JsonObject>(adminFetch, baseUrl, path, options)
    if (!dryRun) {
      await waitForStrapiReady(adminFetch, baseUrl, { intervalMs: 500 })
    }
    return result
  }

  const componentsBody = await requestJson<{ data?: ExistingComponent[] }>(
    adminFetch,
    baseUrl,
    '/content-type-builder/components?page=1&pageSize=500',
  )
  const existingComponents = new Map((componentsBody.data ?? []).map((item) => [item.uid, item]))

  for (const [componentUid, desired] of Object.entries(DESIRED_COMPONENTS)) {
    const existing = existingComponents.get(componentUid)
    if (!existing) {
      if (dryRun) {
        summary.componentsCreated.push(componentUid)
      } else {
        const created = await mutate('/content-type-builder/components', {
          method: 'POST',
          body: JSON.stringify(buildComponentPayload(undefined, desired)),
        })
        const data = created.data as { uid?: string } | undefined
        if (data?.uid && data.uid !== componentUid) {
          throw new Error(
            `Created component UID mismatch: expected ${componentUid}, got ${data.uid}`,
          )
        }
        summary.componentsCreated.push(componentUid)
        log(`created component ${componentUid}`)
      }
      continue
    }

    if (!componentNeedsUpdate(componentUid, desired, existing)) {
      summary.componentsSkipped.push(componentUid)
      continue
    }

    if (dryRun) {
      summary.componentsUpdated.push(componentUid)
    } else {
      await mutate(`/content-type-builder/components/${componentUid}`, {
        method: 'PUT',
        body: JSON.stringify(buildComponentPayload(existing, desired)),
      })
      summary.componentsUpdated.push(componentUid)
      log(`updated component ${componentUid}`)
    }
  }

  const contentTypesBody = await requestJson<{ data?: ExistingContentType[] }>(
    adminFetch,
    baseUrl,
    '/content-type-builder/content-types',
  )
  const existingContentTypes = new Map(
    (contentTypesBody.data ?? [])
      .filter((item) => item.uid !== undefined)
      .map((item) => [item.uid as string, item]),
  )

  for (const [contentTypeUid, desired] of Object.entries(DESIRED_CONTENT_TYPES)) {
    const existing = existingContentTypes.get(contentTypeUid)
    if (!existing) {
      if (dryRun) {
        summary.contentTypesCreated.push(contentTypeUid)
      } else {
        const created = await mutate('/content-type-builder/content-types', {
          method: 'POST',
          body: JSON.stringify(buildContentTypePayload(desired)),
        })
        const data = created.data as { uid?: string } | undefined
        if (data?.uid && data.uid !== contentTypeUid) {
          throw new Error(
            `Created content type UID mismatch: expected ${contentTypeUid}, got ${data.uid}`,
          )
        }
        summary.contentTypesCreated.push(contentTypeUid)
        log(`created content type ${contentTypeUid}`)
      }
      continue
    }

    if (!contentTypeNeedsUpdate(desired, existing)) {
      summary.contentTypesSkipped.push(contentTypeUid)
      continue
    }

    if (dryRun) {
      summary.contentTypesUpdated.push(contentTypeUid)
    } else {
      await mutate(`/content-type-builder/content-types/${contentTypeUid}`, {
        method: 'PUT',
        body: JSON.stringify(buildContentTypePayload(desired)),
      })
      summary.contentTypesUpdated.push(contentTypeUid)
      log(`updated content type ${contentTypeUid}`)
    }
  }

  for (const starterUid of STARTER_CONTENT_TYPES_TO_DELETE) {
    if (!existingContentTypes.has(starterUid)) {
      summary.starterTypesMissing.push(starterUid)
      continue
    }
    if (dryRun) {
      summary.starterTypesDeleted.push(starterUid)
    } else {
      await mutate(`/content-type-builder/content-types/${starterUid}`, {
        method: 'DELETE',
      })
      summary.starterTypesDeleted.push(starterUid)
      log(`deleted starter content type ${starterUid}`)
    }
  }

  for (const starterComponentUid of STARTER_COMPONENTS_TO_DELETE) {
    if (!existingComponents.has(starterComponentUid)) {
      summary.starterComponentsMissing.push(starterComponentUid)
      continue
    }
    if (dryRun) {
      summary.starterComponentsDeleted.push(starterComponentUid)
    } else {
      await mutate(`/content-type-builder/components/${starterComponentUid}`, {
        method: 'DELETE',
      })
      summary.starterComponentsDeleted.push(starterComponentUid)
      log(`deleted starter component ${starterComponentUid}`)
    }
  }

  return summary
}

export function formatSyncSummary(summary: SyncSummaryShape): string {
  const lines = [
    `components: ${summary.componentsCreated.length} created, ${summary.componentsUpdated.length} updated, ${summary.componentsSkipped.length} unchanged`,
    `content types: ${summary.contentTypesCreated.length} created, ${summary.contentTypesUpdated.length} updated, ${summary.contentTypesSkipped.length} unchanged`,
    `starter types removed: ${summary.starterTypesDeleted.length}${summary.starterTypesMissing.length ? `, already absent: ${summary.starterTypesMissing.length}` : ''}`,
    `starter components removed: ${summary.starterComponentsDeleted.length}${summary.starterComponentsMissing.length ? `, already absent: ${summary.starterComponentsMissing.length}` : ''}`,
  ]
  return lines.join('\n')
}

interface RequestOptions {
  method?: string
  body?: BodyInit | string | null
  headers?: Record<string, string>
}

const invokedScript = process.argv[1]?.split(/[\\/]/).pop()
if (invokedScript === 'strapi-sync-content-types.ts') {
  const dryRun = process.argv.includes('--check')
  syncContentTypes({ dryRun, log: (line) => console.log(line) })
    .then((summary) => {
      console.log(formatSyncSummary(summary))
      if (dryRun) {
        const hasChanges =
          summary.componentsCreated.length +
            summary.componentsUpdated.length +
            summary.contentTypesCreated.length +
            summary.contentTypesUpdated.length +
            summary.starterTypesDeleted.length +
            summary.starterComponentsDeleted.length >
          0
        if (hasChanges) process.exitCode = 1
      }
    })
    .catch((error: unknown) => {
      console.error(error instanceof Error ? error.message : String(error))
      process.exitCode = 1
    })
}
