import { LegalPage } from '@/components/layout/LegalPage';
import { CONTACT_EMAIL } from '@/content/contact';
import { pageMetadata } from '@/lib/pageMeta';

export const metadata = pageMetadata(
  '/privacy',
  'Privacy Policy',
  'What CareersCompus collects when you send an enquiry, why, who receives it, and what stays in your own browser.',
);

const mail = (
  <a href={`mailto:${CONTACT_EMAIL}`} className="text-ivory underline decoration-ivory/40 underline-offset-4 hover:decoration-champagne">
    {CONTACT_EMAIL}
  </a>
);

/** Describes what the site actually does. If the enquiry form, hosting or storage changes, change this page with it. */
export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Privacy"
      title="Privacy Policy"
      intro="CareersCompus is a guide for students choosing a course or university. This page says what we collect, why, and what we do with it. It is short because we collect very little."
      updated="15 December 2026"
      sections={[
        {
          title: 'What we collect',
          body: (
            <>
              <p>Only what you type into the enquiry form on the Contact page: your name, email address and mobile number, and your question. You may also add a topic, a course or university, your current qualification and your state.</p>
              <p>Browsing the site does not ask for any details. We do not ask you to create an account.</p>
            </>
          ),
        },
        {
          title: 'Why we collect it',
          body: <p>To reply to your enquiry by email or phone, and to answer any follow-up. We do not use it for anything else.</p>,
        },
        {
          title: 'Who receives it',
          body: (
            <>
              <p>Your enquiry is sent as an email to the CareersCompus team through an email delivery service (Resend). The team reads it and replies to you.</p>
              <p>We do not sell your details or share them with universities, advertisers or anyone else. Our hosting provider may keep ordinary server logs, as any website host does.</p>
            </>
          ),
        },
        {
          title: 'Protecting the form',
          body: <p>To stop automated spam, the server briefly remembers your network address in its memory so it can limit how many enquiries come from one place. It is not written to a database and is cleared when the server restarts.</p>,
        },
        {
          title: 'What stays in your browser',
          body: (
            <>
              <p>We do not use cookies, advertising trackers or analytics.</p>
              <p>Your browser holds two small things on your own device. The courses and universities you have chosen to compare, and the next steps you tick, are kept in session storage for that tab and disappear when you close it. A reduced-motion preference, if you set one, is kept in local storage. Neither is sent to us.</p>
            </>
          ),
        },
        {
          title: 'How long we keep it',
          body: <p>We keep an enquiry only as long as we need it to reply and to deal with follow-up questions.</p>,
        },
        {
          title: 'Your choices',
          body: <p>You can ask us to show you what we hold about you, correct it, or delete it. Write to {mail}.</p>,
        },
        {
          title: 'If you are under 18',
          body: <p>Please ask a parent or guardian to send the enquiry with you, and use their contact details if you prefer.</p>,
        },
        {
          title: 'Changes and questions',
          body: <p>If we change how the site handles your details, we will change this page and its date. Questions about privacy: {mail}.</p>,
        },
      ]}
    />
  );
}
