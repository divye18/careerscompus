import type { Metadata } from 'next';
import { IS_PRODUCTION_SITE } from './site';

/** Metadata for a page other than the homepage. Previews carry no canonical, as in the root layout. */
export function pageMetadata(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: IS_PRODUCTION_SITE ? { canonical: path } : undefined,
    openGraph: { type: 'website', siteName: 'CareersCompus', title: `${title} | CareersCompus`, description, url: path, locale: 'en_IN' },
    twitter: { card: 'summary', title: `${title} | CareersCompus`, description },
  };
}
