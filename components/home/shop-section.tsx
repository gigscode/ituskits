import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { ProductCard } from '@/components/product-card'
import { SectionHeading } from '@/components/section-heading'
import { buttonVariants } from '@/components/ui/button'
import { products } from '@/lib/products'
import { cn } from '@/lib/utils'

export function ShopSection() {
  return (
    <section aria-labelledby="home-shop-heading" className="border-y border-border bg-card/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-14 sm:px-6 md:py-20">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            id="home-shop-heading"
            eyebrow="Shop & training"
            title="Learn the craft, carry the stories"
            description="Start with our free animation guide, dive deeper with ebooks and video training, or represent the universe in official ITU SKITS merch."
          />
          <Link
            href="/shop"
            className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'h-12 shrink-0 gap-2 px-6 text-base')}
          >
            Visit the shop
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>

        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <li key={product.slug}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
