import { useEffect, useMemo, useRef, useState } from 'react';
import { useElementWidth } from '../../utils/chartUtils.js';
import EChart from './EChart.js';
import { cssVar } from './echarts.js';
import './DonutChart.css';

const LEGEND_WIDTH = 240;
const LEGEND_GAP = 104; // donut-to-legend gap in the design
const LEGEND_ROW = 26; // one wrapped legend row when the legend sits under the donut

/**
 * Donut chart with elbow leader-line labels (ECharts pie).
 * slices: [{ key, name, value, color }]
 * startAngle: degrees clockwise from 12 o'clock where the first slice starts.
 * legend: show the ECharts legend — beside the donut when there is room, otherwise under it.
 * legendValue: optional (slice) => text shown in bold after each legend name.
 * activeKey / onActiveChange: optional controlled highlight, shared with an external table.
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
  legend = false,
  legendValue,
}) {
  const [localActive, setLocalActive] = useState(null);
  const active = activeKey !== undefined ? activeKey : localActive;
  const setActive = onActiveChange || setLocalActive;
  const chartRef = useRef(null);
  const [wrapRef, measured] = useElementWidth();

  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  const activeSlice = slices.find((slice) => slice.key === active);

  // Legend beside the donut when it fits, otherwise wrapped in rows under it.
  const besideWidth = width + LEGEND_GAP + LEGEND_WIDTH;
  const beside = legend && measured >= besideWidth;
  const legendRows = legend && !beside ? Math.ceil(slices.length / 3) : 0;
  const chartHeight = height + (legendRows ? 8 + legendRows * LEGEND_ROW : 0);
  const centerX = beside ? (measured - besideWidth) / 2 + width / 2 : null;

  const option = useMemo(() => {
    const font = cssVar('--font-title', 'sans-serif');
    const textColor = cssVar('--color-text', '#323334');
    const centerText = (id, y, text, weight, size) => ({
      type: 'text',
      id,
      ...(centerX === null ? { left: 'center' } : { x: centerX }),
      top: height / 2 + y - size / 2,
      silent: true,
      style: { text, fill: textColor, font: `${weight} ${size}px ${font}`, textAlign: 'center' },
    });

    const legendOption = legend
      ? {
          show: true,
          selectedMode: false,
          padding: 0,
          icon: 'circle',
          itemWidth: 12,
          itemHeight: 12,
          itemGap: beside ? 8 : 16,
          ...(beside
            ? { orient: 'vertical', left: centerX + width / 2 + LEGEND_GAP, top: 'middle', width: LEGEND_WIDTH }
            : { orient: 'horizontal', left: 'center', top: height + 8, width: Math.min(460, measured || 460) }),
          textStyle: {
            fontFamily: font,
            fontSize: 12,
            lineHeight: 18,
            color: textColor,
            rich: { value: { fontFamily: font, fontSize: 12, fontWeight: 700, color: textColor, padding: [0, 0, 0, 8] } },
          },
          formatter: (name) => {
            const slice = slices.find((s) => s.name === name);
            return legendValue && slice ? `${name}{value|${legendValue(slice)}}` : name;
          },
          data: slices.map((slice) => slice.name),
        }
      : { show: false };

    return {
      animationDurationUpdate: 150,
      legend: legendOption,
      series: [
        {
          type: 'pie',
          radius: [innerRadius, outerRadius],
          center: [centerX === null ? '50%' : centerX, height / 2],
          startAngle: 90 - startAngle,
          clockwise: true,
          avoidLabelOverlap: true,
          data: slices.map((slice) => ({ name: slice.name, value: slice.value, itemStyle: { color: slice.color } })),
          itemStyle: { borderColor: '#fff', borderWidth: 2 },
          label: {
            position: 'outside',
            formatter: '{b}',
            color: textColor,
            fontFamily: font,
            fontSize: 12,
            distanceToLabelLine: 4,
          },
          labelLine: { length: 24, length2: 16, lineStyle: { color: '#8c8c8c', width: 1 } },
          emphasis: { scale: true, scaleSize: 4, focus: 'self', label: { fontWeight: 'normal' } },
          blur: { itemStyle: { opacity: 0.4 }, label: { opacity: 1 }, labelLine: { lineStyle: { opacity: 1 } } },
        },
      ],
      graphic: {
        elements: [
          centerText('center-name', -8, activeSlice ? activeSlice.name : '', 400, 12),
          centerText('center-value', 12, activeSlice ? formatValue(activeSlice, activeSlice.value / total) : '', 700, 14),
        ],
      },
    };
  }, [slices, outerRadius, innerRadius, width, height, startAngle, activeSlice, formatValue, total, legend, legendValue, beside, centerX, measured]);

  // Keep the chart's highlight in step with `active`, whichever side (chart, legend or table) set it.
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    chart.dispatchAction({ type: 'downplay', seriesIndex: 0 });
    const index = slices.findIndex((slice) => slice.key === active);
    if (index >= 0) chart.dispatchAction({ type: 'highlight', seriesIndex: 0, dataIndex: index });
  }, [active, slices]);

  const events = useMemo(() => {
    const byName = (name) => slices.find((slice) => slice.name === name)?.key ?? null;
    // Legend hover dispatches highlight/downplay by name (with excludeSeriesId); ours use dataIndex.
    const fromLegend = (event) => event.excludeSeriesId !== undefined && event.name != null;
    return {
      mouseover: (event) => setActive(slices[event.dataIndex]?.key ?? null),
      mouseout: () => setActive(null),
      highlight: (event) => fromLegend(event) && setActive(byName(event.name)),
      downplay: (event) => fromLegend(event) && setActive(null),
    };
  }, [slices, setActive]);

  const fixedWidth = !legend;

  return (
    <div className={`donut-chart${legend ? ' donut-chart--with-legend' : ''}`} ref={wrapRef}>
      {(fixedWidth || measured > 0) && (
        <EChart
          option={option}
          onEvents={events}
          onReady={(chart) => {
            chartRef.current = chart;
          }}
          style={fixedWidth ? { width, height, maxWidth: '100%' } : { height: chartHeight }}
          ariaLabel={ariaLabel}
        />
      )}
      <table className="visually-hidden">
        <caption>{ariaLabel}</caption>
        <tbody>
          {slices.map((slice) => (
            <tr key={slice.key}>
              <th scope="row">{slice.name}</th>
              <td>{formatValue(slice, slice.value / total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
