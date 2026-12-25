import type { Locale } from '../../content/types'
import type {
  StrapiAbout,
  StrapiArticle,
  StrapiBlogPage,
  StrapiBlogPostPage,
  StrapiHome,
  StrapiMedia,
  StrapiPrivacy,
  StrapiProductsPage,
  StrapiSiteSetting,
} from '../../lib/strapi/types'

function img(url: string, alt: string, width = 1920, height = 1280): StrapiMedia {
  return { url, alternativeText: alt, width, height }
}

const SITE_SETTING_EN: StrapiSiteSetting = {
  title: 'Itraws',
  slogan: 'Software and business tools for Africa.',
  description: 'Itraws develops and markets software and business tools that help Africa succeed.',
  keywords: 'software, data, business tools, Africa',
  author: 'Itraws',
  metaImage: img('/uploads/og-image.png', 'Itraws', 2039, 1115),
  metaImageWidth: 2039,
  metaImageHeight: 1115,
  navigation: [
    { label: 'About', href: '/about' },
    { label: 'Products & Services', href: '/products' },
    { label: 'Journal', href: '/blog' },
  ],
  languageLabel: 'FRANÇAIS',
  footer: {
    tagline: 'Software and business tools for Africa.',
    slogan: 'Rise Higher.',
    findLabel: 'FIND ITRAWS',
    socials: [
      { label: 'LinkedIn', href: 'https://linkedin.com/company/itraws' },
      { label: 'GitHub', href: 'https://github.com/itraws' },
    ],
    copyright: '© Itraws. All rights reserved.',
    privacyLink: { label: 'Privacy policy ↗', href: '/privacy' },
  },
  socialLinks: [
    { label: 'Twitter', href: 'https://twitter.com/itraws', display: true },
    { label: 'Facebook', href: 'https://facebook.com/itraws', display: false },
    { label: 'Linkedin', href: 'https://linkedin.com/company/itraws', display: true },
    {
      label: 'Youtube',
      href: 'https://www.youtube.com/channel/UCtJSf86amJEgOnVWtfgGuTA',
      display: true,
    },
    { label: 'Github', href: 'https://github.com/itraws', display: true },
  ],
}

const SITE_SETTING_FR: StrapiSiteSetting = {
  ...SITE_SETTING_EN,
  slogan: 'Des outils logiciels et métier pour l’Afrique.',
  description:
    'Itraws développe et commercialise des logiciels et des outils métier qui aident l’Afrique à réussir.',
  keywords: 'logiciels, données, outils métier, Afrique',
  navigation: [
    { label: 'À propos', href: '/about' },
    { label: 'Produits et services', href: '/products' },
    { label: 'Journal', href: '/blog' },
  ],
  languageLabel: 'ENGLISH',
  footer: {
    tagline: 'Des outils logiciels et métier pour l’Afrique.',
    slogan: 'Viser plus haut.',
    findLabel: 'TROUVER ITRAWS',
    socials: SITE_SETTING_EN.footer?.socials,
    copyright: '© Itraws. Tous droits réservés.',
    privacyLink: { label: 'Politique de confidentialité ↗', href: '/privacy' },
  },
}

