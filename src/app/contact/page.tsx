import { Suspense } from 'react';
import { EnquiryForm } from '@/components/enquiry/EnquiryForm';
import { pageMetadata } from '@/lib/pageMeta';

export const metadata = pageMetadata(
  '/contact',
  'Enquire',
  'Ask about a course, a university or admissions, and the CareersCompus team will reply by email or phone.',
);

const CONTACT_EMAIL = 'bajajhemant4878@gmail.com';
const CONTACT_PHONE = '+91 70680 60000';
const CONTACT_PHONE_TEL = '+917068060000';

const STEPS = [
  'Tell us what you are deciding and where you are now.',
  'The team reads every enquiry and replies by email or phone.',
  'You get pointers to the courses and universities worth a closer look, with the facts we have checked.',
] as const;

/** The enquiry page: a short explanation on the left, the form on the right (stacked on phones). */
export default function ContactPage() {
  return (
    <main id="main" tabIndex={-1} data-header-theme="night" className="relative w-full bg-ink-950 text-ivory outline-none">
      <section id="act-contact" aria-labelledby="contact-title" className="mx-auto grid w-full max-w-[1240px] gap-14 px-5 pb-24 pt-32 sm:px-8 sm:pt-40 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-champagne">Enquire</p>
          <h1 id="contact-title" className="mt-4 font-atlas text-[clamp(40px,6vw,72px)] font-normal leading-[1.02] tracking-[-0.01em] text-ivory">
            Ask us about <span className="italic text-champagne">your next step.</span>
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-ivory/85">
            A course, a university, admissions or which direction suits you: send a question and we will come back to you.
          </p>
          <ol className="mt-10 max-w-md border-t border-ivory/15">
            {STEPS.map((s, i) => (
              <li key={s} className="grid grid-cols-[40px_1fr] gap-3 border-b border-ivory/15 py-4 text-[15px] leading-relaxed text-ivory/85">
                <span className="font-mono text-[12px] text-champagne">{String(i + 1).padStart(2, '0')}</span>
                {s}
              </li>
            ))}
          </ol>
          <div className="mt-10 max-w-md">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-champagne">Or reach us directly</p>
            <dl className="mt-3 border-t border-ivory/15">
              <div className="grid grid-cols-[72px_1fr] gap-3 border-b border-ivory/15 py-4 text-[15px]">
                <dt className="font-mono text-[12px] text-ivory/70">Email</dt>
                <dd>
                  <a href={`mailto:${CONTACT_EMAIL}`} className="text-ivory underline decoration-ivory/40 underline-offset-4 hover:decoration-champagne focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300">
                    {CONTACT_EMAIL}
                  </a>
                </dd>
              </div>
              <div className="grid grid-cols-[72px_1fr] gap-3 border-b border-ivory/15 py-4 text-[15px]">
                <dt className="font-mono text-[12px] text-ivory/70">Phone</dt>
                <dd>
                  <a href={`tel:${CONTACT_PHONE_TEL}`} className="text-ivory underline decoration-ivory/40 underline-offset-4 hover:decoration-champagne focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300">
                    {CONTACT_PHONE}
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </div>
        <div className="lg:pt-4">
          <Suspense fallback={null}>
            <EnquiryForm />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
