import purpleDot from '../../assets/legend/purple.svg';
import pinkDot from '../../assets/legend/pink.svg';
import tealDot from '../../assets/legend/teal.svg';
import orangeDot from '../../assets/legend/orange.svg';
import blueDot from '../../assets/legend/blue.svg';
import navyDot from '../../assets/legend/navy.svg';
import './Legend.css';

// Legend markers exported from Figma, keyed by series colour.
const MARKERS = {
  '#8061bc': purpleDot,
  '#c72887': pinkDot,
  '#15a796': tealDot,
  '#e4780c': orangeDot,
  '#4584ba': blueDot,
  '#0c55b8': navyDot,
};

export default function Legend({ items, className = '' }) {
  return (
    <ul className={`chart-legend ${className}`}>
      {items.map((item) => {
        const marker = item.icon || MARKERS[item.color?.toLowerCase()];
        return (
          <li key={item.key} className="chart-legend__item">
            {marker ? (
              <img src={marker} alt="" width={item.iconSize || 10} height={item.iconSize || 10} />
            ) : (
              <span className="chart-legend__swatch" style={{ background: item.color }} />
            )}
            <span>{item.name}</span>
          </li>
        );
      })}
    </ul>
  );
}