const HOME_EN: StrapiHome = {
  metaTitle: 'Itraws - Software and business tools for Africa.',
  metaDescription:
    'Itraws develops and markets software and business tools that help Africa succeed.',
  hero: {
    kicker: 'SOFTWARE FOR AFRICAN BUSINESSES',
    headline: 'Building Africa’s future.',
    description:
      'Itraws develops and markets software and business tools that help Africa succeed.',
    primaryAction: { label: 'Explore our work', href: '/about' },
    secondaryAction: { label: 'Read the blog', href: '/blog' },
    image: {
      image: img('/uploads/mountain-landscape.jpg', 'Mountain landscape at dusk under a calm sky'),
      caption: 'THE ROAD AHEAD',
    },
  },
  mission: {
    kicker: '01 / OUR MISSION',
    headline: 'Technology built for African businesses.',
    description:
      'We build practical software and data tools around local needs, pairing reliable infrastructure with open collaboration.',
    mapAlt: 'Map of Africa highlighting the continent’s countries',
    mapCaption: 'AFRICA / OUR FOCUS',
    principles: [
      { index: '01', title: 'Reliable foundations' },
      { index: '02', title: 'Local context' },
      { index: '03', title: 'Open collaboration' },
    ],
  },
  product: {
    kicker: '02 / FEATURED PRODUCT',
    logo: {
      image: img('/uploads/golooka-logo-light.png', 'GoLooka', 800, 192),
      width: 200,
      height: 48,
      alt: 'GoLooka',
    },
    description:
      'GoLooka connects ambitious job seekers with employers across Africa — search thousands of jobs, apply in minutes, and communicate directly with recruiters.',
    action: { label: 'Meet GoLooka', href: '/products#golooka' },
    image: {
      image: img(
        '/uploads/golooka-hero-screenshot.png',
        'GoLooka job search interface',
        2736,
        1824,
      ),
      caption: 'JOBS / TALENT / OPPORTUNITY',
    },
  },
  journal: {
    kicker: '03 / THE JOURNAL',
    heading: 'From the Itraws journal',
    deck: 'Notes on software, data, and building in the open.',
    action: { label: 'View all articles', href: '/blog' },
  },
}

const HOME_FR: StrapiHome = {
  ...HOME_EN,
  metaTitle: 'Itraws - Des outils logiciels et métier pour l’Afrique.',
  hero: {
    ...HOME_EN.hero,
    kicker: 'LOGICIELS POUR LES ENTREPRISES AFRICAINES',
    headline: 'Bâtir l’avenir de l’Afrique.',
    primaryAction: { label: 'Découvrir nos réalisations', href: '/about' },
    image: {
      image: img('/uploads/mountain-landscape.jpg', 'Paysage de montagne au crépuscule'),
      caption: 'LA ROUTE DEVANT NOUS',
    },
  },
  product: {
    ...HOME_EN.product,
    kicker: '02 / PRODUIT PHARE',
    action: { label: 'Découvrir GoLooka', href: '/products#golooka' },
  },
}

const ABOUT_EN: StrapiAbout = {
  metaTitle: 'About - Itraws',
  metaDescription:
    'We build practical software and data tools around local needs, pairing reliable infrastructure with open collaboration.',
  hero: {
    kicker: 'ABOUT ITRAWS',
    headline: 'Technology built for African businesses.',
    lead: 'We build practical software and data tools around local needs, pairing reliable infrastructure with open collaboration.',
    body: 'That means focusing on the day-to-day work of running a business, from keeping operations reliable to making sense of data.',
    mapAlt: 'Map of Africa highlighting the continent’s countries',
    mapCaption: 'AFRICA / OUR FOCUS',
  },
  approach: {
    kicker: '01 / OUR APPROACH',
    heading: 'How we build',
    principles: [
      {
        index: '01',
        title: 'Reliable foundations',
        description: 'Build systems that keep working when conditions change.',
      },
      {
        index: '02',
        title: 'Local context',
        description: 'Start from the needs of African businesses.',
      },
      {
        index: '03',
        title: 'Open collaboration',
        description: 'Work in the open with the people who use our tools.',
      },
    ],
  },
  work: {
    kicker: '02 / OUR WORK',
    title: 'Victoria Analytica',
    description:
      'An analytics platform that brings data from everyday business tools together and helps teams turn it into clear answers.',
    action: { label: 'Explore Victoria Analytica', href: '/products' },
    image: {
      image: img('/uploads/port-infrastructure.jpg', 'Port cranes over a harbour at dusk'),
      caption: 'DATA / OPERATIONS / DECISIONS',
    },
  },
}

const ABOUT_FR: StrapiAbout = {
  ...ABOUT_EN,
  metaTitle: 'À propos - Itraws',
  hero: {
    ...ABOUT_EN.hero,
    kicker: 'À PROPOS D’ITRAWS',
    headline: 'Une technologie conçue pour les entreprises africaines.',
  },
  approach: {
    ...ABOUT_EN.approach,
    kicker: '01 / NOTRE APPROCHE',
    heading: 'Notre façon de construire',
  },
  work: {
    ...ABOUT_EN.work,
    action: { label: 'Explorer Victoria Analytica', href: '/products' },
  },
}

