import type { MetadataRoute } from 'next';
import { IS_PRODUCTION_SITE, SITE_URL } from '@/lib/site';

/** Only real routes belong here. Add routes as they ship. */
export default function sitemap(): MetadataRoute.Sitemap {
  // Non-production builds list nothing, so a preview never advertises production URLs as its own.
  if (!IS_PRODUCTION_SITE) return [];
  return [
    { url: `${SITE_URL}/`, changeFrequency: 'monthly', priority: 1 },
    { url: `${SITE_URL}/courses`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/universities`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/contact`, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${SITE_URL}/privacy`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${SITE_URL}/terms`, changeFrequency: 'yearly', priority: 0.2 },
  ];
}
