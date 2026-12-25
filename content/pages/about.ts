import type { AboutContent, Localized } from '../types'

export const aboutContent: Localized<AboutContent> = {
  en: {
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
          description: 'We build software that teams can depend on in their day-to-day work.',
        },
        {
          index: '02',
          title: 'Local context',
          description:
            'We start with the tools businesses already use and the problems they need to solve.',
        },
        {
          index: '03',
          title: 'Open collaboration',
          description:
            'We share what we learn and look for ways to contribute to the open-source tools we use.',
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
        src: '/images/shared/port-infrastructure.jpg',
        alt: 'Port cranes standing over a busy harbour at dusk',
        caption: 'DATA / OPERATIONS / DECISIONS',
      },
    },
  },
  fr: {
    metaTitle: 'À propos - Itraws',
    metaDescription:
      'Nous concevons des outils logiciels et de données pratiques, adaptés aux besoins locaux, en associant une infrastructure fiable à une collaboration ouverte.',
    hero: {
      kicker: 'À PROPOS D’ITRAWS',
      headline: 'Une technologie conçue pour les entreprises africaines.',
      lead: 'Nous concevons des outils logiciels et de données pratiques, adaptés aux besoins locaux, en associant une infrastructure fiable à une collaboration ouverte.',
      body: 'Cela consiste à se concentrer sur le travail quotidien de gestion d’une entreprise, de la fiabilité des opérations à l’analyse des données.',
      mapAlt: 'Carte de l’Afrique mettant en évidence les pays du continent',
      mapCaption: 'AFRIQUE / NOTRE FOCUS',
    },
    approach: {
      kicker: '01 / NOTRE APPROCHE',
      heading: 'Notre façon de construire',
      principles: [
        {
          index: '01',
          title: 'Fondations fiables',
          description:
            'Nous construisons des logiciels sur lesquels les équipes peuvent compter au quotidien.',
        },
        {
          index: '02',
          title: 'Contexte local',
          description:
            'Nous partons des outils que les entreprises utilisent déjà et des problèmes qu’elles doivent résoudre.',
        },
        {
          index: '03',
          title: 'Collaboration ouverte',
          description:
            'Nous partageons ce que nous apprenons et cherchons à contribuer aux outils open source que nous utilisons.',
        },
      ],
    },
    work: {
      kicker: '02 / NOTRE TRAVAIL',
      title: 'Victoria Analytica',
      description:
        'Une plateforme d’analyse qui rassemble les données des outils métier du quotidien et aide les équipes à en tirer des réponses claires.',
      action: { label: 'Explorer Victoria Analytica', href: '/products' },
      image: {
        src: '/images/shared/port-infrastructure.jpg',
        alt: 'Grues portuaires au-dessus d’un port animé au crépuscule',
        caption: 'DONNÉES / OPÉRATIONS / DÉCISIONS',
      },
    },
  },
}
