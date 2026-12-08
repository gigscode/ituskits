import { SectionHeading } from '@/components/section-heading'

export function WhySection() {
  return (
    <section aria-labelledby="why-heading" className="border-y border-border bg-card/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 md:py-20">
        <SectionHeading
          id="why-heading"
          eyebrow="Why ITU SKITS?"
          title="Stories that feel familiar. Characters you won’t forget."
        />
        <div className="flex flex-col gap-5 text-lg leading-relaxed text-pretty text-foreground/85">
          <p>
            ITU SKITS brings African experiences into entertaining animated stories: family, culture,
            relationships, faith and the everyday situations people recognise from home.
          </p>
          <p>
            The dialogue is written in Nigerian Pidgin, with clear English subtitles so the stories travel
            to audiences around the world without losing their voice.
          </p>
        </div>
      </div>
    </section>
  )
}
