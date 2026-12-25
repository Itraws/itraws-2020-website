import type { BlogPageContent, BlogPostPageContent, Localized } from '../types'

export const blogPageContent: Localized<BlogPageContent> = {
  en: {
    metaTitle: 'Blog - Itraws',
    metaDescription: 'Ideas on building technology for Africa, from the people building it.',
    masthead: {
      label: 'THE ITRAWS JOURNAL',
      title: 'Blog',
      introduction: 'Ideas on building technology for Africa, from the people building it.',
    },
    featured: {
      label: 'FEATURED',
      actionLabel: 'Read the story →',
    },
    archive: {
      heading: 'All posts',
      postsCountLabel: 'POSTS',
      categoriesLabel: 'Post categories',
      searchLabel: 'Search posts',
      searchPlaceholder: 'Search posts',
      empty: 'No articles match your search.',
      readPostLabel: 'Read article',
    },
    categoryLabels: {
      All: 'All',
      'Blog post': 'Blog post',
      News: 'News',
      Publication: 'Publication',
      'Open source': 'Open source',
      Podcast: 'Podcast',
      Product: 'Product',
      Engineering: 'Engineering',
      Culture: 'Culture',
    },
  },
  fr: {
    metaTitle: 'Blog - Itraws',
    metaDescription:
      'Idées sur la construction technologique pour l’Afrique, par celles et ceux qui la construisent.',
    masthead: {
      label: 'LE JOURNAL ITRAWS',
      title: 'Blog',
      introduction:
        'Idées sur la construction technologique pour l’Afrique, par celles et ceux qui la construisent.',
    },
    featured: {
      label: 'À LA UNE',
      actionLabel: 'Lire l’article →',
    },
    archive: {
      heading: 'Tous les articles',
      postsCountLabel: 'ARTICLES',
      categoriesLabel: 'Catégories d’articles',
      searchLabel: 'Rechercher des articles',
      searchPlaceholder: 'Rechercher des articles',
      empty: 'Aucun article ne correspond à votre recherche.',
      readPostLabel: 'Lire l’article',
    },
    categoryLabels: {
      All: 'Tous',
      'Blog post': 'Article',
      News: 'Actualités',
      Publication: 'Publication',
      'Open source': 'Open source',
      Podcast: 'Podcast',
      Product: 'Produit',
      Engineering: 'Ingénierie',
      Culture: 'Culture',
    },
  },
}

export const blogPostPageContent: Localized<BlogPostPageContent> = {
  en: {
    breadcrumb: '← ALL POSTS',
    publishedLabel: 'PUBLISHED',
    authorLabel: 'AUTHOR',
    shareLabel: 'SHARE',
    shareChannels: ['Facebook', 'Twitter', 'LinkedIn'],
    relatedHeading: 'Read more on our blog',
    viewAllLabel: 'VIEW ALL POSTS ↗',
    readPostLabel: 'Read article',
    illustrationAlt: 'Editorial illustration of layered mesas beneath a rising sun',
  },
  fr: {
    breadcrumb: '← TOUS LES ARTICLES',
    publishedLabel: 'PUBLIÉ',
    authorLabel: 'AUTEUR',
    shareLabel: 'PARTAGER',
    shareChannels: ['Facebook', 'Twitter', 'LinkedIn'],
    relatedHeading: 'Lire plus sur notre blog',
    viewAllLabel: 'TOUS LES ARTICLES ↗',
    readPostLabel: 'Lire l’article',
    illustrationAlt: 'Illustration éditoriale de mesas superposées sous un soleil levant',
  },
}
