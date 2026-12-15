'use client';

import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { useSearchParams } from 'next/navigation';
import { ENQUIRY_TOPICS, LIMITS, QUALIFICATIONS, checkEnquiry, prefillFromQuery, type Enquiry, type EnquiryErrors } from '@/content/enquiry';

type Status = 'idle' | 'sending' | 'sent' | 'not-configured' | 'too-many' | 'failed';

const EMPTY: Enquiry = { name: '', email: '', phone: '', state: '', topic: '', about: '', qualification: '', message: '' };

const control =
  'mt-2 block w-full min-h-[48px] rounded-atlas-sm border border-ivory/25 bg-ink-950/60 px-3.5 py-2.5 text-[15px] text-ivory placeholder:text-silver/70 transition-colors hover:border-ivory/45 outline-none focus-visible:border-ivory/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-cyan aria-[invalid=true]:border-champagne';

function Field({ id, label, required, error, hint, children }: { id: string; label: string; required?: boolean; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-ivory">
        {label}
        {required ? <span className="text-silver"> (required)</span> : <span className="text-silver"> (optional)</span>}
      </label>
      {hint && <p id={`${id}-hint`} className="mt-1 text-[13px] text-silver">{hint}</p>}
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[13px] text-ivory">
          <span aria-hidden="true" className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-champagne align-middle" />
          {error}
        </p>
      )}
    </div>
  );
}