const PRODUCTS_EN: StrapiProductsPage = {
  metaTitle: 'Products - Itraws',
  metaDescription: 'Explore the Itraws products: GoLooka and Victoria Analytica.',
  heading: 'Products',
  backLink: { label: '←  BACK TO HOME', href: '/' },
  externalLinkHint: ' (opens in a new tab)',
  products: [
    {
      anchor: 'overview',
      category: 'PRODUCT / BUSINESS ANALYTICS',
      description:
        'An analytics platform that brings data from everyday business tools together and helps teams turn it into clear answers.',
      action: { label: 'EXPLORE THE PROJECT →', href: '#overview' },
      logo: {
        image: img('/uploads/victoria-analytica-logo.png', 'Victoria Analytica', 820, 400),
        width: 820,
        height: 400,
        alt: 'Victoria Analytica',
      },
      imagePosition: 'center',
      image: {
        image: img('/uploads/port-infrastructure.jpg', 'Port cranes over a harbour at dusk'),
        caption: 'DATA / OPERATIONS / DECISIONS',
      },
      overviewLabel: 'AT A GLANCE',
      overviewHeading: 'How it helps',
      benefits: [
        {
          index: '01',
          title: 'Bring data together',
          description: 'Work with data from the tools your team already uses.',
        },
      ],
      journalLabel: 'FROM THE JOURNAL',
      journalTitle: 'Introducing Victoria Analytica',
      journalAction: {
        label: 'READ THE INTRODUCTION  →',
        href: '/blog/introducing-victoria-analytica',
      },
    },
    {
      anchor: 'golooka',
      category: 'PRODUCT / HIRING ACROSS AFRICA',
      description: 'Built for Africa. Connected to opportunity.',
      action: { label: 'VISIT GOLOOKA →', href: 'https://www.golooka.com/' },
      logo: {
        image: img('/uploads/golooka-logo.png', 'GoLooka', 800, 192),
        width: 200,
        height: 48,
        alt: 'GoLooka',
      },
      imagePosition: 'top',
      image: {
        image: img(
          '/uploads/golooka-hero-screenshot.png',
          'GoLooka job search interface',
          2736,
          1824,
        ),
        caption: 'JOBS / TALENT / OPPORTUNITY',
      },
      overviewLabel: 'AT A GLANCE',
      overviewHeading: 'How it helps',
      benefits: [
        {
          index: '01',
          title: 'For job seekers',
          description: 'Search thousands of jobs across Africa.',
        },
      ],
      journalLabel: 'FROM THE ARCHIVE',
      journalTitle: 'GoLooka: discovery for local commerce',
      journalAction: {
        label: 'READ THE ORIGINAL STORY  →',
        href: '/blog/golooka-discovery-for-local-commerce',
      },
    },
  ],
}

const PRODUCTS_FR: StrapiProductsPage = {
  ...PRODUCTS_EN,
  metaTitle: 'Produits - Itraws',
  heading: 'Produits',
  backLink: { label: '←  RETOUR À L’ACCUEIL', href: '/' },
  externalLinkHint: ' (s’ouvre dans un nouvel onglet)',
  products: PRODUCTS_EN.products?.map((product) => ({
    ...product,
    action: { ...product.action, label: 'VOIR GOLOOKA →' },
  })),
}

export const CATEGORY_LABELS_EN: Record<string, string> = {
  All: 'All',
  'Blog post': 'Blog post',
  News: 'News',
  Publication: 'Publication',
  'Open source': 'Open source',
  Podcast: 'Podcast',
  Product: 'Product',
  Engineering: 'Engineering',
  Culture: 'Culture',
}

export const CATEGORY_LABELS_FR: Record<string, string> = {
  All: 'Tous',
  'Blog post': 'Article',
  News: 'Actualités',
  Publication: 'Publication',
  'Open source': 'Open source',
  Podcast: 'Podcast',
  Product: 'Produit',
  Engineering: 'Ingénierie',
  Culture: 'Culture',
}

