'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

/**
 * The homepage's way onward, now that Courses, Universities and the enquiry form are their own pages. A ruled list
 * rather than cards: a number, a title, one line, and the whole row is the link. Rows rise in once as they enter.
 */
const ROUTES = [
  {
    n: '01',
    href: '/courses',
    title: 'Courses & pathways',
    line: 'Choose a level and a direction, then follow a course through its specialisations to the careers it leads to.',
  },
  {
    n: '02',
    href: '/universities',
    title: 'Universities & comparison',
    line: 'Find institutions on the atlas, compare up to three side by side, and keep a plan of your next steps.',
  },
  {
    n: '03',
    href: '/contact',
    title: 'Ask us directly',
    line: 'Send an enquiry about a course, a university or admissions, and the team will reply by email or phone.',
  },
] as const;

export function SiteDirections() {
  return (
    <section aria-labelledby="directions-title" className="bg-ivory text-ink-950 py-20 sm:py-28">
      <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-champagne-800">Where to next</p>
        <h2 id="directions-title" className="mt-3 max-w-2xl font-atlas text-[clamp(36px,5vw,60px)] font-normal leading-[1.02] tracking-[-0.01em]">
          Pick up the trail <span className="italic">on its own page.</span>
        </h2>

        <ul className="mt-12 border-t border-ink-950/15">
          {ROUTES.map((r, i) => (
            <motion.li
              key={r.href}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -12% 0px' }}
              transition={{ duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="border-b border-ink-950/15"
            >
              <Link
                href={r.href}
                className="group grid grid-cols-[auto_1fr_auto] items-baseline gap-x-5 gap-y-1 py-7 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-solid focus-visible:outline-cyan-800 sm:grid-cols-[64px_minmax(0,1fr)_minmax(0,1.3fr)_auto] sm:gap-x-8"
              >
                <span className="font-mono text-[12px] text-ink-950/60">{r.n}</span>
                <span className="text-[22px] font-semibold tracking-tight sm:text-[26px]">{r.title}</span>
                <span className="col-span-3 col-start-2 row-start-2 text-[15px] leading-relaxed text-ink-950/75 sm:col-span-1 sm:col-start-3 sm:row-start-1">{r.line}</span>
                <ArrowRight aria-hidden="true" className="col-start-3 row-start-1 h-5 w-5 self-center text-ink-950/60 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-ink-950 sm:col-start-4" />
              </Link>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
