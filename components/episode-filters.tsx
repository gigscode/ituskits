import Link from 'next/link'
import { SelectField, TextField } from '@/components/form-fields'
import { buttonVariants } from '@/components/ui/button'

type Option = { value: string; label: string }

type EpisodeFiltersProps = {
  values: { query: string; seriesSlug: string; categorySlug: string; characterSlug: string }
  seriesOptions: Option[]
  categoryOptions: Option[]
  characterOptions: Option[]
}

// A plain GET form: filters work without JavaScript and every filtered view has a shareable URL.
export function EpisodeFilters({
  values,
  seriesOptions,
  categoryOptions,
  characterOptions,
}: EpisodeFiltersProps) {
  const hasFilters = Boolean(values.query || values.seriesSlug || values.categorySlug || values.characterSlug)

  return (
    <form
      action="/episodes"
      method="get"
      role="search"
      aria-label="Filter episodes"
      className="grid gap-4 rounded-lg border border-border bg-card p-5 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr] lg:items-end"
    >
      <TextField
        id="episode-search"
        name="q"
        type="search"
        label="Search by title"
        defaultValue={values.query}
        placeholder="For example, Father"
        autoComplete="off"
      />
      <SelectField
        id="episode-series"
        name="series"
        label="Series"
        options={seriesOptions}
        placeholder="All series"
        defaultValue={values.seriesSlug}
      />
      <SelectField
        id="episode-category"
        name="category"
        label="Category"
        options={categoryOptions}
        placeholder="All categories"
        defaultValue={values.categorySlug}
      />
      <SelectField
        id="episode-character"
        name="character"
        label="Character"
        options={characterOptions}
        placeholder="All characters"
        defaultValue={values.characterSlug}
      />
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-4">
        <button type="submit" className={buttonVariants({ size: 'lg' })}>
          Apply filters
        </button>
        {hasFilters ? (
          <Link href="/episodes" className={buttonVariants({ variant: 'ghost', size: 'lg' })}>
            Clear filters
          </Link>
        ) : null}
      </div>
    </form>
  )
}
