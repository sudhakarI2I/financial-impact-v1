import { useMemo } from 'react';
import { feature } from 'topojson-client';
import usStates from 'us-atlas/states-albers-10m.json';
import { useElementWidth } from '../../utils/chartUtils.js';
import EChart from './EChart.js';
import echarts, { cssVar, escapeHtml, tooltipBase } from './echarts.js';
import './ChoroplethMap.css';

// us-atlas ships the states already projected (Albers USA, Alaska and Hawaii inset) into a 975x610 box,
// so ECharts gets an identity projection: coordinates are used as screen space, y pointing down.
const MAP_NAME = 'us-states-albers';
const STATES = feature(usStates, usStates.objects.states);
echarts.registerMap(MAP_NAME, STATES);
const STATE_NAMES = STATES.features.map((state) => state.properties.name);
const IDENTITY = { project: (point) => point, unproject: (point) => point };
const MAP_ASPECT = 610 / 975;

// visualMap legend layout (Figma: 18px rounded swatches, 16px labels). It cannot wrap, so it is one
// centred row when that fits and otherwise a column with the Figma 24px left inset.
const SWATCH = 18;
const LEGEND_GAP = 18; // map to legend
const LEGEND_INSET = 24;
const ROW_GAP = 12; // between entries in a row
const TEXT_GAP = 8; // swatch to label
const LEGEND_FONT_SIZE = 16;
// States outside the footprint carry this value so the visualMap can colour them. ECharts orders
// pieces by value, so it sits above every tier to keep "Outside footprint" last in the legend.
const OUTSIDE_VALUE = 1e9;

let measureContext;
/** Width of the legend laid out in one row, measured with the same font ECharts will use. */
function rowWidth(labels, font) {
  measureContext ??= document.createElement('canvas').getContext('2d');
  measureContext.font = `${LEGEND_FONT_SIZE}px ${font}`;
  const text = labels.reduce((sum, label) => sum + measureContext.measureText(label).width, 0);
  return labels.length * (SWATCH + TEXT_GAP) + text + (labels.length - 1) * ROW_GAP;
}

function formatMillions(value) {
  return `$${value.toFixed(1)}M`;
}

/**
 * US choropleth (ECharts map). A piecewise visualMap colours each state by its savings tier and is
 * also the legend: hovering a tier highlights its states. States with no value are "outside footprint".
 */
export default function ChoroplethMap({ values, tiers, outside, ariaLabel }) {
  const [wrapRef, width] = useElementWidth();

  const states = useMemo(
    () =>
      STATE_NAMES.map((name) => {
        const value = values[name];
        const tier = value == null ? outside : tiers.find((t) => value <= t.max);
        return { name, value, tier };
      }),
    [values, tiers, outside],
  );

  const pieces = [...tiers, outside];
  const legendFont = cssVar('--font-body', 'sans-serif');
  const inRow = width >= rowWidth(pieces.map((tier) => tier.label), legendFont); // else a column
  const mapHeight = Math.round(width * MAP_ASPECT);
  const legendHeight = inRow ? SWATCH : pieces.length * SWATCH + (pieces.length - 1) * 12;
  const height = mapHeight + LEGEND_GAP + legendHeight;

  const option = useMemo(() => {
    const byName = new Map(states.map((state) => [state.name, state]));
    const outline = cssVar('--color-text', '#323334');

    return {
      animationDurationUpdate: 150,
      tooltip: tooltipBase({
        trigger: 'item',
        formatter: ({ name }) => {
          const state = byName.get(name);
          if (!state) return '';
          const detail = state.value != null
            ? `<strong>${formatMillions(state.value)}</strong>&nbsp;savings`
            : escapeHtml(outside.label);
          return `<div class="chart-tooltip"><p class="chart-tooltip__title">${escapeHtml(name)}</p><p class="chart-tooltip__row"><span class="chart-tooltip__swatch" style="background:${state.tier.fill}"></span>${detail}</p></div>`;
        },
      }),
      visualMap: {
        type: 'piecewise',
        seriesIndex: 0,
        selectedMode: false,
        padding: 0,
        hoverLink: true,
        orient: inRow ? 'horizontal' : 'vertical',
        left: inRow ? 'center' : LEGEND_INSET,
        inverse: !inRow, // a vertical visualMap lists high values first; keep low → high, then outside
        top: mapHeight + LEGEND_GAP,
        itemWidth: SWATCH,
        itemHeight: SWATCH,
        itemSymbol: 'roundRect',
        itemGap: inRow ? ROW_GAP : 12,
        textGap: TEXT_GAP,
        textStyle: { fontFamily: legendFont, fontSize: LEGEND_FONT_SIZE, color: '#5a6474' },
        pieces: pieces.map((tier, index) => {
          if (tier === outside) return { value: OUTSIDE_VALUE, label: tier.label, color: tier.fill };
          const piece = { label: tier.label, color: tier.fill };
          if (index === 0) piece.gte = 0;
          else piece.gt = tiers[index - 1].max;
          piece.lte = Number.isFinite(tier.max) ? tier.max : OUTSIDE_VALUE - 1;
          return piece;
        }),
      },
      series: [
        {
          type: 'map',
          map: MAP_NAME,
          projection: IDENTITY,
          roam: false,
          selectedMode: false,
          left: 0,
          right: 0,
          top: 0,
          height: mapHeight,
          label: { show: false },
          itemStyle: { borderColor: cssVar('--color-surface', '#ffffff'), borderWidth: 1 },
          data: states.map((state) => ({
            name: state.name,
            value: state.value ?? OUTSIDE_VALUE,
            // Keep the tier colour on hover; only the outline changes.
            emphasis: { itemStyle: { areaColor: state.tier.fill, borderColor: outline, borderWidth: 1.5 } },
          })),
          emphasis: { label: { show: false } },
        },
      ],
    };
  }, [states, outside, pieces, tiers, inRow, mapHeight, legendFont]);

  return (
    <div className="choropleth">
      <div className="choropleth__plot" ref={wrapRef}>
        {width > 0 && <EChart option={option} style={{ height }} ariaLabel={ariaLabel} />}
      </div>

      <table className="visually-hidden">
        <caption>{ariaLabel}</caption>
        <thead>
          <tr>
            <th scope="col">State</th>
            <th scope="col">Savings</th>
            <th scope="col">Band</th>
          </tr>
        </thead>
        <tbody>
          {states
            .filter((s) => s.value != null)
            .sort((a, b) => b.value - a.value)
            .map((s) => (
              <tr key={s.name}>
                <th scope="row">{s.name}</th>
                <td>{formatMillions(s.value)}</td>
                <td>{s.tier.label}</td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
