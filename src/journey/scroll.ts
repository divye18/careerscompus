/** Sent by ExploreTravel with the id being travelled to, then null: the rail shows the destination rather than the rooms passed on the way. */
export const TRAVEL_HEADING_EVENT = 'cc:explore-travel-heading';

/**
 * The site has several pages, and every scene section has a fixed home. Anything not listed here lives on the homepage
 * (the journey, the career directions and the guidance section).
 */
const PAGE_OF: Record<string, string> = {
  'act-courses': '/courses',
  'act-universities': '/universities',
  'atlas-view': '/universities',
  'act-comparison': '/universities',
  'studio-workspace': '/universities',
  'act-next-steps': '/universities',
  'act-contact': '/contact',
};

/** The page that holds a section id. */
export function pageFor(id: string): string {
  return PAGE_OF[id] ?? '/';
}

type Navigate = (href: string) => void;
let navigate: Navigate | null = null;

/** RouteBridge registers the router here, so plain helpers can move to another page without a full reload. */
export function setNavigator(fn: Navigate | null) {
  navigate = fn;
}

/**
 * Smooth-scroll to an element id, respecting prefers-reduced-motion. When the section is on another page, go to that
 * page with the id as its hash; the router scrolls to it once the page has rendered.
 */
export function goTo(id: string) {
  const el = document.getElementById(id);
  if (!el) {
    // RouteBridge (root layout) registers the router on mount, before any click can reach here.
    navigate?.(`${pageFor(id)}#${id}`);
    return;
  }
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // On the pinned stage a career direction is reached by ExploreTravel (fade out, travel, fade in), so the rooms in between are
  // never shown. Flow layouts, reduced motion and every other target use the browser's own scroll below.
  if (!reduce && id.startsWith('explore-') && document.querySelector('[data-journey="pinned"][data-travel-ready="true"]')) {
    window.dispatchEvent(new CustomEvent('cc:explore-travel', { detail: id }));
    return;
  }
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start', inline: 'center' });
}

/**
 * A request for a section that may be on another page ("open this institution", "pick this direction"). It is sent at
 * once for a listener already on screen, and kept briefly for one that mounts after a page change (see takePending).
 */
let pending: { name: string; detail: unknown; at: number } | null = null;

export function deliver(name: string, detail: unknown) {
  pending = { name, detail, at: Date.now() };
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

/** Called by a listener when it handles or mounts: returns a request still waiting for it (at most 15 s old) and clears it. */
export function takePending<T>(name: string): T | undefined {
  if (!pending || pending.name !== name) return undefined;
  const fresh = Date.now() - pending.at < 15000;
  const detail = pending.detail as T;
  pending = null;
  return fresh ? detail : undefined;
}
