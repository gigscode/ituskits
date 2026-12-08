import Image from 'next/image'
import { SectionHeading } from '@/components/section-heading'

const highlights = ['Nigerian Pidgin dialogue', 'Clear English subtitles', 'Family & faith themes']

export function WhySection() {
  return (
    <section aria-labelledby="why-heading" className="border-y border-border bg-card/60">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.05fr_0.95fr] md:py-20">
        <div className="flex flex-col gap-6">
          <SectionHeading
            id="why-heading"
            eyebrow="Why ITU SKITS?"
            title="Stories that feel familiar. Characters you won’t forget."
          />
          <div className="flex flex-col gap-5 text-xl leading-[1.65] text-pretty text-foreground/85 sm:text-[22px]">
            <p>
              ITU SKITS brings African experiences into entertaining animated stories: family, culture,
              relationships, faith and the everyday situations people recognise from home.
            </p>
            <p>
              The dialogue is written in Nigerian Pidgin, with clear English subtitles so the stories travel
              to audiences around the world without losing their voice.
            </p>
          </div>
          <ul className="flex flex-wrap gap-2.5">
            {highlights.map((item) => (
              <li
                key={item}
                className="rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative aspect-video overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <Image
            src="/images/editorial/story-studio.jpg"
            alt="ITU SKITS animation studio desk with storyboard frames, drawing tablet, film reel and microphone"
            fill
            sizes="(min-width: 768px) 45vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  )
}
