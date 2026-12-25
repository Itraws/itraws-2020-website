import type { Localized, SiteMetaSettings, SiteNavigation, SocialLink } from './types'

export const SITE_URL = 'https://www.itraws.com'

export const siteSettings: Localized<SiteMetaSettings> = {
  en: {
    title: 'Itraws',
    slogan: 'Empowering Africain tech.',
    description:
      'We research and build solutions that solves problems and empowers African businesses.',
    keywords: 'web solutions, data',
    author: 'Itraws',
    metaImage: '/images/og-image.png',
    metaImageWidth: 2039,
    metaImageHeight: 1115,
  },
  fr: {
    title: 'Itraws',
    slogan: 'Renforcer les capacités techniques des Africains.',
    description:
      'Nous recherchons et élaborons des solutions qui résolvent les problèmes et renforcent les entreprises africaines.',
    keywords: 'web solutions, data',
    author: 'Itraws',
    metaImage: '/images/og-image.png',
    metaImageWidth: 2039,
    metaImageHeight: 1115,
  },
}

export const navigation: Localized<SiteNavigation> = {
  en: {
    main: [
      { label: 'home', href: '/' },
      { label: 'about', href: '/about' },
      { label: 'products', href: '/products' },
      { label: 'blog', href: '/blog' },
    ],
    secondary: [{ label: 'Privacy Policy', href: '/privacy' }],
  },
  fr: {
    main: [
      { label: 'Acceuil', href: '/' },
      { label: 'À propos', href: '/about' },
      { label: 'Produits', href: '/products' },
      { label: 'Blog', href: '/blog' },
    ],
    secondary: [{ label: 'Politique de confidentialité', href: '/privacy' }],
  },
}

export const socialLinks: SocialLink[] = [
  {
    name: 'Twitter',
    url: 'https://twitter.com/itraws',
    display: true,
  },
  {
    name: 'Facebook',
    url: 'https://facebook.com/itraws',
    display: false,
  },
  {
    name: 'Linkedin',
    url: 'https://linkedin.com/company/itraws',
    display: true,
  },
  {
    name: 'Youtube',
    url: 'https://www.youtube.com/channel/UCtJSf86amJEgOnVWtfgGuTA',
    display: true,
  },
  {
    name: 'Github',
    url: 'https://github.com/itraws',
    display: true,
  },
]

export const uiSettings: Localized<{
  articlePreviewLink: string
  copyright: string
}> = {
  en: {
    articlePreviewLink: 'Read more on our blog',
    copyright: '© 2020 Itraws, All rights reserved.',
  },
  fr: {
    articlePreviewLink: "Plus d'informations sur notre blog",
    copyright: '© 2020 Itraws, tous droits réservés.',
  },
}

export const blogArticlePreviewDisplay = true
