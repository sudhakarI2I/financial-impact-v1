import { useMemo, useState } from 'react';
import { createTickScale, formatMillions, formatTick, useElementWidth } from '../../utils/chartUtils.js';
import EChart from './EChart.js';
import { cssVar, escapeHtml, tooltipBase } from './echarts.js';
import './ColumnChart.css';

const TOP_PAD = 6; // first gridline sits in the middle of a 12px row (Figma "Gridline Container")
const BAND_PADDING = 6; // Figma bars use px-[6px] inside each band
const LEFT_AXIS = 48; // 40px tick column + 8px gap
const RIGHT_AXIS = 33; // 25px tick column + 8px gap
const LABEL_GAP = 6;
const LEGEND_HEIGHT = 18;

const X_LABELS = {
  default: { height: 18, fontSize: 12, font: '--font-chart', color: '--color-axis-category', padding: 6 },
  small: { height: 18, fontSize: 10, font: '--font-chart', color: '--color-axis-category', padding: 6 },
  large: { height: 21, fontSize: 14, font: '--font-title', color: '--color-text', padding: 6 },
  wrap: { height: 42, fontSize: 12, font: '--font-title', color: '--color-text-body', padding: 14, wrap: true },
};

/**
 * Column chart (ECharts bar) used for single-series, grouped and stacked bars.
 *
 * series: [{ key, name, values: number[], color?, colors?: string[] }]
 * ticks: y-axis values, drawn evenly spaced (the scale is piecewise linear, see createTickScale).
 * bandWidth: max px per category band; bands are left-aligned like the design.
 * barWidth: fixed px per bar; omit to fill the band.
 * trendSeries: key of a series whose bar tops are joined by a teal trend line.
 * legend: ECharts legend under the plot (only drawn for more than one series).
 * lineSeries: { key, name, color, max, values } drawn as a smooth line on the right-hand axis (0..max),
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
  lineSeries,
}) {
  const [wrapRef, width] = useElementWidth();
  const [hovered, setHovered] = useState(null);
  const scale = useMemo(() => createTickScale(ticks), [ticks]);
  const label = X_LABELS[xLabelVariant] || X_LABELS.default;
  const showLegend = legend && series.length > 1;
  const legendTop = TOP_PAD + plotHeight + LABEL_GAP + label.height + 8 + 8;
  const height = showLegend ? legendTop + LEGEND_HEIGHT : legendTop - 8;

  const option = useMemo(() => {
    const last = ticks.length - 1;
    const toAxis = (value) => scale(value) * last; // value -> evenly spaced tick index space
    const count = categories.length;
    const plotWidth = Math.max(width - LEFT_AXIS - (rightTicks ? RIGHT_AXIS : 0), 0);
    const band = plotWidth ? Math.min(bandWidth || Infinity, plotWidth / count) : 0;
    const inner = Math.max(band - BAND_PADDING * 2, 1);
    const barW = stacked
      ? Math.min(barWidth || inner, inner)
      : (barWidth ? Math.min(barWidth, inner / series.length) : inner / series.length);

    const tickLabel = {
      fontFamily: cssVar('--font-chart', 'Arial'),
      fontSize: 12,
      color: cssVar('--color-axis-label', '#485257'),
      margin: 8,
    };
    const opacityAt = (index) => (hovered !== null && hovered !== index ? 0.45 : 1);

    const running = categories.map(() => 0);
    const plotLeft = LEFT_AXIS;
    const plotRight = LEFT_AXIS + plotWidth;
    const bars = series.map((s) => ({
      type: 'bar',
      xAxisIndex: 1,
      yAxisIndex: 1,
      name: s.name,
      color: s.color,
      stack: stacked ? 'total' : undefined,
      barWidth: barW,
      barGap: '0%',
      emphasis: { disabled: true },
      itemStyle: { borderColor: '#fff', borderWidth: 1 },
      data: s.values.map((value, index) => {
        let axisValue = toAxis(value);
        if (stacked) {
          // Each segment spans scale(previous total)..scale(new total), so stack tops land on the scale.
          const bottom = toAxis(running[index]);
          running[index] += value;
          axisValue = toAxis(running[index]) - bottom;
        }
        return {
          value: axisValue,
          itemStyle: { color: s.colors ? s.colors[index] : s.color, opacity: opacityAt(index) },
        };
      }),
    }));

    const extras = [];
    const trendIndex = series.findIndex((s) => s.key === trendSeries);
    if (trendIndex >= 0) {
      const groupWidth = barW * series.length;
      extras.push({
        type: 'custom',
        silent: true,
        z: 3,
        xAxisIndex: 1,
        yAxisIndex: 1,
        data: [[0, 0]],
        renderItem: (params, api) => {
          const points = series[trendIndex].values.map((value, index) => {
            const [center] = api.coord([index, 0]);
            const x = center - groupWidth / 2 + trendIndex * barW + barW / 2;
            return [x, api.coord([index, toAxis(value)])[1]];
          });
          const full = [[plotLeft, points[0][1]], ...points, [plotRight, points[points.length - 1][1]]];
          return {
            type: 'polyline',
            shape: { points: full },
            style: { stroke: '#15a796', lineWidth: 3, fill: null, lineJoin: 'round' },
          };
        },
      });
    }

    if (lineSeries) {
      extras.push({
        type: 'custom',
        name: lineSeries.name,
        color: lineSeries.color,
        silent: true,
        z: 4,
        xAxisIndex: 1,
        yAxisIndex: 3,
        data: [[0, 0]],
        renderItem: (params, api) => {
          const pts = lineSeries.values.map((value, index) => api.coord([index, value]));
          // Flat at each category centre, S-curves between them, held level out to both plot edges.
          let d = `M${plotLeft},${pts[0][1]} L${pts[0][0]},${pts[0][1]}`;
          for (let i = 1; i < pts.length; i += 1) {
            const [x0, y0] = pts[i - 1];
            const [x1, y1] = pts[i];
            const mid = (x1 - x0) / 2;
            d += ` C${x0 + mid},${y0} ${x1 - mid},${y1} ${x1},${y1}`;
          }
          d += ` L${plotRight},${pts[pts.length - 1][1]}`;
          const children = [
            { type: 'path', shape: { pathData: d }, style: { stroke: lineSeries.color, lineWidth: 3, fill: null, lineCap: 'round' } },
          ];
          if (hovered !== null) {
            const [cx, cy] = pts[hovered];
            children.push({ type: 'circle', shape: { cx, cy, r: 5 }, style: { fill: lineSeries.color, stroke: '#fff', lineWidth: 2 } });
          }
          return { type: 'group', children };
        },
      });
    }

    // Grid 0 spans the whole plot (gridlines and tick labels); grid 1 holds the left-aligned category bands.
    const yAxes = [
      {
        gridIndex: 0,
        type: 'value',
        min: 0,
        max: last,
        interval: 1,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { ...tickLabel, formatter: (v) => tickFormat(ticks[Math.round(v)]) },
        splitLine: { lineStyle: { color: cssVar('--color-gridline', '#e8e9ea'), width: 1 } },
      },
      { gridIndex: 1, type: 'value', show: false, min: 0, max: last },
    ];
    if (lineSeries) {
      yAxes.push({
        gridIndex: 0,
        position: 'right',
        type: 'value',
        min: 0,
        max: lineSeries.max,
        interval: lineSeries.max / (rightTicks.length - 1),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { ...tickLabel, formatter: (v) => rightTicks[Math.round((v / lineSeries.max) * (rightTicks.length - 1))] },
        splitLine: { show: false },
      });
      yAxes.push({ gridIndex: 1, type: 'value', show: false, min: 0, max: lineSeries.max });
    }

    return {
      animationDurationUpdate: 150,
      grid: [
        { left: plotLeft, top: TOP_PAD, width: plotWidth || 1, height: plotHeight },
        { left: plotLeft, top: TOP_PAD, width: band * count || 1, height: plotHeight },
      ],
      xAxis: [{ gridIndex: 0, type: 'value', show: false, min: 0, max: 1, axisPointer: { show: false } }, {
        gridIndex: 1,
        type: 'category',
        data: categories,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          interval: 0,
          margin: LABEL_GAP + 3,
          fontFamily: cssVar(label.font, 'Arial'),
          fontSize: label.fontSize,
          lineHeight: label.wrap ? 18 : undefined,
          color: cssVar(label.color, '#606e74'),
          width: Math.max(band - label.padding * 2, 1),
          overflow: label.wrap ? 'break' : 'truncate',
          verticalAlign: 'top',
        },
      }],
      yAxis: yAxes,
      tooltip: tooltipBase({
        trigger: 'axis',
        axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(50, 51, 52, 0.04)' } },
        formatter: (params) => {
          const bar = params.find((p) => p.seriesType === 'bar');
          if (!bar) return '';
          const index = bar.dataIndex;
          const rows = series.map((s) => {
            const color = s.colors ? s.colors[index] : s.color;
            const name = series.length > 1 ? `<span>${escapeHtml(s.name)}:</span>` : '';
            return `<p class="chart-tooltip__row"><span class="chart-tooltip__dot" style="background:${color}"></span>${name}<strong>${escapeHtml(valueFormat(s.values[index]))}</strong></p>`;
          });
          if (lineSeries) {
            rows.push(`<p class="chart-tooltip__row"><span class="chart-tooltip__dot" style="background:${lineSeries.color}"></span><span>${escapeHtml(lineSeries.name)}:</span><strong>${lineSeries.values[index]}%</strong></p>`);
          }
          return `<div class="chart-tooltip"><p class="chart-tooltip__title">${escapeHtml(categories[index])}</p>${rows.join('')}</div>`;
        },
      }),
      legend: showLegend
        ? {
            show: true,
            selectedMode: false,
            padding: 0,
            left: 'center',
            top: legendTop,
            icon: 'circle',
            itemWidth: 10,
            itemHeight: 10,
            itemGap: 6,
            textStyle: { fontFamily: tickLabel.fontFamily, fontSize: 12, lineHeight: 18, color: tickLabel.color },
            data: [
              ...series.map((s) => ({ name: s.name, itemStyle: { color: s.color } })),
              ...(lineSeries ? [{ name: lineSeries.name, itemStyle: { color: lineSeries.color } }] : []),
            ],
          }
        : { show: false },
      series: [...bars, ...extras],
    };
  }, [width, categories, series, ticks, scale, tickFormat, valueFormat, rightTicks, stacked, plotHeight, bandWidth, barWidth, trendSeries, label, lineSeries, hovered, showLegend, legendTop]);

  const events = useMemo(
    () => ({
      updateAxisPointer: (event) => {
        const info = event.axesInfo?.find((axis) => axis.axisDim === 'x' && axis.axisIndex === 1);
        setHovered(info ? info.value : null);
      },
      globalout: () => setHovered(null),
    }),
    [],
  );

  return (
    <div className="column-chart">
      <div className="column-chart__plot" ref={wrapRef}>
        {width > 0 && <EChart option={option} onEvents={events} style={{ height }} ariaLabel="Column chart" />}
      </div>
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
