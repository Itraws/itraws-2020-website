import type { Localized, ProductsContent } from '../types'

const products = [
  {
    name: 'Victoria Analytica',
    imageUrl:
      'https://itrawsorigin.s3.ca-central-1.amazonaws.com/itraws2020assets/UI/Branding/product-logo.png',
  },
  {
    name: 'GoLooka',
    imageUrl: 'https://www.golooka.com/static/media/Logo@2x.7432851e.png',
  },
]

export const productsContent: Localized<ProductsContent> = {
  en: {
    metaTitle: 'Our Products - Itraws',
    metaDescription: 'Discover our suite of products and services.',
    hero: {
      headline: 'Our Products',
      text: 'Discover our suite of products and services.',
    },
    products,
  },
  fr: {
    metaTitle: 'Nos produits - Itraws',
    metaDescription: 'Découvrez notre gamme de produits et services.',
    hero: {
      headline: 'nos produits',
      text: 'Découvrez notre gamme de produits et services.',
    },
    products,
  },
}
