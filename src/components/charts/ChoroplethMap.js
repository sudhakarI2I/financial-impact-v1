import { useMemo, useState } from 'react';
import { feature } from 'topojson-client';
import usStates from 'us-atlas/states-albers-10m.json';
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

function formatMillions(value) {
  return `$${value.toFixed(1)}M`;
}

/**
 * US choropleth (ECharts map): each state is filled by the tier its value falls in; states with no
 * value are "outside footprint". Hovering a state shows its value; hovering a legend entry highlights
 * that tier.
 */
export default function ChoroplethMap({ values, tiers, outside, ariaLabel }) {
  const [activeTier, setActiveTier] = useState(null);

  const states = useMemo(
    () =>
      STATE_NAMES.map((name) => {
        const value = values[name];
        const tier = value == null ? outside : tiers.find((t) => value <= t.max);
        return { name, value, tier };
      }),
    [values, tiers, outside],
  );

  const option = useMemo(() => {
    const surface = cssVar('--color-surface', '#ffffff');
    const byName = new Map(states.map((state) => [state.name, state]));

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
          bottom: 0,
          label: { show: false },
          itemStyle: { areaColor: outside.fill, borderColor: surface, borderWidth: 1 },
          emphasis: { label: { show: false } },
          data: states.map((state) => {
            const dimmed = activeTier && state.tier.key !== activeTier;
            return {
              name: state.name,
              value: state.value,
              itemStyle: { areaColor: state.tier.fill, opacity: dimmed ? 0.3 : 1 },
              emphasis: {
                itemStyle: { areaColor: state.tier.fill, borderColor: cssVar('--color-text', '#323334'), borderWidth: 1.5 },
              },
            };
          }),
        },
      ],
    };
  }, [states, outside, activeTier]);

  return (
    <div className="choropleth">
      <div className="choropleth__plot">
        <EChart option={option} className="choropleth__chart" ariaLabel={ariaLabel} />
      </div>

      <ul className="choropleth__legend">
        {[...tiers, outside].map((tier) => (
          <li
            key={tier.key}
            className={activeTier && activeTier !== tier.key ? 'is-dimmed' : undefined}
            onMouseEnter={() => setActiveTier(tier.key)}
            onMouseLeave={() => setActiveTier(null)}
          >
            <span className="choropleth__swatch" style={{ background: tier.fill, borderColor: tier.border }} />
            {tier.label}
          </li>
        ))}
      </ul>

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
