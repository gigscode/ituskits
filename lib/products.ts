export type ProductKind = 'free-download' | 'ebook' | 'training' | 'merch'

export type Product = {
  slug: string
  name: string
  kind: ProductKind
  description: string
  details: string[]
  price: string | null
  image: { src: string; alt: string } | null
}

export const productKinds: ProductKind[] = ['free-download', 'ebook', 'training', 'merch']

export const productKindLabels: Record<ProductKind, string> = {
  'free-download': 'Free downloads',
  ebook: 'Ebooks',
  training: 'Training',
  merch: 'Merchandise',
}

export const productKindDescriptions: Record<ProductKind, string> = {
  'free-download': 'Animation PDFs you can download for free.',
  ebook: 'Paid ebooks on writing, animating and sharing African stories.',
  training: 'Paid training on animation video creation and making content that reaches new audiences.',
  merch: 'Clothing and accessories for fans of the characters and stories.',
}

export const products: Product[] = [
  {
    slug: 'free-animation-pdf-guide',
    name: 'Free animation PDF guide',
    kind: 'free-download',
    description: 'A free starter PDF on the basics of animation for storytellers.',
    details: ['Free to download', 'PDF format'],
    price: null,
    image: null,
  },
  {
    slug: 'animation-storytelling-ebook',
    name: 'Animation storytelling ebook',
    kind: 'ebook',
    description: 'A paid ebook on building characters and stories for animated skits.',
    details: ['Digital ebook', 'Price announced at launch'],
    price: null,
    image: null,
  },
  {
    slug: 'animation-video-training',
    name: 'Animation video training',
    kind: 'training',
    description: 'Paid training on animation video creation and sharing your work so it reaches more people.',
    details: ['Online training', 'Price announced at launch'],
    price: null,
    image: null,
  },
  {
    slug: 'navy-polo-shirt',
    name: 'Navy Polo Shirt',
    kind: 'merch',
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
