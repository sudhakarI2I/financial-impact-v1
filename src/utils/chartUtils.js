import { useLayoutEffect, useRef, useState } from 'react';

/**
 * Y scale used by the column and line charts. The design spaces axis ticks
 * evenly even when their values are not (e.g. $0M, $50M, $100M, $200M), so the
 * scale is piecewise linear between consecutive ticks.
 * Returns a function mapping a value to a 0..1 fraction of the plot height.
 */
export function createTickScale(ticks) {
  const last = ticks.length - 1;
  return (value) => {
    if (value <= ticks[0]) return 0;
    if (value >= ticks[last]) return 1;
    for (let i = 0; i < last; i += 1) {
      if (value <= ticks[i + 1]) {
        const local = (value - ticks[i]) / (ticks[i + 1] - ticks[i]);
        return (i + local) / last;
      }
    }
    return 1;
  };
}

export function formatMillions(value) {
  const rounded = Math.round(value * 100) / 100;
  return `$${rounded}M`;
}

export function formatTick(value) {
  return `$${value}M`;
}

/** Tracks the rendered width of an element so charts can lay out in pixels. */
export function useElementWidth(initial = 0) {
  const ref = useRef(null);
  const [width, setWidth] = useState(initial);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    setWidth(node.getBoundingClientRect().width);
    const observer = new ResizeObserver(([entry]) => {
      setWidth(entry.contentRect.width);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return [ref, width];
}
