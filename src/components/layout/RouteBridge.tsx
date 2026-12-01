'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { setNavigator } from '@/journey/scroll';

/** Lets the scene helpers (goTo) move to a section on another page with the app router, so nothing reloads. Renders nothing. */
export function RouteBridge() {
  const router = useRouter();
  useEffect(() => {
    setNavigator((href) => router.push(href));
    return () => setNavigator(null);
  }, [router]);
  return null;
}
