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

/** Tracks the rendered width of an element so SVG charts can lay out in pixels. */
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

/** Point on a circle, angle in degrees measured clockwise from 12 o'clock. */
export function polar(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

/** SVG path for a donut slice. */
export function arcPath(cx, cy, outerR, innerR, startDeg, endDeg) {
  const sweep = endDeg - startDeg;
  const large = sweep > 180 ? 1 : 0;
  const o1 = polar(cx, cy, outerR, startDeg);
  const o2 = polar(cx, cy, outerR, endDeg);
  const i1 = polar(cx, cy, innerR, endDeg);
  const i2 = polar(cx, cy, innerR, startDeg);
  return [
    `M ${o1.x} ${o1.y}`,
    `A ${outerR} ${outerR} 0 ${large} 1 ${o2.x} ${o2.y}`,
    `L ${i1.x} ${i1.y}`,
    `A ${innerR} ${innerR} 0 ${large} 0 ${i2.x} ${i2.y}`,
    'Z',
  ].join(' ');
}