const BLOG_PAGE_EN: StrapiBlogPage = {
  metaTitle: 'Blog - Itraws',
  metaDescription: 'Ideas on building technology for Africa, from the people building it.',
  masthead: {
    label: 'THE ITRAWS JOURNAL',
    title: 'Blog',
    introduction: 'Ideas on building technology for Africa, from the people building it.',
  },
  featured: { label: 'FEATURED', actionLabel: 'Read the story →' },
  archive: {
    heading: 'All posts',
    postsCountLabel: 'POSTS',
    categoriesLabel: 'Post categories',
    searchLabel: 'Search posts',
    searchPlaceholder: 'Search posts',
    empty: 'No articles match your search.',
    readPostLabel: 'Read article',
  },
  categoryLabels: Object.entries(CATEGORY_LABELS_EN).map(([key, label]) => ({ key, label })),
}

const BLOG_PAGE_FR: StrapiBlogPage = {
  ...BLOG_PAGE_EN,
  metaTitle: 'Blog - Itraws',
  masthead: {
    label: 'LE JOURNAL ITRAWS',
    title: 'Blog',
    introduction:
      'Idées sur la construction technologique pour l’Afrique, par celles et ceux qui la construisent.',
  },
  featured: { label: 'À LA UNE', actionLabel: 'Lire l’article →' },
  archive: {
    heading: 'Tous les articles',
    postsCountLabel: 'ARTICLES',
    categoriesLabel: 'Catégories d’articles',
    searchLabel: 'Rechercher des articles',
    searchPlaceholder: 'Rechercher des articles',
    empty: 'Aucun article ne correspond à votre recherche.',
    readPostLabel: 'Lire l’article',
  },
  categoryLabels: Object.entries(CATEGORY_LABELS_FR).map(([key, label]) => ({ key, label })),
}

const BLOG_POST_PAGE_EN: StrapiBlogPostPage = {
  breadcrumb: '← ALL POSTS',
  publishedLabel: 'PUBLISHED',
  authorLabel: 'AUTHOR',
  shareLabel: 'SHARE',
  shareChannels: [{ label: 'Facebook' }, { label: 'Twitter' }, { label: 'LinkedIn' }],
  relatedHeading: 'Read more on our blog',
  viewAllLabel: 'VIEW ALL POSTS ↗',
  illustrationAlt: 'Editorial illustration of layered mesas beneath a rising sun',
}

const BLOG_POST_PAGE_FR: StrapiBlogPostPage = {
  breadcrumb: '← TOUS LES ARTICLES',
  publishedLabel: 'PUBLIÉ',
  authorLabel: 'AUTEUR',
  shareLabel: 'PARTAGER',
  shareChannels: [{ label: 'Facebook' }, { label: 'Twitter' }, { label: 'LinkedIn' }],
  relatedHeading: 'Lire plus sur notre blog',
  viewAllLabel: 'TOUS LES ARTICLES ↗',
  illustrationAlt: 'Illustration éditoriale de mesas superposées sous un soleil levant',
}

const PRIVACY_EN: StrapiPrivacy = {
  metaTitle: 'Privacy Policy - Itraws',
  metaDescription: 'We value your privacy and trust.',
  hero: {
    kicker: 'LEGAL / PRIVACY',
    headline: 'Privacy Policy',
    text: 'We value your privacy and trust.',
  },
  markdown: '## Overview\n\nWe respect your privacy.',
}

const PRIVACY_FR: StrapiPrivacy = {
  metaTitle: 'Politique de confidentialité - Itraws',
  metaDescription: 'Nous accordons une grande importance à votre vie privée et à votre confiance.',
  hero: {
    kicker: 'LÉGAL / CONFIDENTIALITÉ',
    headline: 'Politique de confidentialité',
    text: 'Nous accordons une grande importance à votre vie privée et à votre confiance.',
  },
  markdown: '## Aperçu\n\nNous respectons votre vie privée.',
}

