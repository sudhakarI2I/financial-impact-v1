import { useMemo, useState } from 'react';
import { createTickScale, formatMillions, useElementWidth } from '../../utils/chartUtils.js';
import lineTotalIcon from '../../assets/legend/line-total.svg';
import linePrepayIcon from '../../assets/legend/line-prepay.svg';
import linePostpayIcon from '../../assets/legend/line-postpay.svg';
import './LineChart.css';

const TOP_PAD = 9;
const ROW_GAP = 32; // distance between y gridlines in the design
const AXIS_WIDTH = 34;
const AXIS_GAP = 12;

const LEGEND_ICONS = {
  circle: lineTotalIcon,
  square: linePrepayIcon,
  triangle: linePostpayIcon,
};

function Marker({ type, x, y, color, size = 12 }) {
  const half = size / 2;
  if (type === 'square') {
    return <rect x={x - half} y={y - half} width={size} height={size} fill={color} />;
  }
  if (type === 'triangle') {
    return <polygon points={`${x},${y - half} ${x + half},${y + half * 0.6} ${x - half},${y + half * 0.6}`} fill={color} />;
  }
  return <circle cx={x} cy={y} r={half} fill={color} />;
}

/**
 * Multi-series line chart with shape markers (Monthly Savings Trend).
 * Markers are drawn on every `markerEvery` point starting at `markerOffset`, as in the design.
 */
export default function LineChart({ categories, series, ticks, markerEvery = 2, markerOffset = 1, valueFormat = formatMillions }) {
  const [plotRef, width] = useElementWidth();
  const [hovered, setHovered] = useState(null);
  const scale = useMemo(() => createTickScale(ticks), [ticks]);

  const plotHeight = ROW_GAP * (ticks.length - 1);
  const height = TOP_PAD + plotHeight + 2;
  const plotStart = AXIS_WIDTH + AXIS_GAP;
  const plotWidth = Math.max(width - plotStart, 0);
  const band = plotWidth / categories.length;
  const xFor = (index) => plotStart + band * (index + 0.5);
  const yFor = (value) => TOP_PAD + plotHeight * (1 - scale(value));

  const paths = series.map((s) => {
    const points = s.values.map((value, index) => [xFor(index), yFor(value)]);
    const first = points[0];
    const last = points[points.length - 1];
    const all = [[plotStart, first[1]], ...points, [width, last[1]]];
    return { ...s, points, d: all.map(([x, y], i) => `${i ? 'L' : 'M'} ${x} ${y}`).join(' ') };
  });

  return (
    <div className="line-chart">
      <div className="line-chart__plot" ref={plotRef}>
        {width > 0 && (
          <svg width={width} height={height} className="line-chart__svg" role="img" aria-label="Monthly savings trend line chart">
            {ticks.map((tick, i) => {
              const y = Math.round(TOP_PAD + ROW_GAP * (ticks.length - 1 - i)) + 0.5;
              return (
                <g key={tick}>
                  <text x={AXIS_WIDTH} y={y} className="line-chart__tick" textAnchor="end" dominantBaseline="middle">
                    {`$${tick.toFixed(1)}M`}
                  </text>
                  <line x1={plotStart} x2={width} y1={y} y2={y} className="line-chart__gridline" />
                </g>
              );
            })}

            {hovered !== null && (
              <line x1={xFor(hovered)} x2={xFor(hovered)} y1={TOP_PAD} y2={TOP_PAD + plotHeight} className="line-chart__crosshair" />
            )}

            {paths.map((s) => (
              <g key={s.key} className={hovered !== null ? 'line-chart__series--active' : undefined}>
                <path d={s.d} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" />
                {s.points.map(([x, y], index) =>
                  (index - markerOffset) % markerEvery === 0 && index >= markerOffset && index < s.points.length - 1 ? (
                    <Marker key={index} type={s.marker} x={x} y={y} color={s.color} />
                  ) : null,
                )}
              </g>
            ))}

            {hovered !== null &&
              paths.map((s) => {
                const [x, y] = s.points[hovered];
                return (
                  <g key={`hover-${s.key}`}>
                    <circle cx={x} cy={y} r="12" fill="#2169d9" />
                    <circle cx={x} cy={y} r="10" fill="#fff" />
                    <Marker type={s.marker} x={x} y={y} color={s.color} size={16} />
                  </g>
                );
              })}

            {categories.map((category, index) => (
              <rect
                key={`${category}-${index}`}
                x={plotStart + band * index}
                y="0"
                width={band}
                height={height}
                fill="transparent"
                onMouseEnter={() => setHovered(index)}
                onMouseLeave={() => setHovered(null)}
              />
            ))}
          </svg>
        )}

        {hovered !== null && (
          <div
            className="line-chart__tooltip"
            style={{ left: xFor(hovered), top: Math.min(...series.map((s) => yFor(s.values[hovered]))) - 16 }}
            role="status"
          >
            <p className="line-chart__tooltip-title">{categories[hovered]}</p>
            {series.map((s) => (
              <p key={s.key}>
                {s.name}: <strong>{valueFormat(s.values[hovered])}</strong>
              </p>
            ))}
          </div>
        )}

        <div className="line-chart__xaxis" aria-hidden="true">
          {width > 0 &&
            categories.map((category, index) => (
              <span key={`${category}-${index}`} style={{ left: xFor(index) }}>
                {category}
              </span>
            ))}
        </div>
      </div>

      <ul className="line-chart__legend">
        {series.map((s) => (
          <li key={s.key}>
            {s.marker === 'circle' ? (
              <img src={LEGEND_ICONS.circle} alt="" width="16" height="16" />
            ) : (
              <span className="line-chart__legend-shape" aria-hidden="true">
                <img src={LEGEND_ICONS[s.marker]} alt="" width="12" height="2" />
                <span style={{ background: s.color }} />
              </span>
            )}
            {s.name}
          </li>
        ))}
      </ul>

      <table className="visually-hidden">
        <caption>Monthly savings trend data</caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            {series.map((s) => (
              <th key={s.key} scope="col">{s.name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {categories.map((category, index) => (
            <tr key={`${category}-${index}`}>
              <th scope="row">{category}</th>
              {series.map((s) => (
                <td key={s.key}>{valueFormat(s.values[index])}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
