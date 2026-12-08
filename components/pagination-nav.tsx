import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type PaginationNavProps = {
  basePath: string
  currentPage: number
  totalPages: number
  query: Record<string, string>
}

export function PaginationNav({ basePath, currentPage, totalPages, query }: PaginationNavProps) {
  if (totalPages <= 1) return null

  function hrefForPage(page: number): string {
    const params = new URLSearchParams(query)
    if (page > 1) params.set('page', String(page))
    const search = params.toString()
    return search ? `${basePath}?${search}` : basePath
  }

  const previousClassName = buttonVariants({ variant: 'outline', size: 'lg' })
  const nextClassName = buttonVariants({ variant: 'outline', size: 'lg' })

  return (
    <nav aria-label="Episode pages" className="flex items-center justify-between gap-4">
      {currentPage > 1 ? (
        <Link href={hrefForPage(currentPage - 1)} className={previousClassName}>
          Previous page
        </Link>
      ) : (
        <span aria-disabled="true" className={cn(previousClassName, 'pointer-events-none opacity-50')}>
          Previous page
        </span>
      )}
      <p className="text-sm text-muted-foreground" aria-live="polite">
        Page {currentPage} of {totalPages}
      </p>
      {currentPage < totalPages ? (
        <Link href={hrefForPage(currentPage + 1)} className={nextClassName}>
          Next page
        </Link>
      ) : (
        <span aria-disabled="true" className={cn(nextClassName, 'pointer-events-none opacity-50')}>
          Next page
        </span>
      )}
    </nav>
  )
}
