import { NavLink } from 'react-router-dom';
import { navigation } from '../../data/dashboardData.js';
import chevronsIcon from '../../assets/icons/chevrons-left.svg';
import './NavigationPane.css';

/**
 * Side navigation.
 * Expanded (Figma 34:24716): 240px "Payment Integrity" panel with the page links.
 * Collapsed (Figma 34:26550): 40px strip with an expand chevron and a vertical "Navigation" label.
 */
export default function NavigationPane({ collapsed, onToggleCollapsed }) {
  if (collapsed) {
    return (
      <aside className="nav-strip" aria-label={navigation.title}>
        <button type="button" className="nav-strip__toggle" onClick={onToggleCollapsed} aria-expanded="false">
          <img className="nav-strip__icon" src={chevronsIcon} alt="" width="16" height="16" />
          <span className="nav-strip__label">Navigation</span>
        </button>
      </aside>
    );
  }

  return (
    <aside className="nav-pane" aria-label={navigation.title}>
      <button
        type="button"
        className="nav-pane__toggle"
        onClick={onToggleCollapsed}
        aria-label="Collapse navigation"
        aria-expanded="true"
        title="Collapse navigation"
      >
        <img src={chevronsIcon} alt="" width="16" height="16" />
      </button>

      <h2 className="nav-pane__title">{navigation.title}</h2>

      <ul className="nav-pane__list">
        {navigation.items.map((item) => (
          <li key={item.id}>
            <NavLink to={item.path} className={({ isActive }) => `nav-item${isActive ? ' nav-item--active' : ''}`}>
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </aside>
  );
}
