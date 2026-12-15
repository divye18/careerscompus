import { LegalPage } from '@/components/layout/LegalPage';
import { CONTACT_EMAIL } from '@/content/contact';
import { pageMetadata } from '@/lib/pageMeta';

export const metadata = pageMetadata(
  '/terms',
  'Terms of Use',
  'What CareersCompus is and is not: guidance and orientation, checked facts with their status, and no promise of admission.',
);

/** Mirrors how the site labels information (Verified, Partially verified, Orientation, Not verified). Keep it in step. */
export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Terms"
      title="Terms of Use"
      intro="By using CareersCompus you agree to these terms. They are written to be read: the site helps you explore, and you stay in charge of your decisions."
      updated="15 December 2026"
      sections={[
        {
          title: 'What the site is',
          body: <p>CareersCompus helps students explore careers, courses and universities in India. It offers guidance and orientation. It is not an admissions office, a counselling licence or professional advice.</p>,
        },
        {
          title: 'How to read the information',
          body: (
            <>
              <p>Facts about institutions carry a label. <strong className="font-medium text-ivory">Verified</strong> means we checked it against the institution’s own website and show the date. <strong className="font-medium text-ivory">Partially verified</strong> means part of it was confirmed. <strong className="font-medium text-ivory">Orientation</strong> is general guidance written by us, not an independently checked fact. <strong className="font-medium text-ivory">Not verified</strong> means we have not confirmed it yet, which says nothing good or bad about the option.</p>
              <p>We do not publish fees, cut-offs, salaries, placement figures or eligibility rules unless a checked source supports them. Always confirm details, dates and requirements with the institution before you apply.</p>
            </>
          ),
        },
        {
          title: 'No affiliation or promise',
          body: <p>Institution names belong to their owners. Listing an institution is not an endorsement, and we are not part of any institution. We do not promise admission, a seat, a job or any result, and we cannot speak for an institution’s decisions.</p>,
        },
        {
          title: 'Enquiries',
          body: <p>When you send an enquiry we will try to reply by email or phone, but we cannot promise a reply time. What we do with your details is set out in the Privacy Policy.</p>,
        },
        {
          title: 'Using the site fairly',
          body: <p>Please do not send spam, false details or automated requests, or try to disrupt the site. We may limit or block use that does.</p>,
        },
        {
          title: 'Links to other sites',
          body: <p>Official website links open the institution’s own site in a new tab. We do not control those sites and are not responsible for their content.</p>,
        },
        {
          title: 'Changes and contact',
          body: (
            <p>
              We may update these terms and will change the date above when we do. Questions:{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-ivory underline decoration-ivory/40 underline-offset-4 hover:decoration-champagne">
                {CONTACT_EMAIL}
              </a>
              .
            </p>
          ),
        },
      ]}
    />
  );
}
