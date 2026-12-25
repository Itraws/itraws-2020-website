import type { HomeContent, Localized } from '../types'

export const homeContent: Localized<HomeContent> = {
  en: {
    metaTitle: 'Itraws - Empowering Africain tech.',
    metaDescription:
      'We research and build solutions that solves problems and empowers African businesses.',
    hero: {
      headline: "Building Africa's future.",
      text: 'Itraws develops and markets software and business tools that help Africa succeed.',
      button: { label: 'know more', href: '/about' },
    },
    cardOne: {
      headline: 'We stand tall',
      text: 'Empowering Africain tech',
      links: [
        { label: 'Who we are', href: '/about' },
        { label: 'What we build', href: '/products' },
      ],
    },
    cardTwo: {
      headline: 'We lead',
      text: 'Stay up to date with our progress.',
      subscribeLabel: 'subscribe',
    },
  },
  fr: {
    metaTitle: 'Itraws - Renforcer les capacités techniques des Africains.',
    metaDescription:
      'Nous recherchons et élaborons des solutions qui résolvent les problèmes et renforcent les entreprises africaines.',
    hero: {
      headline: "Bâtir l'avenir de l'Afrique.",
      text: 'Chaque sommet de montagne est à portée de main si vous continuez à grimper.',
      button: { label: 'en savoir plus', href: '/about' },
    },
    cardOne: {
      headline: 'Nous avons la tête haute',
      text: 'Renforcer les capacités technologiques africaines',
      links: [
        { label: 'Qui sommes-nous', href: '/about' },
        { label: 'Ce que nous construisons', href: '/products' },
      ],
    },
    cardTwo: {
      headline: 'Nous dirigeons',
      text: 'Restez au courant de nos progrès',
      subscribeLabel: "S'abonner",
    },
  },
}
