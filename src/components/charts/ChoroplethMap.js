import { useMemo, useRef, useState } from 'react';
import { geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import usStates from 'us-atlas/states-albers-10m.json';
import './ChoroplethMap.css';

// us-atlas ships the states already projected (Albers USA, Alaska and Hawaii inset) into a 975x610 box.
const VIEW_WIDTH = 975;
const VIEW_HEIGHT = 610;
const path = geoPath();
const STATES = feature(usStates, usStates.objects.states).features.map((state) => ({
  name: state.properties.name,
  d: path(state),
}));

function formatMillions(value) {
  return `$${value.toFixed(1)}M`;
}

/**
 * US choropleth: each state is filled by the tier its value falls in; states with no value are
 * "outside footprint". Hovering or focusing a state shows its value; hovering a legend entry
 * highlights that tier.
 */
export default function ChoroplethMap({ values, tiers, outside, ariaLabel }) {
  const wrapRef = useRef(null);
  const [hover, setHover] = useState(null); // { name, x, y }
  const [activeTier, setActiveTier] = useState(null);

  const states = useMemo(
    () =>
      STATES.map((state) => {
        const value = values[state.name];
        const tier = value == null ? outside : tiers.find((t) => value <= t.max);
        return { ...state, value, tier };
      }),
    [values, tiers, outside],
  );

  const hovered = hover && states.find((s) => s.name === hover.name);

  function showAt(name, clientX, clientY) {
    const box = wrapRef.current.getBoundingClientRect();
    setHover({ name, x: clientX - box.left, y: clientY - box.top });
  }

  function showAtElement(name, element) {
    const r = element.getBoundingClientRect();
    showAt(name, r.left + r.width / 2, r.top + r.height / 2);
  }

  // The hovered state is drawn again on top so its outline is not hidden by neighbours.
  const ranked = [...states.filter((s) => s.tier.key !== activeTier), ...states.filter((s) => s.tier.key === activeTier)];

  return (
    <div className="choropleth">
      <div className="choropleth__plot" ref={wrapRef}>
        <svg
          className="choropleth__svg"
          viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
          role="img"
          aria-label={ariaLabel}
          onMouseLeave={() => setHover(null)}
        >
          {ranked.map((state) => {
            const dimmed = activeTier && state.tier.key !== activeTier;
            const inFootprint = state.value != null;
            return (
              <path
                key={state.name}
                d={state.d}
                fill={state.tier.fill}
                className={`choropleth__state${dimmed ? ' choropleth__state--dimmed' : ''}`}
                tabIndex={inFootprint ? 0 : undefined}
                aria-label={inFootprint ? `${state.name}: ${formatMillions(state.value)}` : undefined}
                onMouseMove={(event) => showAt(state.name, event.clientX, event.clientY)}
                onFocus={(event) => showAtElement(state.name, event.currentTarget)}
                onBlur={() => setHover(null)}
              />
            );
          })}
          {hovered && <path d={hovered.d} className="choropleth__outline" aria-hidden="true" />}
        </svg>

        {hovered && (
          <div className="choropleth__tooltip" style={{ left: hover.x, top: hover.y - 12 }} role="presentation">
            <p className="choropleth__tooltip-title">{hovered.name}</p>
            <p className="choropleth__tooltip-row">
              <span className="choropleth__swatch choropleth__swatch--small" style={{ background: hovered.tier.fill }} />
              {hovered.value != null ? (
                <>
                  <strong>{formatMillions(hovered.value)}</strong>&nbsp;savings
                </>
              ) : (
                outside.label
              )}
            </p>
          </div>
        )}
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
