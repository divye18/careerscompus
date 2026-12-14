'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';

/** Set after the first page has shown, so only moves between pages fade (the first load keeps the hero's own entrance). */
let shownOnce = false;

/**
 * A template re-mounts on every page change. Each new page fades in over 320 ms. Opacity only: a transform here would
 * become the containing block for the fixed and sticky layers inside the scenes. Reduced motion: no fade.
 */
export default function Template({ children }: { children: ReactNode }) {
  const [fade] = useState(() => shownOnce);
  useEffect(() => {
    shownOnce = true;
  }, []);
  return (
    <motion.div
      initial={fade ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="motion-reduce:!opacity-100"
    >
      {children}
    </motion.div>
  );
}
