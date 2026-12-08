import type { Metadata } from 'next'
import { MerchCard } from '@/components/merch-card'
import { merchProducts } from '@/lib/merch'

export const metadata: Metadata = {
  title: 'Shop',
  description: 'ITU SKITS merchandise, starting with a navy blue polo shirt with the ITU SKITS logo.',
  alternates: { canonical: '/shop' },
}

export default function ShopPage() {
  return (
    <main id="main" className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-12 sm:px-6 sm:py-16">
      <header className="flex max-w-2xl flex-col gap-4">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">Shop</p>
        <h1 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Wear the stories.</h1>
        <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
          ITU SKITS merchandise for fans of the characters, the stories and the community.
        </p>
      </header>

      <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {merchProducts.map((product) => (
          <li key={product.slug}>
            <MerchCard product={product} />
          </li>
        ))}
      </ul>
    </main>
  )
}
