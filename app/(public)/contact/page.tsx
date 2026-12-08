import type { Metadata } from 'next'
import { ContactForm } from '@/components/contact-form'
import { SectionHeading } from '@/components/section-heading'
import { contactEnquiryTypeOptions } from '@/lib/enquiry-options'
import { siteConfig } from '@/lib/site-config'

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Contact ITU SKITS for general enquiries, brand partnerships, sponsorship, licensing, collaborations, and press and media.',
  alternates: { canonical: '/contact' },
}

export default function ContactPage() {
  return (
    <main id="main" className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[0.8fr_1.2fr]">
      <div className="flex flex-col gap-8">
        <SectionHeading
          as="h1"
          eyebrow="Contact"
          title="Get in touch with the ITU SKITS team"
          description="Choose the enquiry type that fits best so your message reaches the right person."
        />
        <ul className="flex flex-col gap-2 text-foreground/85">
          {contactEnquiryTypeOptions.map((option) => (
            <li key={option.value} className="border-t border-border py-2.5">
              {option.label}
            </li>
          ))}
        </ul>
        {siteConfig.contactEmail ? (
          <p>
            Prefer email?{' '}
            <a href={`mailto:${siteConfig.contactEmail}`} className="font-semibold underline-offset-4 hover:underline">
              {siteConfig.contactEmail}
            </a>
          </p>
        ) : null}
      </div>
      <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
        <ContactForm />
      </div>
    </main>
  )
}
