import { UniversityAtlas } from '@/journey/universities/UniversityAtlas';
import { ComparisonStudio } from '@/journey/compare/ComparisonStudio';
import { ActionStudio } from '@/journey/action/ActionStudio';
import { SceneRailLane } from '@/journey/layers/SceneRailLane';
import { PageTop } from '@/components/layout/PageTop';
import { PageNext } from '@/components/layout/PageNext';
import { pageMetadata } from '@/lib/pageMeta';

export const metadata = pageMetadata(
  '/universities',
  'Universities & Comparison',
  'Find universities in India on the atlas, compare up to three side by side with checked facts, and plan your next steps.',
);

/** Scenes 5–7 on one page: the University Atlas, the Comparison Studio and Next Steps, which build on each other. */
export default function UniversitiesPage() {
  return (
    <main id="main" tabIndex={-1} className="relative w-full outline-none">
      <PageTop />
      <div className="relative">
        <UniversityAtlas />
        <ComparisonStudio />
        <ActionStudio />
        <SceneRailLane />
      </div>
      <PageNext current="/universities" title="Ready to ask a question?" text="Tell us what you are deciding. The team replies by email or phone, and your course or university is filled in if you came from one." />
    </main>
  );
}
