import type { HomeContent, Localized } from '../types'

export const homeContent: Localized<HomeContent> = {
  en: {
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
        src: '/images/home/mountain-landscape.jpg',
        alt: 'Mountain landscape at dusk under a calm sky',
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
        src: '/images/products/golooka-logo-light.svg',
        alt: 'GoLooka',
        width: 200,
        height: 48.052,
      },
      description:
        'GoLooka connects ambitious job seekers with employers across Africa — search thousands of jobs, apply in minutes, and communicate directly with recruiters.',
      action: { label: 'Meet GoLooka', href: '/products#golooka' },
      image: {
        src: '/images/products/golooka-hero-screenshot.png',
        alt: 'GoLooka job search interface showing job listings from cities across Africa',
        caption: 'JOBS / TALENT / OPPORTUNITY',
        width: 2736,
        height: 1824,
      },
    },
    journal: {
      kicker: '03 / THE JOURNAL',
      heading: 'From the Itraws journal',
      deck: 'Notes on software, data, and building in the open.',
      action: { label: 'View all articles', href: '/blog' },
    },
  },
  fr: {
    metaTitle: 'Itraws - Des outils logiciels et métier pour l’Afrique.',
    metaDescription:
      'Itraws développe et commercialise des logiciels et des outils métier qui aident l’Afrique à réussir.',
    hero: {
      kicker: 'LOGICIELS POUR LES ENTREPRISES AFRICAINES',
      headline: 'Bâtir l’avenir de l’Afrique.',
      description:
        'Itraws développe et commercialise des logiciels et des outils métier qui aident l’Afrique à réussir.',
      primaryAction: { label: 'Découvrir nos réalisations', href: '/about' },
      secondaryAction: { label: 'Lire le blog', href: '/blog' },
      image: {
        src: '/images/home/mountain-landscape.jpg',
        alt: 'Paysage de montagne au crépuscule sous un ciel calme',
        caption: 'LA ROUTE DEVANT NOUS',
      },
    },
    mission: {
      kicker: '01 / NOTRE MISSION',
      headline: 'Une technologie conçue pour les entreprises africaines.',
      description:
        'Nous concevons des outils logiciels et de données pratiques, adaptés aux besoins locaux, en associant une infrastructure fiable à une collaboration ouverte.',
      mapAlt: 'Carte de l’Afrique mettant en évidence les pays du continent',
      mapCaption: 'AFRIQUE / NOTRE FOCUS',
      principles: [
        { index: '01', title: 'Fondations fiables' },
        { index: '02', title: 'Contexte local' },
        { index: '03', title: 'Collaboration ouverte' },
      ],
    },
    product: {
      kicker: '02 / PRODUIT PHARE',
      logo: {
        src: '/images/products/golooka-logo-light.svg',
        alt: 'GoLooka',
        width: 200,
        height: 48.052,
      },
      description:
        'GoLooka relie les chercheurs d’emploi ambitieux aux employeurs partout en Afrique — parcourez des milliers d’offres d’emploi, postulez en quelques minutes et échangez directement avec les recruteurs.',
      action: { label: 'Découvrir GoLooka', href: '/products#golooka' },
      image: {
        src: '/images/products/golooka-hero-screenshot.png',
        alt: 'Interface de recherche d’emploi GoLooka affichant des offres dans plusieurs villes d’Afrique',
        caption: 'EMPLOIS / TALENTS / OPPORTUNITÉ',
        width: 2736,
        height: 1824,
      },
    },
    journal: {
      kicker: '03 / LE JOURNAL',
      heading: 'Le journal Itraws',
      deck: 'Notes sur le logiciel, la donnée et la construction en open source.',
      action: { label: 'Voir tous les articles', href: '/blog' },
    },
  },
}
