import Link from 'next/link';

/** Guidance section: points to the enquiry form on the Contact page, where the team replies by email or phone. */
export function CounsellingCTA() {
  return (
    <section data-header-theme="night" aria-labelledby="guidance-title" className="relative bg-ink-950 py-24 text-ivory sm:py-32">
      <div className="mx-auto grid w-full max-w-[1240px] gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-end lg:gap-20">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-champagne">Guidance</p>
          <h2 id="guidance-title" className="mt-4 font-atlas text-[clamp(36px,5vw,60px)] font-normal leading-[1.04] tracking-[-0.01em] text-ivory">
            When the possibilities <span className="italic text-champagne">feel overwhelming.</span>
          </h2>
        </div>
        <div>
          <p className="max-w-[52ch] text-lg leading-relaxed text-ivory/85">
            Choosing a direction is easier with a little help. Send us a question and the team will reply by email or phone. Your details are used only to reply.
          </p>
          <p className="mt-4 max-w-[52ch] border-l border-ivory/20 pl-5 text-[15px] leading-relaxed text-ivory/80">
            You can also talk it over with teachers, family or a school counsellor, and use the career and course sections above as a starting point.
          </p>
          <Link
            href="/contact"
            className="mt-8 inline-flex min-h-[48px] items-center rounded-atlas bg-ivory px-7 text-[15px] font-semibold text-ink-950 transition-colors hover:bg-ivory-100 active:opacity-90 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-cyan"
          >
            Send an enquiry
          </Link>
        </div>
      </div>
    </section>
  );
}
