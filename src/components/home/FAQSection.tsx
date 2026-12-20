'use client';
import { useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const faqs = [
  { q: 'What is CareersCompus?', a: 'CareersCompus is an education guide for students in India. You can explore careers, follow course pathways, browse and compare universities whose details were checked against their own websites, and send us a question.' },
  { q: 'Is the information on this site real?', a: "Partly, and each part says which it is. University details are checked against each institution's own website and show when they were last checked. Career and course pathways are general orientation written by us, not verified records, and each is labelled Orientation. Facts we have not confirmed are labelled Not verified. Do not rely on this site alone for admission decisions: always check details with the institution's official sources." },
  { q: 'Can I search for courses and colleges yet?', a: 'Not fully. The search box offers a small set of suggestions and takes you to the related section. A full searchable directory is not available yet.' },
  { q: 'How do I choose the right stream after 10th?', a: 'Start with the subjects you enjoy and do well in, look at the careers each stream can lead to, and talk it over with teachers, family or a counsellor. The career section on this page is a simple starting point for exploring options.' },
  { q: 'Can I ask someone a question?', a: 'Yes. Use the enquiry form on the Enquire page: tell us what you are deciding and the team replies by email or phone. Your details are used only to reply. See the Privacy Policy.' },
];

/** Questions as a ruled list on the night ground. One answer open at a time; the open one is announced to assistive technology. */
export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const uid = useId();
  const reduce = useReducedMotion();

  return (
    <section data-header-theme="night" aria-labelledby="faq-title" className="relative border-t border-ivory/10 bg-ink-950 py-24 text-ivory sm:py-28">
      <div className="mx-auto grid w-full max-w-[1240px] gap-10 px-5 sm:px-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-20">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-champagne">Questions</p>
          <h2 id="faq-title" className="mt-4 font-atlas text-[clamp(32px,4vw,48px)] font-normal leading-[1.06] text-ivory">
            Frequently <span className="italic text-champagne">asked.</span>
          </h2>
        </div>
        <ul className="border-t border-ivory/15">
          {faqs.map((faq, i) => {
            const open = openIndex === i;
            return (
              <li key={faq.q} className="border-b border-ivory/15">
                <h3 className="font-sans text-[17px] font-medium text-ivory">
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={`${uid}-${i}`}
                    onClick={() => setOpenIndex(open ? null : i)}
                    className="flex min-h-[56px] w-full items-center justify-between gap-6 py-4 text-left outline-none transition-colors hover:text-champagne focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-cyan"
                  >
                    <span>{faq.q}</span>
                    <span aria-hidden="true" className="font-mono text-[18px] leading-none text-champagne">{open ? '−' : '+'}</span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      id={`${uid}-${i}`}
                      initial={reduce ? false : { height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: reduce ? 0 : 0.2 }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-[62ch] pb-6 text-[15px] leading-relaxed text-ivory/85">{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
