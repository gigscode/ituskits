import Image from 'next/image'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import type { MerchProduct } from '@/lib/merch'

export function MerchCard({ product }: { product: MerchProduct }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card">
      <div className="relative aspect-square bg-muted">
        <Image
          src={product.image.src}
          alt={product.image.alt}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col gap-4 p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-xl font-semibold text-card-foreground">{product.name}</h2>
          <span className="shrink-0 rounded-md bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
            Coming soon
          </span>
        </div>

        <p className="text-base leading-relaxed text-muted-foreground">{product.description}</p>

        <ul className="flex flex-col gap-1.5 text-sm text-muted-foreground">
          {product.details.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-2">
          <p className="text-base font-semibold text-card-foreground">{product.price ?? 'Price to be announced'}</p>
          <Link href="/community" className={buttonVariants({ variant: 'default' })}>
            Get notified
          </Link>
        </div>
      </div>
    </article>
  )
}