export const SINGLE_TYPE_FIXTURES: Record<string, Record<Locale, unknown>> = {
  'site-setting': { en: SITE_SETTING_EN, fr: SITE_SETTING_FR },
  home: { en: HOME_EN, fr: HOME_FR },
  about: { en: ABOUT_EN, fr: ABOUT_FR },
  'products-page': { en: PRODUCTS_EN, fr: PRODUCTS_FR },
  'blog-page': { en: BLOG_PAGE_EN, fr: BLOG_PAGE_FR },
  'blog-post-page': { en: BLOG_POST_PAGE_EN, fr: BLOG_POST_PAGE_FR },
  privacy: { en: PRIVACY_EN, fr: PRIVACY_FR },
}

interface PostSeed {
  slug: string
  title: string
  excerpt: string
  date: string
  featured: boolean
  tags: Array<{ name: string; slug: string }>
  authors: Array<{ id: string; name: string }>
  cover?: StrapiMedia
}

const POST_SEEDS: PostSeed[] = [
  {
    slug: 'building-infrastructural-technology-for-africa',
    title: 'Building infrastructural technology for Africa',
    excerpt:
      'Why we believe software, data and resilient infrastructure are the foundation of the next decade of African businesses.',
    date: '2020-06-18',
    featured: true,
    tags: [
      { name: 'Blog post', slug: 'blog-post' },
      { name: 'News', slug: 'news' },
    ],
    authors: [{ id: 'carlo-sambea', name: 'Carlo Moleka Sambea' }],
  },
  {
    slug: 'introducing-victoria-analytica',
    title: 'Introducing Victoria Analytica',
    excerpt:
      'A first look at our analytics platform for teams that need clear answers from messy data.',
    date: '2020-06-10',
    featured: false,
    tags: [
      { name: 'Publication', slug: 'publication' },
      { name: 'Product', slug: 'product' },
    ],
    authors: [{ id: 'carlo-sambea', name: 'Carlo Moleka Sambea' }],
    cover: img('/uploads/port-infrastructure.jpg', 'Port cranes over a harbour at dusk'),
  },
  {
    slug: 'open-source-at-itraws',
    title: 'Open source at Itraws',
    excerpt: 'The tools we use every day are built in the open. Here is how we try to give back.',
    date: '2020-05-28',
    featured: false,
    tags: [
      { name: 'Open source', slug: 'open-source' },
      { name: 'Engineering', slug: 'engineering' },
    ],
    authors: [{ id: 'amina-diallo', name: 'Amina Diallo' }],
  },
  {
    slug: 'podcast-the-climb-to-the-summit',
    title: 'Podcast: The climb to the summit',
    excerpt:
      'A conversation about building a technology company from scratch, the detours along the way and what we learned.',
    date: '2020-05-15',
    featured: false,
    tags: [
      { name: 'Podcast', slug: 'podcast' },
      { name: 'Culture', slug: 'culture' },
    ],
    authors: [{ id: 'carlo-sambea', name: 'Carlo Moleka Sambea' }],
  },
  {
    slug: 'designing-resilient-data-pipelines',
    title: 'Designing resilient data pipelines',
    excerpt:
      'Practical lessons from building pipelines that keep running when inputs are late, malformed or missing.',
    date: '2020-04-30',
    featured: false,
    tags: [
      { name: 'Blog post', slug: 'blog-post' },
      { name: 'Engineering', slug: 'engineering' },
    ],
    authors: [{ id: 'amina-diallo', name: 'Amina Diallo' }],
  },
  {
    slug: 'golooka-discovery-for-local-commerce',
    title: 'GoLooka: discovery for local commerce',
    excerpt: 'Helping people find products and services from businesses around them.',
    date: '2020-04-12',
    featured: false,
    tags: [
      { name: 'News', slug: 'news' },
      { name: 'Product', slug: 'product' },
    ],
    authors: [{ id: 'carlo-sambea', name: 'Carlo Moleka Sambea' }],
  },
  {
    slug: 'why-we-write-in-the-open',
    title: 'Why we write in the open',
    excerpt: 'Writing clarifies thinking. Publishing it keeps us honest.',
    date: '2020-03-20',
    featured: false,
    tags: [
      { name: 'Open source', slug: 'open-source' },
      { name: 'Culture', slug: 'culture' },
    ],
    authors: [{ id: 'amina-diallo', name: 'Amina Diallo' }],
  },
  {
    slug: 'remote-work-from-the-mountain',
    title: 'Remote work from the mountain',
    excerpt: 'A few notes on focus, asynchronous communication and keeping a small team aligned.',
    date: '2020-03-01',
    featured: false,
    tags: [
      { name: 'Blog post', slug: 'blog-post' },
      { name: 'Culture', slug: 'culture' },
    ],
    authors: [{ id: 'carlo-sambea', name: 'Carlo Moleka Sambea' }],
  },
]

