import Image from 'next/image'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { productKindLabels, type Product } from '@/lib/products'

export function ProductCard({ product }: { product: Product }) {
  const priceLabel =
    product.kind === 'free-download' ? 'Free' : (product.price ?? 'Price to be announced')

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {product.image ? (
          <Image
            src={product.image.src}
            alt={product.image.alt}
            fill
            sizes="(min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-6">
            <span className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              {productKindLabels[product.kind]}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-4 p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-display text-2xl font-bold text-card-foreground">{product.name}</h3>
          <span className="shrink-0 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            Coming soon
          </span>
        </div>

        <p className="text-lg leading-relaxed text-foreground/85">{product.description}</p>

        <ul className="flex flex-col gap-1.5 text-base text-muted-foreground">
          {product.details.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-2">
          <p className="text-base font-semibold text-card-foreground">{priceLabel}</p>
          <Link href="/community" className={buttonVariants({ variant: 'default' })}>
            Get notified
          </Link>
        </div>
      </div>
    </article>
  )
}

