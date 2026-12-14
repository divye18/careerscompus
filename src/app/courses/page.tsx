import { CoursesPathway } from '@/journey/courses/CoursesPathway';
import { SceneRailLane } from '@/journey/layers/SceneRailLane';
import { PageTop } from '@/components/layout/PageTop';
import { PageNext } from '@/components/layout/PageNext';
import { pageMetadata } from '@/lib/pageMeta';

export const metadata = pageMetadata(
  '/courses',
  'Courses & Pathways',
  'Choose a level and a direction, then follow a course through its specialisations to the careers it can lead to.',
);

/** Scene 4, Courses & Pathways, on its own page. */
export default function CoursesPage() {
  return (
    <main id="main" tabIndex={-1} className="relative w-full outline-none">
      <PageTop />
      <div className="relative">
        <CoursesPathway />
        <SceneRailLane />
      </div>
      <PageNext current="/courses" title="Found a course that fits? See where it is taught." text="The Universities page lists institutions checked against their official sites, and lets you compare up to three." />
    </main>
  );
}
