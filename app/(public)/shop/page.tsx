import type { Metadata } from 'next'
import { ProductCard } from '@/components/product-card'
import {
  productKindDescriptions,
  productKindLabels,
  productKinds,
  products,
} from '@/lib/products'

export const metadata: Metadata = {
  title: 'Shop',
  description:
    'ITU SKITS shop: free animation PDFs, paid ebooks, animation video training and merchandise.',
  alternates: { canonical: '/shop' },
}

export default function ShopPage() {
  return (
    <main id="main" className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-4 py-12 sm:px-6 sm:py-16">
      <header className="flex max-w-2xl flex-col gap-4">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">Shop</p>
        <h1 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Learn, read and wear the stories.
        </h1>
        <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
          Free animation downloads, ebooks and training from the ITU SKITS team, plus merchandise for fans.
        </p>
      </header>

      {productKinds.map((kind) => {
        const kindProducts = products.filter((product) => product.kind === kind)
        if (kindProducts.length === 0) return null

        return (
          <section key={kind} aria-labelledby={`shop-${kind}`} className="flex flex-col gap-8">
            <div className="flex max-w-2xl flex-col gap-2">
              <h2 id={`shop-${kind}`} className="text-2xl font-bold tracking-tight text-foreground">
                {productKindLabels[kind]}
              </h2>
              <p className="text-pretty text-base leading-relaxed text-muted-foreground">
                {productKindDescriptions[kind]}
              </p>
            </div>

            <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {kindProducts.map((product) => (
                <li key={product.slug}>
                  <ProductCard product={product} />
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </main>
  )
}

