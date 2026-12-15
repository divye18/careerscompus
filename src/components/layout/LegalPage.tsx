import type { ReactNode } from 'react';

export interface LegalSection {
  title: string;
  body: ReactNode;
}

/** A plain reading page for policy text: a serif title, a short intro, then numbered sections separated by rules. */
export function LegalPage({ eyebrow, title, intro, updated, sections }: { eyebrow: string; title: string; intro: string; updated: string; sections: LegalSection[] }) {
  return (
    <main id="main" tabIndex={-1} data-header-theme="night" className="relative w-full bg-ink-950 text-ivory outline-none">
      <article aria-labelledby="legal-title" className="mx-auto w-full max-w-[860px] px-5 pb-24 pt-32 sm:px-8 sm:pt-40">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-champagne">{eyebrow}</p>
        <h1 id="legal-title" className="mt-4 font-atlas text-[clamp(36px,5.4vw,60px)] font-normal leading-[1.04] tracking-[-0.01em] text-ivory">
          {title}
        </h1>
        <p className="mt-6 max-w-[62ch] text-lg leading-relaxed text-ivory/85">{intro}</p>
        <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-ivory/70">Last updated {updated}</p>
        <div className="mt-12 border-t border-ivory/15">
          {sections.map((s, i) => (
            <section key={s.title} aria-labelledby={`legal-s${i}`} className="grid gap-3 border-b border-ivory/15 py-8 sm:grid-cols-[56px_1fr] sm:gap-6">
              <span aria-hidden="true" className="font-mono text-[12px] text-champagne">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h2 id={`legal-s${i}`} className="font-atlas text-[26px] font-normal leading-tight text-ivory">{s.title}</h2>
                <div className="mt-3 max-w-[64ch] space-y-3 text-[15px] leading-relaxed text-ivory/85">{s.body}</div>
              </div>
            </section>
          ))}
        </div>
      </article>
    </main>
  );
}
