import Image from 'next/image'
import { SectionHeading } from '@/components/section-heading'

const highlights = [
  { label: 'Animated wisdom hacks', className: 'bg-[#FFBA38] text-[#2C1A12]' },
  { label: 'Nigerian Pidgin + subtitles', className: 'bg-[#E86A58] text-[#FAF5EE]' },
  { label: 'Built for real life', className: 'bg-[#CFEFE0] text-[#173A2B]' },
]

export function WhySection() {
  return (
    <section aria-labelledby="why-heading" className="border-b border-border">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.05fr_0.95fr] md:py-20">
        <div className="flex flex-col gap-6">
          <SectionHeading
            id="why-heading"
            eyebrow="Why ITU SKITS?"
            title="Stories that stick when big decisions show up."
          />
          <div className="flex flex-col gap-5 text-xl leading-[1.65] text-pretty text-foreground/85 sm:text-[22px]">
            <p>
              Everyone wants clearer judgement, stronger relationships, and the confidence to grow without losing
              who they are. ITU SKITS turns those real-life tensions into memorable animated stories.
            </p>
            <p>
              Told in expressive Nigerian Pidgin with clear English subtitles, every episode delivers practical
              wisdom you actually remember and enjoy sharing.
            </p>
          </div>
          <ul className="flex flex-wrap gap-2.5">
            {highlights.map((item) => (
              <li
                key={item.label}
                className={`rounded-full px-4 py-2 text-sm font-bold shadow-xs transition-transform duration-300 hover:-translate-y-0.5 ${item.className}`}
              >
                {item.label}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative aspect-video overflow-hidden rounded-[34px_16px_38px_16px] border border-border bg-card shadow-md">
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
