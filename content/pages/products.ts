import type { Localized, ProductsContent } from '../types'

export const productsContent: Localized<ProductsContent> = {
  en: {
    metaTitle: 'Products - Itraws',
    metaDescription:
      'Explore the Itraws products: GoLooka, a hiring platform connecting ambitious job seekers with employers across Africa, and Victoria Analytica, an analytics platform that turns everyday business data into clear answers.',
    heading: 'Products',
    backLink: { label: '←  BACK TO HOME', href: '/' },
    externalLinkHint: ' (opens in a new tab)',
    products: [
      {
        anchor: 'overview',
        hero: {
          category: 'PRODUCT / BUSINESS ANALYTICS',
          description:
            'An analytics platform that brings data from everyday business tools together and helps teams turn it into clear answers.',
          action: { label: 'EXPLORE THE PROJECT →', href: '#overview' },
          logo: {
            src: '/images/products/victoria-analytica-logo.png',
            alt: 'Victoria Analytica',
            width: 820,
            height: 400,
          },
          image: {
            src: '/images/shared/port-infrastructure.jpg',
            alt: 'Port cranes standing over a busy harbour at dusk',
            caption: 'DATA / OPERATIONS / DECISIONS',
            width: 1920,
            height: 1280,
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
      {
        anchor: 'golooka',
        hero: {
          category: 'PRODUCT / HIRING ACROSS AFRICA',
          description:
            'Built for Africa. Connected to opportunity. GoLooka connects ambitious job seekers with employers across Africa — search thousands of jobs, apply in minutes, and communicate directly with recruiters.',
          action: { label: 'VISIT GOLOOKA →', href: 'https://www.golooka.com/' },
          logo: {
            src: '/images/products/golooka-logo.svg',
            alt: 'GoLooka',
            width: 200,
            height: 48.052,
          },
          imagePosition: 'top',
          image: {
            src: '/images/products/golooka-hero-screenshot.png',
            alt: 'GoLooka job search interface showing job listings from cities across Africa',
            caption: 'JOBS / TALENT / OPPORTUNITY',
            width: 2736,
            height: 1824,
          },
        },
        overview: {
          label: 'AT A GLANCE',
          heading: 'How it helps',
          benefits: [
            {
              index: '01',
              title: 'For job seekers',
              description:
                'Search thousands of jobs across Africa, apply in minutes, and communicate directly with recruiters.',
            },
            {
              index: '02',
              title: 'For employers',
              description:
                'Reach ambitious African talent directly and move from open role to accepted offer.',
            },
            {
              index: '03',
              title: 'Across Africa',
              description:
                'Available in English, French and Swahili, connecting opportunities across the continent.',
            },
          ],
        },
        journal: {
          label: 'FROM THE ARCHIVE',
          title: 'GoLooka: discovery for local commerce',
          action: {
            label: 'READ THE ORIGINAL STORY  →',
            href: '/blog/golooka-discovery-for-local-commerce',
          },
        },
      },
    ],
  },
  fr: {
    metaTitle: 'Produits - Itraws',
    metaDescription:
      'Découvrez les produits Itraws : GoLooka, une plateforme de recrutement qui relie les chercheurs d’emploi ambitieux aux employeurs en Afrique, et Victoria Analytica, une plateforme d’analyse qui transforme les données métier du quotidien en réponses claires.',
    heading: 'Produits',
    backLink: { label: '←  RETOUR À L’ACCUEIL', href: '/' },
    externalLinkHint: ' (s’ouvre dans un nouvel onglet)',
    products: [
      {
        anchor: 'overview',
        hero: {
          category: 'PRODUIT / ANALYSE MÉTIER',
          description:
            'Une plateforme d’analyse qui rassemble les données des outils métier du quotidien et aide les équipes à en tirer des réponses claires.',
          action: { label: 'EXPLORER LE PROJET →', href: '#overview' },
          logo: {
            src: '/images/products/victoria-analytica-logo.png',
            alt: 'Victoria Analytica',
            width: 820,
            height: 400,
          },
          image: {
            src: '/images/shared/port-infrastructure.jpg',
            alt: 'Grues portuaires au-dessus d’un port animé au crépuscule',
            caption: 'DONNÉES / OPÉRATIONS / DÉCISIONS',
            width: 1920,
            height: 1280,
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
          title: 'Présentation de Victoria Analytica',
          action: {
            label: 'LIRE L’INTRODUCTION  →',
            href: '/blog/introducing-victoria-analytica',
          },
        },
      },
      {
        anchor: 'golooka',
        hero: {
          category: 'PRODUIT / RECRUTEMENT EN AFRIQUE',
          description:
            'Pensé pour l’Afrique. Ouvert aux opportunités. GoLooka relie les chercheurs d’emploi ambitieux aux employeurs partout en Afrique — parcourez des milliers d’offres d’emploi, postulez en quelques minutes et échangez directement avec les recruteurs.',
          action: { label: 'VOIR GOLOOKA →', href: 'https://www.golooka.com/' },
          logo: {
            src: '/images/products/golooka-logo.svg',
            alt: 'GoLooka',
            width: 200,
            height: 48.052,
          },
          imagePosition: 'top',
          image: {
            src: '/images/products/golooka-hero-screenshot.png',
            alt: 'Interface de recherche d’emploi GoLooka affichant des offres dans plusieurs villes d’Afrique',
            caption: 'EMPLOIS / TALENTS / OPPORTUNITÉ',
            width: 2736,
            height: 1824,
          },
        },
        overview: {
          label: 'EN BREF',
          heading: 'Ce que GoLooka apporte',
          benefits: [
            {
              index: '01',
              title: 'Pour les chercheurs d’emploi',
              description:
                'Trouvez des milliers d’offres d’emploi partout en Afrique, postulez en quelques minutes et échangez directement avec les recruteurs.',
            },
            {
              index: '02',
              title: 'Pour les employeurs',
              description:
                'Touchez directement les talents africains ambitieux, du poste à pourvoir à l’offre acceptée.',
            },
            {
              index: '03',
              title: 'Partout en Afrique',
              description:
                'Disponible en anglais, en français et en swahili pour relier les opportunités sur tout le continent.',
            },
          ],
        },
        journal: {
          label: 'DE NOS ARCHIVES',
          title: 'GoLooka : la découverte pour le commerce local',
          action: {
            label: 'LIRE L’HISTOIRE D’ORIGINE  →',
            href: '/blog/golooka-discovery-for-local-commerce',
          },
        },
      },
    ],
  },
}
