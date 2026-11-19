/** Sent by ExploreTravel with the id being travelled to, then null: the rail shows the destination rather than the rooms passed on the way. */
export const TRAVEL_HEADING_EVENT = 'cc:explore-travel-heading';

/** Smooth-scroll to an element id, respecting prefers-reduced-motion. */
export function goTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // On the pinned stage a career direction is reached by ExploreTravel (fade out, travel, fade in), so the rooms in between are
  // never shown. Flow layouts, reduced motion and every other target use the browser's own scroll below.
  if (!reduce && id.startsWith('explore-') && document.querySelector('[data-journey="pinned"][data-travel-ready="true"]')) {
    window.dispatchEvent(new CustomEvent('cc:explore-travel', { detail: id }));
    return;
  }
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start', inline: 'center' });
}
