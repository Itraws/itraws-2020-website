import type {
  Localized,
  SiteFooterContent,
  SiteMetaSettings,
  SiteNavigation,
  SocialLink,
} from './types'

export const SITE_URL = 'https://www.itraws.com'

export const siteSettings: Localized<SiteMetaSettings> = {
  en: {
    title: 'Itraws',
    slogan: 'Software and business tools for Africa.',
    description:
      'Itraws develops and markets software and business tools that help Africa succeed.',
    keywords: 'software, data, business tools, Africa',
    author: 'Itraws',
    metaImage: '/images/og-image.png',
    metaImageWidth: 2039,
    metaImageHeight: 1115,
  },
  fr: {
    title: 'Itraws',
    slogan: 'Des outils logiciels et métier pour l’Afrique.',
    description:
      'Itraws développe et commercialise des logiciels et des outils métier qui aident l’Afrique à réussir.',
    keywords: 'logiciels, données, outils métier, Afrique',
    author: 'Itraws',
    metaImage: '/images/og-image.png',
    metaImageWidth: 2039,
    metaImageHeight: 1115,
  },
}

export const navigation: Localized<SiteNavigation> = {
  en: {
    main: [
      { label: 'About', href: '/about' },
      { label: 'Products & Services', href: '/products' },
      { label: 'Journal', href: '/blog' },
    ],
  },
  fr: {
    main: [
      { label: 'À propos', href: '/about' },
      { label: 'Produits et services', href: '/products' },
      { label: 'Journal', href: '/blog' },
    ],
  },
}

export const languageLabel: Localized<string> = {
  en: 'FRANÇAIS',
  fr: 'ENGLISH',
}

export const footerContent: Localized<SiteFooterContent> = {
  en: {
    tagline: 'Software and business tools for Africa.',
    slogan: 'Rise Higher.',
    findLabel: 'FIND ITRAWS',
    socials: [
      { label: 'LinkedIn', href: 'https://linkedin.com/company/itraws', display: true },
      { label: 'GitHub', href: 'https://github.com/itraws', display: true },
    ],
    copyright: '© Itraws. All rights reserved.',
    privacyLink: { label: 'Privacy policy ↗', href: '/privacy' },
  },
  fr: {
    tagline: 'Des outils logiciels et métier pour l’Afrique.',
    slogan: 'Viser plus haut.',
    findLabel: 'TROUVER ITRAWS',
    socials: [
      { label: 'LinkedIn', href: 'https://linkedin.com/company/itraws', display: true },
      { label: 'GitHub', href: 'https://github.com/itraws', display: true },
    ],
    copyright: '© Itraws. Tous droits réservés.',
    privacyLink: { label: 'Politique de confidentialité ↗', href: '/privacy' },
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
