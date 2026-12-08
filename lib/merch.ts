export type MerchProduct = {
  slug: string
  name: string
  description: string
  details: string[]
  price: string | null
  image: { src: string; alt: string }
}

export const merchProducts: MerchProduct[] = [
  {
    slug: 'navy-polo-shirt',
    name: 'Navy Polo Shirt',
    description:
      'A navy blue polo shirt with the ITU SKITS logo embroidered on the chest, for fans who want to wear the stories.',
    details: ['Navy blue', 'ITU SKITS logo embroidered on the chest', 'Sizes and pricing announced at launch'],
    price: null,
    image: {
      src: '/images/merch/navy-polo.png',
      alt: 'Folded navy blue polo shirt with the ITU SKITS logo embroidered on the chest',
    },
  },
]
