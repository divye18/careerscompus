import Link from 'next/link';

const STEPS = [
  { href: '/courses', label: 'Courses' },
  { href: '/universities', label: 'Universities' },
  { href: '/contact', label: 'Enquire' },
] as const;

/**
 * The way on at the foot of a page: where you are in Courses, Universities, Enquire, and the one link that moves you to the
 * next. It shows real navigation, not progress made, so nothing on it fills or counts.
 */
export function PageNext({ current, title, text }: { current: (typeof STEPS)[number]['href']; title: string; text: string }) {
  const index = STEPS.findIndex((s) => s.href === current);
  const next = STEPS[index + 1];
  if (!next) return null;
  return (
    <nav aria-label="Next step" data-header-theme="night" className="relative border-t border-ivory/15 bg-ink-950 text-ivory">
      <div className="mx-auto grid w-full max-w-[1240px] gap-8 px-5 py-14 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-end lg:gap-20">
        <div>
          <ol className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.16em] text-ivory/70">
            {STEPS.map((s, i) => (
              <li key={s.href} className="flex items-center gap-3">
                <span aria-current={i === index ? 'step' : undefined} className={i === index ? 'text-champagne' : undefined}>
                  {String(i + 1).padStart(2, '0')} {s.label}
                </span>
                {i < STEPS.length - 1 && <span aria-hidden="true">/</span>}
              </li>
            ))}
          </ol>
          <h2 className="mt-5 font-atlas text-[clamp(28px,3.6vw,44px)] font-normal leading-[1.08] text-ivory">{title}</h2>
          <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ivory/85">{text}</p>
        </div>
        <div className="lg:justify-self-end">
          <Link
            href={next.href}
            className="inline-flex min-h-[48px] items-center rounded-atlas bg-ivory px-7 text-[15px] font-semibold text-ink-950 transition-colors hover:bg-ivory-100 active:opacity-90 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-cyan"
          >
            Next: {next.label}
            <span className="sr-only"> page</span>
          </Link>
        </div>
      </div>
    </nav>
  );
}
