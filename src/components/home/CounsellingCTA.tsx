'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';

/** Guidance section: points to the enquiry form on the Contact page, where the team replies by email or phone. */

export function CounsellingCTA() {
  return (
    <section className="relative py-28 sm:py-36 overflow-hidden pointer-events-none">
      <div className="container mx-auto px-6 max-w-7xl relative z-10 pointer-events-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-5"
          >
            <div className="text-[var(--color-royal-blue)] font-mono text-sm tracking-widest mb-6">GUIDANCE</div>
            <h2 className="text-4xl sm:text-5xl font-display font-light text-[var(--color-accent-midnight)] leading-[1.1] mb-6">
              When the possibilities
              <br />
              <span className="font-serif italic text-[var(--color-royal-blue)]">feel overwhelming,</span>
            </h2>
            <p className="text-xl text-[var(--color-royal-deep)]/85 font-light mb-8 max-w-md">
              Choosing a direction is easier with a little help. Send us a question and the team will reply by email or phone.
            </p>
            <p className="max-w-md border-l border-[var(--color-royal-blue)]/30 pl-6 text-[var(--color-accent-midnight)] font-light">
              You can also talk it over with teachers, family or a school counsellor, and use the career and course sections above as a starting point.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="lg:col-span-6 lg:col-start-7 w-full"
          >
            <div className="bg-[var(--color-bg-lavender)] p-6 sm:p-12 border border-[var(--color-royal-blue)]/20 rounded-atlas-sm">
              <h3 className="text-2xl font-display font-light text-[var(--color-accent-midnight)] mb-2">
                Ask us a question
              </h3>
              <p className="text-base text-[var(--color-royal-deep)] mb-8">
                Tell us what you are deciding and where you are now. We use your details only to reply.
              </p>
              <Link
                href="/contact"
                className="inline-flex w-full min-h-[52px] items-center justify-center border border-[var(--color-royal-blue)] text-[var(--color-royal-deep)] font-semibold text-sm tracking-widest uppercase transition-colors hover:bg-[var(--color-royal-blue)]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-royal-blue)]"
              >
                Send an enquiry
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