/** The enquiry form. Checks the fields as the server will, then posts them to /api/enquiry. */
export function EnquiryForm() {
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const params = useSearchParams();
  const [v, setV] = useState<Enquiry>(() => ({ ...EMPTY, ...prefillFromQuery((k) => params.get(k)) }));
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  const formRef = useRef<HTMLFormElement>(null);
  const website = useRef<HTMLInputElement>(null);

  const set = (k: keyof Enquiry) => (e: { target: { value: string } }) => {
    const value = e.target.value;
    setV((p) => ({ ...p, [k]: value }));
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }));
  };
  const describe = (k: keyof Enquiry, hint = false) => [hint ? `${id(k)}-hint` : '', errors[k] ? `${id(k)}-error` : ''].filter(Boolean).join(' ') || undefined;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const { errors: found } = checkEnquiry(v);
    setErrors(found);
    const first = (Object.keys(found) as (keyof Enquiry)[])[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(id(first))}`)?.focus();
      return;
    }
    setStatus('sending');
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...v, website: website.current?.value ?? '' }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; reason?: string; errors?: EnquiryErrors };
      if (data.ok) {
        setStatus('sent');
        setV(EMPTY);
      } else if (data.reason === 'invalid' && data.errors) {
        setErrors(data.errors);
        setStatus('idle');
      } else {
        setStatus(data.reason === 'not-configured' ? 'not-configured' : data.reason === 'too-many' ? 'too-many' : 'failed');
      }
    } catch {
      setStatus('failed');
    }
  };

  if (status === 'sent') {
    return (
      <div role="status" className="rounded-atlas border border-ivory/20 p-6 sm:p-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-champagne">Enquiry sent</p>
        <h2 tabIndex={-1} ref={(el) => el?.focus({ preventScroll: true })} className="mt-3 font-atlas text-[clamp(28px,3.4vw,40px)] font-normal leading-[1.1] text-ivory outline-none">
          Thank you. We have your enquiry.
        </h2>
        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ivory/85">The team will reply by email or phone. Until then you can keep exploring.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/courses" className="inline-flex min-h-[48px] items-center rounded-atlas bg-ivory px-6 text-[15px] font-semibold text-ink-950 transition-colors hover:bg-ivory-100 active:opacity-90 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-cyan">
            Explore courses
          </Link>
          <button type="button" onClick={() => setStatus('idle')} className="inline-flex min-h-[48px] items-center rounded-atlas border border-ivory/30 px-6 text-[15px] font-semibold text-ivory transition-colors hover:border-ivory/60 active:bg-ivory/10 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-cyan">
            Send another enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form ref={formRef} noValidate onSubmit={submit} aria-describedby={id('note')} className="grid gap-6 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Field id={id('name')} label="Full name" required error={errors.name}>
          <input id={id('name')} name="name" autoComplete="name" maxLength={LIMITS.name} value={v.name} onChange={set('name')} aria-invalid={!!errors.name} aria-describedby={describe('name')} className={control} />
        </Field>
      </div>
      <Field id={id('email')} label="Email" required error={errors.email}>
        <input id={id('email')} name="email" type="email" inputMode="email" autoComplete="email" maxLength={LIMITS.email} value={v.email} onChange={set('email')} aria-invalid={!!errors.email} aria-describedby={describe('email')} className={control} />
      </Field>
      <Field id={id('phone')} label="Mobile number" required error={errors.phone}>
        <input id={id('phone')} name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={LIMITS.phone} value={v.phone} onChange={set('phone')} aria-invalid={!!errors.phone} aria-describedby={describe('phone')} className={control} />
      </Field>
      <Field id={id('topic')} label="Your enquiry is about" error={errors.topic}>
        <select id={id('topic')} name="topic" value={v.topic} onChange={set('topic')} aria-invalid={!!errors.topic} aria-describedby={describe('topic')} className={control}>
          <option value="">Choose a topic</option>
          {ENQUIRY_TOPICS.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </Field>
      <Field id={id('about')} label="Course or university" hint="If you have one in mind." error={errors.about}>
        <input id={id('about')} name="about" maxLength={LIMITS.about} value={v.about} onChange={set('about')} aria-describedby={describe('about', true)} className={control} />
      </Field>
      <Field id={id('qualification')} label="Current qualification" error={errors.qualification}>
        <select id={id('qualification')} name="qualification" value={v.qualification} onChange={set('qualification')} aria-invalid={!!errors.qualification} aria-describedby={describe('qualification')} className={control}>
          <option value="">Choose one</option>
          {QUALIFICATIONS.map((q) => <option key={q} value={q}>{q}</option>)}
        </select>
      </Field>
      <Field id={id('state')} label="State" error={errors.state}>
        <input id={id('state')} name="state" autoComplete="address-level1" maxLength={LIMITS.state} value={v.state} onChange={set('state')} className={control} />
      </Field>
      <div className="sm:col-span-2">
        <Field id={id('message')} label="Your question" required error={errors.message}>
          <textarea id={id('message')} name="message" rows={5} maxLength={LIMITS.message} value={v.message} onChange={set('message')} aria-invalid={!!errors.message} aria-describedby={describe('message')} className={`${control} min-h-[132px] resize-y`} />
        </Field>
      </div>

      {/* For bots only: hidden from people and from assistive technology */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>Website <input ref={website} name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <div className="sm:col-span-2 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p id={id('note')} className="max-w-md text-[13px] leading-relaxed text-silver">
          Your details are used only to reply to this enquiry. They are not shared or sold. <Link href="/privacy" className="text-ivory underline underline-offset-4 hover:text-champagne">Privacy Policy</Link>
        </p>
        <button
          type="submit"
          disabled={status === 'sending'}
          className="inline-flex min-h-[48px] items-center justify-center rounded-atlas bg-ivory px-7 text-[15px] font-semibold text-ink-950 transition-colors hover:bg-ivory-100 active:opacity-90 disabled:opacity-70 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-cyan"
        >
          {status === 'sending' ? 'Sending…' : 'Send enquiry'}
        </button>
      </div>

      <div aria-live="polite" className="sm:col-span-2">
        <AnimatePresence mode="wait">
          {(status === 'not-configured' || status === 'too-many' || status === 'failed') && (
            <motion.p
              key={status}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              role="status"
              className="rounded-atlas border border-ivory/20 px-4 py-3 text-[15px] leading-relaxed text-ivory"
            >
              {status === 'not-configured' && 'Sorry, enquiries can’t be sent from this preview yet. Nothing was sent; please try again once the site launches.'}
              {status === 'too-many' && 'You have sent several enquiries in a short time. Please wait about ten minutes and try again, or email or call us using the details on this page.'}
              {status === 'failed' && 'Sorry, your enquiry could not be sent just now. Please check your connection and try again.'}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </form>
  );
}
