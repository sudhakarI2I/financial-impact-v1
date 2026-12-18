import { useMemo, useState } from 'react';
import { createTickScale, formatMillions } from '../../utils/chartUtils.js';
import EChart from './EChart.js';
import { cssVar, escapeHtml, tooltipBase } from './echarts.js';
import lineTotalIcon from '../../assets/legend/line-total.svg';
import linePrepayIcon from '../../assets/legend/line-prepay.svg';
import linePostpayIcon from '../../assets/legend/line-postpay.svg';
import './LineChart.css';

const TOP_PAD = 9;
const ROW_GAP = 32; // distance between y gridlines in the design
const PLOT_LEFT = 46; // 34px tick column + 12px gap
const LABEL_GAP = 16;
const LABEL_HEIGHT = 21;

const LEGEND_ICONS = {
  circle: lineTotalIcon,
  square: linePrepayIcon,
  triangle: linePostpayIcon,
};

const SYMBOLS = { circle: 'circle', square: 'rect', triangle: 'triangle' };

/** Hover marker (16px) drawn as a custom-series shape so it can sit above the blue/white ring. */
function hoverMarker(type, x, y, color, size = 16) {
  const half = size / 2;
  if (type === 'square') return { type: 'rect', shape: { x: x - half, y: y - half, width: size, height: size }, style: { fill: color } };
  if (type === 'triangle') {
    return {
      type: 'polygon',
      shape: { points: [[x, y - half], [x + half, y + half * 0.6], [x - half, y + half * 0.6]] },
      style: { fill: color },
    };
  }
  return { type: 'circle', shape: { cx: x, cy: y, r: half }, style: { fill: color } };
}

/**
 * Multi-series line chart with shape markers (Monthly Savings Trend), drawn with ECharts.
 * Markers are drawn on every `markerEvery` point starting at `markerOffset` (the design marks every month).
 */
export default function LineChart({ categories, series, ticks, markerEvery = 1, markerOffset = 0, valueFormat = formatMillions }) {
  const [hovered, setHovered] = useState(null);
  const scale = useMemo(() => createTickScale(ticks), [ticks]);
  const plotHeight = ROW_GAP * (ticks.length - 1);
  const height = TOP_PAD + plotHeight + LABEL_GAP + LABEL_HEIGHT + 2;

  const option = useMemo(() => {
    const last = ticks.length - 1;
    const toAxis = (value) => scale(value) * last;
    const titleFont = cssVar('--font-title', 'sans-serif');
    const hasMarker = (index) => index >= markerOffset && (index - markerOffset) % markerEvery === 0;

    const lines = series.map((s) => ({
      type: 'line',
      name: s.name,
      z: 2,
      color: s.color,
      lineStyle: { width: 2, color: s.color },
      itemStyle: { color: s.color },
      symbol: SYMBOLS[s.marker] || 'circle',
      symbolSize: 12,
      emphasis: { disabled: true },
      data: s.values.map((value, index) => ({
        value: toAxis(value),
        symbol: hasMarker(index) ? SYMBOLS[s.marker] || 'circle' : 'none',
      })),
    }));

    // Lines are held level out to both plot edges, and the hovered month gets a ringed, enlarged marker.
    const overlay = {
      type: 'custom',
      silent: true,
      z: 3,
      data: [[0, 0]],
      renderItem: (params, api) => {
        const { x: left, width: w } = params.coordSys;
        const children = [];
        series.forEach((s) => {
          const first = api.coord([0, toAxis(s.values[0])]);
          const lastPt = api.coord([s.values.length - 1, toAxis(s.values[s.values.length - 1])]);
          const style = { stroke: s.color, lineWidth: 2 };
          children.push({ type: 'line', shape: { x1: left, y1: first[1], x2: first[0], y2: first[1] }, style });
          children.push({ type: 'line', shape: { x1: lastPt[0], y1: lastPt[1], x2: left + w, y2: lastPt[1] }, style });
        });
        if (hovered !== null) {
          series.forEach((s) => {
            const [x, y] = api.coord([hovered, toAxis(s.values[hovered])]);
            children.push({ type: 'circle', shape: { cx: x, cy: y, r: 12 }, style: { fill: '#2169d9' } });
            children.push({ type: 'circle', shape: { cx: x, cy: y, r: 10 }, style: { fill: '#fff' } });
            children.push(hoverMarker(s.marker, x, y, s.color));
          });
        }
        return { type: 'group', children };
      },
    };

    return {
      animationDurationUpdate: 150,
      grid: { left: PLOT_LEFT, right: 0, top: TOP_PAD, height: plotHeight },
      xAxis: {
        type: 'category',
        data: categories,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          interval: 0,
          margin: LABEL_GAP,
          fontFamily: titleFont,
          fontSize: 14,
          color: cssVar('--color-text', '#323334'),
          verticalAlign: 'top',
        },
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: last,
        interval: 1,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          margin: 12,
          fontFamily: titleFont,
          fontSize: 12,
          color: cssVar('--color-text-body', '#4b4d4f'),
          formatter: (v) => `$${ticks[Math.round(v)].toFixed(1)}M`,
        },
        splitLine: { lineStyle: { color: cssVar('--color-gridline', '#e8e9ea'), width: 1 } },
      },
      tooltip: tooltipBase({
        trigger: 'axis',
        axisPointer: { type: 'line', lineStyle: { color: '#cbcccd', type: [3, 3], width: 1 } },
        position: (point, params, dom, rect, size) => [point[0] - size.contentSize[0] / 2, point[1] - size.contentSize[1] - 24],
        formatter: (params) => {
          const line = params.find((p) => p.seriesType === 'line');
          if (!line) return '';
          const index = line.dataIndex;
          const rows = series
            .map((s) => `<p>${escapeHtml(s.name)}: <strong>${escapeHtml(valueFormat(s.values[index]))}</strong></p>`)
            .join('');
          return `<div class="chart-tooltip chart-tooltip--centered"><p class="chart-tooltip__title">${escapeHtml(categories[index])}</p>${rows}</div>`;
        },
      }),
      series: [...lines, overlay],
    };
  }, [categories, series, ticks, scale, plotHeight, markerEvery, markerOffset, valueFormat, hovered]);

  const events = useMemo(
    () => ({
      updateAxisPointer: (event) => {
        const info = event.axesInfo?.find((axis) => axis.axisDim === 'x');
        setHovered(info ? info.value : null);
      },
      globalout: () => setHovered(null),
    }),
    [],
  );

  return (
    <div className="line-chart">
      <EChart option={option} onEvents={events} style={{ height }} ariaLabel="Monthly savings trend line chart" />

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
