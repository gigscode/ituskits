import Image from 'next/image'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { productKindLabels, type Product, type ProductKind } from '@/lib/products'
import { cn } from '@/lib/utils'

const kindStyleMap: Record<ProductKind, { cardShape: string; badge: string }> = {
  'free-download': {
    cardShape: 'rounded-[28px_14px_30px_16px] hover:-rotate-[0.6deg]',
    badge: 'bg-[#CFEFE0] text-[#173A2B]',
  },
  ebook: {
    cardShape: 'rounded-[16px_30px_18px_28px] hover:rotate-[0.6deg]',
    badge: 'bg-[#FFBA38] text-[#2C1A12]',
  },
  training: {
    cardShape: 'rounded-[30px_18px_28px_14px] hover:-rotate-[0.5deg]',
    badge: 'bg-[#E86A58] text-[#FAF5EE]',
  },
  merch: {
    cardShape: 'rounded-[14px_28px_32px_18px] hover:rotate-[0.5deg]',
    badge: 'bg-[#22384E] text-[#FAF5EE]',
  },
}

export function ProductCard({ product }: { product: Product }) {
  const priceLabel =
    product.kind === 'free-download' ? 'Free' : (product.price ?? 'Price to be announced')
  const kindStyle = kindStyleMap[product.kind]

  return (
    <article
      className={cn(
        'group flex h-full flex-col overflow-hidden border border-border bg-card shadow-sm transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-xl',
        kindStyle.cardShape,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {product.image ? (
          <Image
            src={product.image.src}
            alt={product.image.alt}
            fill
            sizes="(min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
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
        <div className="flex items-start justify-between gap-3">
          <span
            className={cn(
              'inline-flex rounded-full px-3 py-1 text-xs font-bold tracking-[0.12em] uppercase',
              kindStyle.badge,
            )}
          >
            {productKindLabels[product.kind]}
          </span>
          <span className="shrink-0 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            Coming soon
          </span>
        </div>

        <h3 className="font-display text-2xl font-bold text-card-foreground">{product.name}</h3>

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
