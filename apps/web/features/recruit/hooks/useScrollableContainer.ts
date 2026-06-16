'use client';

import { useRef, useState, useLayoutEffect, useCallback } from 'react';

export function useScrollableContainer(bottomPadding = 24) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [maxHeight, setMaxHeight] = useState<number | undefined>();

  const recalculate = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top;
    const available = window.innerHeight - top - bottomPadding;
    setMaxHeight(Math.max(120, available));
  }, [bottomPadding]);

  useLayoutEffect(() => {
    recalculate();

    const ro = new ResizeObserver(recalculate);
    if (containerRef.current) ro.observe(containerRef.current);
    window.addEventListener('resize', recalculate, { passive: true });

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', recalculate);
    };
  }, [recalculate]);

  return { containerRef, maxHeight };
}
