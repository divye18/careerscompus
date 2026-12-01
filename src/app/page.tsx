import { Journey } from '@/journey/Journey';
import { Handoff } from '@/journey/Handoff';
import { SHOW_INTERIM_SECTIONS } from '@/lib/site';
import { SiteDirections } from '@/components/home/SiteDirections';
import { HowItWorks } from '@/components/home/HowItWorks';
import { CounsellingCTA } from '@/components/home/CounsellingCTA';
import { PlatformPrinciples } from '@/components/home/PlatformPrinciples';
import { FAQSection } from '@/components/home/FAQSection';
import { FinalCTA } from '@/components/home/FinalCTA';

/**
 * Home: the Meridian Atlas journey (Scenes 1–3: Arrival, Discover and the seven career directions), then the way on to
 * the other pages. Courses (Scene 4) is /courses; the University Atlas, Comparison Studio and Next Steps (Scenes 5–7)
 * are /universities; the enquiry form is /contact. The header, footer and skip link come from the root layout.
 */
export default function Home() {
  return (
    <main id="main" tabIndex={-1} className="w-full relative outline-none">
      <Journey />
      <Handoff />
      <SiteDirections />

      {SHOW_INTERIM_SECTIONS && (
        <div data-interim className="py-16 sm:py-24">
          <HowItWorks />
        </div>
      )}
      <div id="act-guidance" data-interim className="scroll-mt-16">
        <CounsellingCTA />
      </div>
      <div id="act-trust" data-interim className="scroll-mt-16 py-16 sm:py-24">
        {SHOW_INTERIM_SECTIONS && <PlatformPrinciples />}
        <FAQSection />
      </div>
      {SHOW_INTERIM_SECTIONS && (
        <div id="act-future" data-interim className="scroll-mt-16">
          <FinalCTA />
        </div>
      )}
    </main>
  );
}
