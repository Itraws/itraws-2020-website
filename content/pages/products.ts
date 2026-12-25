import type { Localized, ProductsContent } from '../types'

export const productsContent: Localized<ProductsContent> = {
  en: {
    metaTitle: 'Victoria Analytica - Itraws',
    metaDescription:
      'An analytics platform that brings data from everyday business tools together and helps teams turn it into clear answers.',
    backLink: { label: '←  BACK TO HOME', href: '/' },
    hero: {
      category: 'PRODUCT / BUSINESS ANALYTICS',
      title: 'Victoria Analytica',
      description:
        'An analytics platform that brings data from everyday business tools together and helps teams turn it into clear answers.',
      action: { label: 'VISIT PROJECT WEBSITE  →', href: '#overview' },
      image: {
        src: '/images/shared/port-infrastructure.jpg',
        alt: 'Port cranes standing over a busy harbour at dusk',
        caption: 'DATA / OPERATIONS / DECISIONS',
      },
    },
    overview: {
      label: 'AT A GLANCE',
      heading: 'How it helps',
      benefits: [
        {
          index: '01',
          title: 'Bring data together',
          description:
            'Work with data from the business tools your team already uses, without piecing it together across tools.',
        },
        {
          index: '02',
          title: 'Answer business questions',
          description:
            'Use that shared view to see what’s happening across the business and make sense of messy data.',
        },
        {
          index: '03',
          title: 'Decide what to do next',
          description:
            'Use the answers to agree on what needs attention and decide where to focus first.',
        },
      ],
    },
    journal: {
      label: 'FROM THE JOURNAL',
      title: 'Introducing Victoria Analytica',
      action: {
        label: 'READ THE INTRODUCTION  →',
        href: '/blog/introducing-victoria-analytica',
      },
    },
  },
  fr: {
    metaTitle: 'Victoria Analytica - Itraws',
    metaDescription:
      'Une plateforme d’analyse qui rassemble les données des outils métier du quotidien et aide les équipes à en tirer des réponses claires.',
    backLink: { label: '←  RETOUR À L’ACCUEIL', href: '/' },
    hero: {
      category: 'PRODUIT / ANALYSE MÉTIER',
      title: 'Victoria Analytica',
      description:
        'Une plateforme d’analyse qui rassemble les données des outils métier du quotidien et aide les équipes à en tirer des réponses claires.',
      action: { label: 'VISITER LE SITE DU PROJET  →', href: '#overview' },
      image: {
        src: '/images/shared/port-infrastructure.jpg',
        alt: 'Grues portuaires au-dessus d’un port animé au crépuscule',
        caption: 'DONNÉES / OPÉRATIONS / DÉCISIONS',
      },
    },
    overview: {
      label: 'EN BREF',
      heading: 'Ce qu’elle apporte',
      benefits: [
        {
          index: '01',
          title: 'Rassembler les données',
          description:
            'Travaillez avec les données des outils métier que votre équipe utilise déjà, sans avoir à les recoller entre les outils.',
        },
        {
          index: '02',
          title: 'Répondre aux questions métier',
          description:
            'Utilisez cette vue partagée pour comprendre ce qui se passe dans l’entreprise et donner du sens à des données désordonnées.',
        },
        {
          index: '03',
          title: 'Décider de la suite',
          description:
            'Appuyez-vous sur les réponses pour vous accorder sur les priorités et décider où concentrer vos efforts.',
        },
      ],
    },
    journal: {
      label: 'DU JOURNAL',
      title: 'Introducing Victoria Analytica',
      action: {
        label: 'LIRE L’INTRODUCTION  →',
        href: '/blog/introducing-victoria-analytica',
      },
    },
  },
}
