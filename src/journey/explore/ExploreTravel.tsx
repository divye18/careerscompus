'use client';

import { useEffect } from 'react';
import { useJourney } from '../JourneyContext';
import { TRAVEL_HEADING_EVENT } from '../scroll';

/**
 * Choosing a career direction on the pinned stage. The page used to scroll straight there, so every room between the Discover scene
 * and the chosen one flashed past (Technology always first), and the smoothed scroll progress kept cross-fading them for ~2s after the
 * scroll itself stopped. Now, in three steps:
 *   1. the room layers fade out (globals.css reacts to data-travel="out" on #act-hero),
 *   2. the page scrolls to the room with an eased, bounded-time scroll (the choreography, compass and graticule still play, since
 *      they are a function of scroll progress),
 *   3. once the smoothed progress has settled on the room, the layers fade back in and only the chosen room is there.
 * A wheel, a touch or a key that moves the page cancels the travel and hands control straight back to the visitor. While travelling,
 * the Direction Rail holds on the destination (TRAVEL_HEADING_EVENT), and it follows the scroll again as soon as the move ends or is
 * cancelled. Reduced motion never gets here: it uses the flow layout, and goTo() falls through to a plain jump.
 *
 * Scroll stays native: this only calls window.scrollTo while the visitor is not scrolling. No React state: attributes on the section.
 */
const FADE_IN_MS = 320;
const MAX_SETTLE_MS = 2600;
const SETTLE_EPS = 0.0025; // of the journey: 1.5vh of its 612vh
/** Keys that move the page. Others, such as Tab or Shift, leave a move running. */
const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

export function ExploreTravel() {
  const { progress } = useJourney();

  useEffect(() => {
    const root = document.getElementById('act-hero');
    if (!root) return;
    let run = 0; // every new travel, cancel and unmount bumps this, which stops the one in flight
    let heading: string | null = null; // the direction being travelled to
    root.dataset.travelReady = 'true';

    const setHeading = (id: string | null) => {
      heading = id;
      window.dispatchEvent(new CustomEvent<string | null>(TRAVEL_HEADING_EVENT, { detail: id }));
    };

    const release = async (token: number) => {
      root.dataset.travel = 'in';
      await sleep(FADE_IN_MS + 40);
      if (token === run) delete root.dataset.travel;
    };

    const travel = async (id: string) => {
      if (id === heading) return; // the same direction pressed again on the way: carry on
      const target = document.getElementById(id);
      if (!target) return;
      const startY = window.scrollY;
      const endY = Math.round(target.getBoundingClientRect().top + startY);
      if (Math.abs(endY - startY) < 4 && !root.dataset.travel) return; // already there, nothing in flight
      // Only now replace any travel in flight, so nothing can cancel a move and leave the rooms faded out.
      const token = ++run;
      const alive = () => token === run;
      setHeading(id);

      // The fade-out runs while the scroll starts (the eased scroll barely moves in its first 220ms), so a room being left fades away
      // as the page begins to move, and from the Discover scene, where no room shows yet, nothing waits for it.
      root.dataset.travel = 'out';

      const dist = Math.abs(endY - startY);
      const dur = Math.min(1400, Math.max(550, 350 + dist * 0.18));
      await new Promise<void>((done) => {
        const t0 = performance.now();
        const step = (now: number) => {
          if (!alive()) return done();
          const k = Math.min(1, (now - t0) / dur);
          window.scrollTo({ top: startY + (endY - startY) * ease(k), behavior: 'instant' });
          if (k < 1) requestAnimationFrame(step);
          else done();
        };
        requestAnimationFrame(step);
      });
      if (!alive()) return;

      // The smoothed progress trails the scroll, and its last stretch is a long, invisible tail. Reveal once it is within a hair of the
      // chosen room's anchor (about 1.5vh of the journey), when the neighbouring rooms are already at zero; or when it has stopped.
      const rootTop = root.getBoundingClientRect().top + window.scrollY;
      const span = root.offsetHeight - window.innerHeight;
      const pTarget = span > 0 ? (endY - rootTop) / span : 1;
      const t1 = performance.now();
      while (alive() && Math.abs(progress.get() - pTarget) > SETTLE_EPS && progress.isAnimating() && performance.now() - t1 < MAX_SETTLE_MS) await frame();
      if (!alive()) return;
      await release(token);
      if (alive()) setHeading(null); // the rail follows the scroll again, which is now on this room
    };

    const onTravel = (e: Event) => void travel(String((e as CustomEvent<string>).detail));
    // the visitor takes over: stop travelling and show the rooms as they are
    const onUser = () => {
      if (!root.dataset.travel) return;
      const token = ++run;
      setHeading(null);
      void release(token);
    };
    // A key takes over only if it would move the page: not arrows already used to move along the rail, not typing, not Space on a button.
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || !SCROLL_KEYS.has(e.key)) return;
      const el = e.target instanceof Element ? e.target : null;
      if (el?.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (e.key === ' ' && el?.closest('button, summary')) return;
      onUser();
    };

    window.addEventListener('cc:explore-travel', onTravel);
    window.addEventListener('wheel', onUser, { passive: true });
    window.addEventListener('touchstart', onUser, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      run++;
      window.removeEventListener('cc:explore-travel', onTravel);
      window.removeEventListener('wheel', onUser);
      window.removeEventListener('touchstart', onUser);
      window.removeEventListener('keydown', onKey);
      delete root.dataset.travel;
      delete root.dataset.travelReady;
    };
  }, [progress]);

  return null;
}
