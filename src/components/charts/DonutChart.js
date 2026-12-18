import { useEffect, useMemo, useRef, useState } from 'react';
import EChart from './EChart.js';
import { cssVar } from './echarts.js';
import './DonutChart.css';

/**
 * Donut chart with elbow leader-line labels (ECharts pie).
 * slices: [{ key, name, value, color }]
 * startAngle: degrees clockwise from 12 o'clock where the first slice starts.
 * activeKey / onActiveChange: optional controlled highlight, shared with an external legend or table.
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
  const chartRef = useRef(null);

  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  const activeSlice = slices.find((slice) => slice.key === active);

  const option = useMemo(() => {
    const font = cssVar('--font-title', 'sans-serif');
    const textColor = cssVar('--color-text', '#323334');
    const centerText = (id, y, text, weight, size) => ({
      type: 'text',
      id,
      left: 'center',
      top: height / 2 + y - size / 2,
      silent: true,
      style: { text, fill: textColor, font: `${weight} ${size}px ${font}`, textAlign: 'center' },
    });

    return {
      animationDurationUpdate: 150,
      series: [
        {
          type: 'pie',
          radius: [innerRadius, outerRadius],
          center: ['50%', '50%'],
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
  }, [slices, outerRadius, innerRadius, height, startAngle, activeSlice, formatValue, total]);

  // Keep the chart's highlight in step with `active`, whichever side (chart, legend or table) set it.
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    chart.dispatchAction({ type: 'downplay', seriesIndex: 0 });
    const index = slices.findIndex((slice) => slice.key === active);
    if (index >= 0) chart.dispatchAction({ type: 'highlight', seriesIndex: 0, dataIndex: index });
  }, [active, slices]);

  const events = useMemo(
    () => ({
      mouseover: (event) => setActive(slices[event.dataIndex]?.key ?? null),
      mouseout: () => setActive(null),
    }),
    [slices, setActive],
  );

  return (
    <div className="donut-chart">
      <EChart
        option={option}
        onEvents={events}
        onReady={(chart) => {
          chartRef.current = chart;
        }}
        style={{ width, height, maxWidth: '100%' }}
        ariaLabel={ariaLabel}
      />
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
