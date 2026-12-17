import { useState } from 'react';
import { arcPath, polar } from '../../utils/chartUtils.js';
import './DonutChart.css';

/**
 * Donut chart with leader-line labels, drawn from data.
 * slices: [{ key, name, value, color }]
 */
export default function DonutChart({
  slices,
  outerRadius = 78,
  innerRadius = 47,
  width = 420,
  height = 250,
  startAngle = 0,
  formatValue = (slice, share) => `${Math.round(share * 100)}%`,
  ariaLabel,
  activeKey,
  onActiveChange,
}) {
  const [localActive, setLocalActive] = useState(null);
  const active = activeKey !== undefined ? activeKey : localActive;
  const setActive = onActiveChange || setLocalActive;

  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  const cx = width / 2;
  const cy = height / 2;

  let angle = startAngle;
  const arcs = slices.map((slice) => {
    const share = slice.value / total;
    const start = angle;
    const end = angle + share * 360;
    angle = end;
    const mid = (start + end) / 2;
    const anchor = polar(cx, cy, outerRadius + 2, mid);
    const elbow = polar(cx, cy, outerRadius + 26, mid);
    const rightSide = elbow.x >= cx;
    const labelX = elbow.x + (rightSide ? 16 : -16);
    return { ...slice, share, start, end, anchor, elbow, rightSide, labelX };
  });

  const activeArc = arcs.find((arc) => arc.key === active);

  return (
    <svg
      className="donut-chart"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={ariaLabel}
    >
      {arcs.map((arc) => (
        <path
          key={arc.key}
          d={arcPath(cx, cy, arc.key === active ? outerRadius + 4 : outerRadius, innerRadius, arc.start, arc.end)}
          fill={arc.color}
          stroke="#fff"
          strokeWidth="2"
          className={active && arc.key !== active ? 'donut-chart__slice donut-chart__slice--dimmed' : 'donut-chart__slice'}
          onMouseEnter={() => setActive(arc.key)}
          onMouseLeave={() => setActive(null)}
        >
          <title>{`${arc.name}: ${formatValue(arc, arc.share)}`}</title>
        </path>
      ))}

      {arcs.map((arc) => (
        <g key={`label-${arc.key}`} className="donut-chart__label" aria-hidden="true">
          <polyline
            points={`${arc.anchor.x},${arc.anchor.y} ${arc.elbow.x},${arc.elbow.y} ${arc.labelX},${arc.elbow.y}`}
            fill="none"
            stroke="#8c8c8c"
            strokeWidth="1"
          />
          <text
            x={arc.labelX + (arc.rightSide ? 4 : -4)}
            y={arc.elbow.y}
            textAnchor={arc.rightSide ? 'start' : 'end'}
            dominantBaseline="middle"
          >
            {arc.name}
          </text>
        </g>
      ))}

      {activeArc && (
        <g className="donut-chart__center" aria-hidden="true">
          <text x={cx} y={cy - 8} textAnchor="middle">
            {activeArc.name}
          </text>
          <text x={cx} y={cy + 12} textAnchor="middle" className="donut-chart__center-value">
            {formatValue(activeArc, activeArc.share)}
          </text>
        </g>
      )}
    </svg>
  );
}
