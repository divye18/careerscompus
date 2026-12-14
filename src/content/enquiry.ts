/**
 * The enquiry form's fields and their rules, shared by the form (to guide the student) and the API route (which never
 * trusts the browser). Plain data only.
 */
export const ENQUIRY_TOPICS = ['A course', 'A university', 'Admissions', 'Career guidance', 'Something else'] as const;
export const QUALIFICATIONS = ['Class 10', 'Class 12 (studying)', 'Class 12 (completed)', 'Undergraduate', 'Graduate', 'Postgraduate', 'Other'] as const;

export interface Enquiry {
  name: string;
  email: string;
  phone: string;
  state: string;
  topic: string;
  about: string;
  qualification: string;
  message: string;
}

/** A link to the enquiry page with the topic and the course or university already filled in. */
export function enquiryHref(topic: (typeof ENQUIRY_TOPICS)[number], about: string): string {
  const q = new URLSearchParams({ topic, about: about.slice(0, 120) });
  return `/contact?${q.toString()}`;
}

/** Reads a prefill from the query string, keeping only values the form would accept. */
export function prefillFromQuery(get: (key: string) => string | null): Pick<Enquiry, 'topic' | 'about'> {
  const topic = get('topic') ?? '';
  return {
    topic: (ENQUIRY_TOPICS as readonly string[]).includes(topic) ? topic : '',
    about: (get('about') ?? '').trim().slice(0, 120),
  };
}

export type EnquiryErrors = Partial<Record<keyof Enquiry, string>>;

export const LIMITS = { name: 80, email: 120, phone: 20, state: 60, about: 120, message: 1500 } as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Trims every field and returns the problems, keyed by field. An empty object means the enquiry can be sent. */
export function checkEnquiry(raw: Partial<Record<keyof Enquiry, unknown>>): { value: Enquiry; errors: EnquiryErrors } {
  const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const value: Enquiry = {
    name: text(raw.name, LIMITS.name),
    email: text(raw.email, LIMITS.email),
    phone: text(raw.phone, LIMITS.phone),
    state: text(raw.state, LIMITS.state),
    topic: text(raw.topic, 40),
    about: text(raw.about, LIMITS.about),
    qualification: text(raw.qualification, 40),
    message: text(raw.message, LIMITS.message),
  };
  const errors: EnquiryErrors = {};
  if (value.name.length < 2) errors.name = 'Enter your name.';
  if (!EMAIL.test(value.email)) errors.email = 'Enter an email address like name@example.com.';
  const digits = value.phone.replace(/[\s()+-]/g, '');
  if (!/^\d{10,13}$/.test(digits)) errors.phone = 'Enter a phone number of 10 to 13 digits.';
  if (value.topic && !(ENQUIRY_TOPICS as readonly string[]).includes(value.topic)) errors.topic = 'Choose a topic from the list.';
  if (value.qualification && !(QUALIFICATIONS as readonly string[]).includes(value.qualification)) errors.qualification = 'Choose from the list.';
  if (value.message.length < 10) errors.message = 'Tell us a little more (at least 10 characters).';
  return { value, errors };
}
