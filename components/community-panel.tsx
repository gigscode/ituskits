import Link from 'next/link'
import { CreativeBlob } from '@/components/creative-blob'
import { NewsletterForm } from '@/components/newsletter-form'
import { SectionHeading } from '@/components/section-heading'
import { SocialLinks } from '@/components/social-links'
import { buttonVariants } from '@/components/ui/button'
import { siteConfig } from '@/lib/site-config'

type CommunityPanelProps = {
  headingId: string
  eyebrow: string
  title: string
  description: string
}

export function CommunityPanel({ headingId, eyebrow, title, description }: CommunityPanelProps) {
  return (
    <section
      aria-labelledby={headingId}
      className="group relative grid gap-10 overflow-hidden rounded-[36px_16px_32px_18px] border border-border bg-[#F3DFCE] p-6 shadow-sm sm:p-10 md:grid-cols-2 md:items-start"
    >
      <CreativeBlob
        variant={2}
        className="absolute -bottom-16 -left-12 size-52 text-[#FFBA38]/40"
        accentClassName="fill-[#E86A58]"
      />
      <div className="relative flex flex-col gap-6">
        <SectionHeading as="h2" id={headingId} eyebrow={eyebrow} title={title} description={description} />
        {siteConfig.whatsappCommunityUrl ? (
          <div>
            <a
              href={siteConfig.whatsappCommunityUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: 'secondary', size: 'lg' })}
            >
              Join the WhatsApp community
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        ) : null}
        <div className="flex flex-col gap-3">
          <p className="text-sm font-semibold tracking-wider uppercase">Watch now</p>
          <SocialLinks />
        </div>
      </div>
      <div className="relative flex flex-col gap-4 rounded-[24px_12px_28px_14px] border border-border bg-card p-6 shadow-xs">
        <NewsletterForm />
        <p className="text-sm text-muted-foreground">
          Read how we handle your details in the{' '}
          <Link href="/privacy" className="font-semibold text-foreground underline-offset-4 hover:underline">
            privacy policy
          </Link>
          .
        </p>
      </div>
    </section>
  )
}
