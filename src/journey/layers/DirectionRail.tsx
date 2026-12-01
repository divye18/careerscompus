'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useMotionValueEvent } from 'framer-motion';
import { DOMAINS } from '@/content/domains';
import { useJourney } from '../JourneyContext';
import { PINNED, activeDomain } from '../choreography';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { TRAVEL_HEADING_EVENT, goTo, pageFor } from '../scroll';

const SCENES = [
  { id: 'act-hero', label: 'Arrival' },
  { id: 'act-discovery', label: 'Discover' },
] as const;

export const RAIL_ITEMS = [
  ...SCENES.map((s) => ({ ...s, hue: null as string | null })),
  ...DOMAINS.map((d) => ({ id: `explore-${d.id}`, label: d.name, hue: d.hue as string | null })),
  { id: 'act-courses', label: 'Courses', hue: null as string | null },
  { id: 'act-universities', label: 'Universities', hue: null as string | null },
  { id: 'act-comparison', label: 'Compare', hue: null as string | null },
  { id: 'act-next-steps', label: 'Next Steps', hue: null as string | null },
];
const ITEMS = RAIL_ITEMS;
/** Index of the Courses stop (Scene 4). */
export const RAIL_COURSES_INDEX = ITEMS.length - 4;
/** Index of the Universities stop (Scene 5). */
export const RAIL_UNIVERSITIES_INDEX = ITEMS.length - 3;
/** Index of the Compare stop (Scene 6). */
export const RAIL_COMPARE_INDEX = ITEMS.length - 2;
/** Index of the Next Steps stop (Scene 7). */
export const RAIL_NEXT_INDEX = ITEMS.length - 1;

/**
 * Direction Rail: persistent wayfinding for the journey — two scene stops, then one stop per domain room.
 * Plain anchors (keyboard, URL hash, assistive tech); the browser performs the scroll. Arrow keys move
 * focus along the rail. State changes only when the current stop changes.
 */
export function DirectionRail() {
  const { progress } = useJourney();
  const [active, setActive] = useState(0);
  // While the page travels to a chosen direction, the rail holds on that destination instead of stepping through the rooms passed on the way.
  const [heading, setHeading] = useState<string | null>(null);

  useEffect(() => {
    const onHeading = (e: Event) => setHeading((e as CustomEvent<string | null>).detail);
    window.addEventListener(TRAVEL_HEADING_EVENT, onHeading);
    return () => window.removeEventListener(TRAVEL_HEADING_EVENT, onHeading);
  }, []);

  useMotionValueEvent(progress, 'change', (p) => {
    const room = activeDomain(p);
    const next = room >= 0 ? SCENES.length + room : p >= PINNED.sceneStart.discover - 0.05 ? 1 : 0;
    setActive((a) => (a === next ? a : next));
  });

  const held = heading ? ITEMS.findIndex((it) => it.id === heading) : -1;
  return <RailNav active={held >= 0 ? held : active} className="absolute right-[clamp(10px,1.6vw,26px)] top-1/2 z-20 -translate-y-1/2" />;
}

/** The rail itself (shared by the pinned stage and the scene pages). Links to each stop's page and section; arrow keys move focus. */
export function RailNav({ active, className }: { active: number; className: string }) {
  const nav = useRef<HTMLElement>(null);
  // a stop on this page is a plain in-page anchor; one on another page links to that page and section
  const here = usePathname();

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const links = [...(nav.current?.querySelectorAll<HTMLAnchorElement>('a') ?? [])];
    const i = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (i < 0) return;
    e.preventDefault();
    links[(i + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length]?.focus();
  };

  return (
    <nav
      ref={nav}
      aria-label="Journey scenes and career domains"
      onKeyDown={onKeyDown}
      className={className}
    >
      <ol className="flex flex-col items-end">
        {ITEMS.map((it, i) => {
          const on = i === active;
          const gap = i === SCENES.length ? 'mt-2 border-t border-ivory/15 pt-1' : '';
          return (
            <li key={it.id} className={gap}>
              <Link
                href={pageFor(it.id) === here ? `#${it.id}` : `${pageFor(it.id)}#${it.id}`}
                // A career direction on the pinned stage is reached by the fade-out/travel/fade-in, keeping the anchor's URL hash.
                // Any other link, and Ctrl/Cmd/Shift-click, keeps the browser's plain anchor behaviour.
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  if (it.id.startsWith('explore-') && document.querySelector('[data-journey="pinned"][data-travel-ready="true"]')) {
                    e.preventDefault();
                    goTo(it.id);
                    window.history.pushState(null, '', `#${it.id}`);
                  }
                }}
                aria-current={on ? 'step' : undefined}
                className="group flex min-h-[44px] items-center gap-3 outline-none"
              >
                <span
                  className={`font-mono text-[11px] uppercase tracking-[0.18em] transition-[opacity,transform] duration-300 ${
                    on
                      ? 'opacity-100 text-ivory'
                      : 'opacity-0 -translate-x-1 text-silver group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100'
                  }`}
                >
                  {it.label}
                </span>
                <span
                  aria-hidden="true"
                  className={`block h-2.5 w-2.5 rounded-full border transition-[transform,background-color,border-color] duration-300 group-focus-visible:ring-2 group-focus-visible:ring-cyan group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-ink-950 ${
                    on ? 'scale-100 border-cyan bg-cyan' : 'scale-[0.8] border-silver/60 bg-transparent'
                  }`}
                  style={!on && it.hue ? { borderColor: it.hue } : undefined}
                />
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