function localStorageTag(tag: { name: string; slug: string }, locale: Locale) {
  return {
    name: locale === 'fr' ? (CATEGORY_LABELS_FR[tag.name] ?? tag.name) : tag.name,
    slug: tag.slug,
    canonicalName: tag.name,
  }
}

function buildArticles(locale: Locale): StrapiArticle[] {
  return POST_SEEDS.map((post) => ({
    id: 1,
    documentId: post.slug,
    locale,
    title: locale === 'fr' ? `FR - ${post.title}` : post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    date: post.date,
    featured: post.featured,
    cover: post.cover ?? null,
    content: `Body for ${post.slug} in ${locale}.`,
    tags: post.tags.map((tag) => localStorageTag(tag, locale)),
    authors: post.authors.map((author) => ({ authorId: author.id, name: author.name })),
  }))
}

export const ARTICLE_FIXTURES: Record<Locale, StrapiArticle[]> = {
  en: buildArticles('en'),
  fr: buildArticles('fr'),
}

export interface StrapiFetchCall {
  url: URL
  init?: RequestInit & { next?: { revalidate?: number | false; tags?: string[] } }
}

export interface StrapiFetchHandler {
  calls: StrapiFetchCall[]
  fetchImpl: (input: string | URL | Request, init?: RequestInit) => Promise<Response>
}

export type StrapiFixtureArticle = StrapiArticle & { draft?: boolean }

export function createStrapiFetchHandler(
  articles: Record<Locale, StrapiFixtureArticle[]> = ARTICLE_FIXTURES,
): StrapiFetchHandler {
  const calls: StrapiFetchCall[] = []

  const fetchImpl = async (
    input: string | URL | Request,
    init?: RequestInit,
  ): Promise<Response> => {
    const url = input instanceof Request ? new URL(input.url) : new URL(String(input))
    calls.push({ url, init: init as StrapiFetchCall['init'] })
    const localeParam = url.searchParams.get('locale') ?? 'en'
    if (localeParam !== 'en' && localeParam !== 'fr') {
      return Response.json({ error: 'Invalid locale' }, { status: 400 })
    }
    const locale: Locale = localeParam

    if (url.pathname === '/api/articles') {
      const preview = url.searchParams.get('status') === 'draft'
      const slug = url.searchParams.get('filters[slug][$eq]')
      const documentId = url.searchParams.get('filters[documentId][$eq]')
      const visible = articles[locale].filter((article) => preview || !article.draft)
      const filtered = visible.filter((article) =>
        slug ? article.slug === slug : documentId ? article.documentId === documentId : true,
      )
      const page = Number(url.searchParams.get('pagination[page]') ?? '1')
      const pageSize = Number(url.searchParams.get('pagination[pageSize]') ?? '100')
      const total = filtered.length
      const pageCount = Math.max(1, Math.ceil(total / pageSize))
      const start = (page - 1) * pageSize
      return Response.json({
        data: filtered.slice(start, start + pageSize),
        meta: { pagination: { page, pageSize, pageCount, total } },
      })
    }

    const uid = url.pathname.replace(/^\/api\//, '')
    const fixture = SINGLE_TYPE_FIXTURES[uid]?.[locale]
    if (!fixture) {
      return Response.json({ error: 'Not found' }, { status: 404 })
    }
    return Response.json({ data: fixture, meta: {} })
  }

  return { calls, fetchImpl }
}
