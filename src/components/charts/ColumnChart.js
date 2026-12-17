import { useMemo, useState } from 'react';
import { createTickScale, formatMillions, formatTick, useElementWidth } from '../../utils/chartUtils.js';
import Legend from './Legend.js';
import './ColumnChart.css';

const TOP_PAD = 6; // first gridline sits in the middle of a 12px row (Figma "Gridline Container")
const BAND_PADDING = 6; // Figma bars use px-[6px] inside each band

/**
 * Column chart used for single-series, grouped and stacked bars.
 *
 * series: [{ key, name, values: number[], color?, colors?: string[] }]
 * ticks: y-axis values, drawn evenly spaced (the scale is piecewise linear).
 * bandWidth: max px per category band; bands are left-aligned like the design.
 * barWidth: fixed px per bar; omit to fill the band.
 * lineSeries: { key, name, color, max, values } drawn as a line on the right-hand axis (0..max),
 *   used with rightTicks.
 */
export default function ColumnChart({
  categories,
  series,
  ticks,
  tickFormat = formatTick,
  valueFormat = formatMillions,
  rightTicks,
  stacked = false,
  plotHeight = 372,
  bandWidth,
  barWidth,
  trendSeries,
  xLabelVariant = 'default',
  legend = true,
  extraLegend = [],
  lineSeries,
}) {
  const [plotRef, width] = useElementWidth();
  const [hovered, setHovered] = useState(null);
  const scale = useMemo(() => createTickScale(ticks), [ticks]);

  const count = categories.length;
  const band = width ? Math.min(bandWidth || Infinity, width / count) : 0;
  const svgHeight = TOP_PAD + plotHeight + 1;
  const baseline = TOP_PAD + plotHeight;
  const yFor = (value) => baseline - scale(value) * plotHeight;

  const bars = useMemo(() => {
    if (!band) return [];
    const result = [];
    categories.forEach((category, index) => {
      const bandStart = index * band;
      if (stacked) {
        const w = Math.min(barWidth || band - BAND_PADDING * 2, band - BAND_PADDING * 2);
        const x = bandStart + (band - w) / 2;
        let running = 0;
        series.forEach((s) => {
          const value = s.values[index];
          const yBottom = yFor(running);
          running += value;
          const yTop = yFor(running);
          result.push({ key: `${s.key}-${index}`, x, y: yTop, w, h: yBottom - yTop, color: s.color, index });
        });
      } else {
        const inner = band - BAND_PADDING * 2;
        const w = barWidth ? Math.min(barWidth, inner / series.length) : inner / series.length;
        const groupWidth = w * series.length;
        const groupStart = bandStart + (band - groupWidth) / 2;
        series.forEach((s, seriesIndex) => {
          const value = s.values[index];
          const y = yFor(value);
          result.push({
            key: `${s.key}-${index}`,
            x: groupStart + seriesIndex * w,
            y,
            w,
            h: baseline - y,
            color: s.colors ? s.colors[index] : s.color,
            index,
            seriesKey: s.key,
          });
        });
      }
    });
    return result;
  }, [band, categories, series, stacked, barWidth, scale, plotHeight]);

  const trendPoints = useMemo(() => {
    if (!trendSeries || !band) return null;
    const points = bars
      .filter((bar) => bar.seriesKey === trendSeries)
      .map((bar) => [bar.x + bar.w / 2, bar.y]);
    if (!points.length) return null;
    const full = [[0, points[0][1]], ...points, [width, points[points.length - 1][1]]];
    return full.map(([x, y]) => `${x},${y}`).join(' ');
  }, [bars, trendSeries, band, width]);

  // Savings-% style line on the right axis: flat at each category centre, S-curves between them,
  // and held level out to both plot edges, as in the design.
  const linePath = useMemo(() => {
    if (!lineSeries || !band) return null;
    const pts = lineSeries.values.map((v, i) => [i * band + band / 2, baseline - (v / lineSeries.max) * plotHeight]);
    let d = `M0,${pts[0][1]} L${pts[0][0]},${pts[0][1]}`;
    for (let i = 1; i < pts.length; i += 1) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      const mid = (x1 - x0) / 2;
      d += ` C${x0 + mid},${y0} ${x1 - mid},${y1} ${x1},${y1}`;
    }
    return d + ` L${width},${pts[pts.length - 1][1]}`;
  }, [lineSeries, band, baseline, plotHeight, width]);

  const tooltip = hovered !== null && band ? (
    <div
      className="column-chart__tooltip"
      style={{ left: hovered * band + band / 2, top: Math.max(0, yFor(maxAt(series, hovered, stacked))) - 8 }}
      role="status"
    >
      <p className="column-chart__tooltip-title">{categories[hovered]}</p>
      {series.map((s) => (
        <p key={s.key} className="column-chart__tooltip-row">
          <span className="column-chart__tooltip-dot" style={{ background: s.colors ? s.colors[hovered] : s.color }} />
          {series.length > 1 && <span>{s.name}:</span>}
          <strong>{valueFormat(s.values[hovered])}</strong>
        </p>
      ))}
      {lineSeries && (
        <p className="column-chart__tooltip-row">
          <span className="column-chart__tooltip-dot" style={{ background: lineSeries.color }} />
          <span>{lineSeries.name}:</span>
          <strong>{lineSeries.values[hovered]}%</strong>
        </p>
      )}
    </div>
  ) : null;

  const legendItems = legend && series.length > 1
    ? [...series.map((s) => ({ key: s.key, name: s.name, color: s.color })),
        ...(lineSeries ? [{ key: lineSeries.key, name: lineSeries.name, color: lineSeries.color }] : []),
        ...extraLegend]
    : null;

  return (
    <div className="column-chart">
      <div className="column-chart__body">
        <div className="column-chart__axis" style={{ height: svgHeight }} aria-hidden="true">
          {ticks.map((tick, i) => (
            <span key={tick} className="column-chart__tick" style={{ top: TOP_PAD + plotHeight * (1 - i / (ticks.length - 1)) }}>
              {tickFormat(tick)}
            </span>
          ))}
        </div>

        <div className="column-chart__plot" ref={plotRef}>
          {width > 0 && (
            <svg width={width} height={svgHeight} role="img" aria-label="Column chart" className="column-chart__svg">
              {ticks.map((tick, i) => {
                const y = Math.round(TOP_PAD + plotHeight * (1 - i / (ticks.length - 1))) + 0.5;
                return <line key={tick} x1="0" x2={width} y1={y} y2={y} className="column-chart__gridline" />;
              })}
              {hovered !== null && (
                <rect x={hovered * band} y={TOP_PAD} width={band} height={plotHeight} className="column-chart__hover" />
              )}
              {bars.map((bar) => (
                <rect
                  key={bar.key}
                  x={bar.x}
                  y={bar.y}
                  width={Math.max(bar.w, 0)}
                  height={Math.max(bar.h, 0)}
                  fill={bar.color}
                  stroke="#fff"
                  strokeWidth="1"
                  className={hovered !== null && hovered !== bar.index ? 'column-chart__bar--dimmed' : undefined}
                />
              ))}
              {trendPoints && (
                <polyline points={trendPoints} fill="none" stroke="#15a796" strokeWidth="3" strokeLinejoin="round" />
              )}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke={lineSeries.color}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              )}
              {lineSeries && hovered !== null && (
                <circle
                  cx={hovered * band + band / 2}
                  cy={baseline - (lineSeries.values[hovered] / lineSeries.max) * plotHeight}
                  r="5"
                  fill={lineSeries.color}
                  stroke="#fff"
                  strokeWidth="2"
                />
              )}
              {categories.map((category, index) => (
                <rect
                  key={category}
                  x={index * band}
                  y={0}
                  width={band}
                  height={svgHeight}
                  fill="transparent"
                  onMouseEnter={() => setHovered(index)}
                  onMouseLeave={() => setHovered(null)}
                 />
              ))}
            </svg>
          )}
          {tooltip}
          <div className={`column-chart__xaxis column-chart__xaxis--${xLabelVariant}`} aria-hidden="true">
            {band > 0 &&
              categories.map((category, index) => (
                <span key={category} className="column-chart__xlabel" style={{ left: index * band, width: band }}>
                  {category}
                </span>
              ))}
          </div>
        </div>

        {rightTicks && (
          <div className="column-chart__axis column-chart__axis--right" style={{ height: svgHeight }} aria-hidden="true">
            {rightTicks.map((tick, i) => (
              <span key={tick} className="column-chart__tick" style={{ top: TOP_PAD + plotHeight * (1 - i / (rightTicks.length - 1)) }}>
                {tick}
              </span>
            ))}
          </div>
        )}
      </div>
      {legendItems && <Legend items={legendItems} />}
      <table className="visually-hidden">
        <caption>Chart data</caption>
        <thead>
          <tr>
            <th scope="col">Category</th>
            {series.map((s) => (
              <th key={s.key} scope="col">{s.name}</th>
            ))}
            {lineSeries && <th scope="col">{lineSeries.name}</th>}
          </tr>
        </thead>
        <tbody>
          {categories.map((category, index) => (
            <tr key={category}>
              <th scope="row">{category}</th>
              {series.map((s) => (
                <td key={s.key}>{valueFormat(s.values[index])}</td>
              ))}
              {lineSeries && <td>{lineSeries.values[index]}%</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function maxAt(series, index, stacked) {
  if (stacked) return series.reduce((sum, s) => sum + s.values[index], 0);
  return Math.max(...series.map((s) => s.values[index]));
}
