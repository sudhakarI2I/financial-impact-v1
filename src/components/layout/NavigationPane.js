import { useEffect, useMemo, useRef, useState } from 'react';
import { navigation } from '../../data/dashboardData.js';
import leftStripIcon from '../../assets/icons/left-strip.svg';
import collapseIcon from '../../assets/icons/collapse.svg';
import searchIcon from '../../assets/icons/search.svg';
import caretIcon from '../../assets/icons/caret-down.svg';
import reportIcon from '../../assets/icons/report.svg';
import providerIcon from '../../assets/icons/provider.svg';
import chartIcon from '../../assets/icons/chart.svg';
import pulseIcon from '../../assets/icons/pulse-chart.svg';
import guidesIcon from '../../assets/icons/guides.svg';
import supportIcon from '../../assets/icons/support.svg';
import feedbackIcon from '../../assets/icons/feedback.svg';
import railDashboardIcon from '../../assets/rail/layout-dashboard.svg';
import railChevronIcon from '../../assets/rail/chevron-right.svg';
import railSearchIcon from '../../assets/rail/search.svg';
import railChartIcon from '../../assets/rail/chart-line.svg';
import railFileIcon from '../../assets/rail/file-report.svg';
import './NavigationPane.css';

const ICONS = {
  report: reportIcon,
  provider: providerIcon,
  chart: chartIcon,
  pulse: pulseIcon,
  guides: guidesIcon,
  support: supportIcon,
  feedback: feedbackIcon,
};

// Collapsed-rail icons per nav group (Figma 11:10289). size: 'lg' = 24px icon box, 'sm' = 12/16px glyph.
const RAIL_ICONS = {
  dashboards: { src: railChartIcon, width: 24, size: 'lg' },
  'provider-summary': { src: providerIcon, width: 12, size: 'sm' },
  'claim-summary': { src: railFileIcon, width: 16, size: 'sm' },
  'analytics-summary': { src: pulseIcon, width: 12, size: 'sm' },
};

function matches(label, query) {
  return label.toLowerCase().includes(query.trim().toLowerCase());
}

export default function NavigationPane({ activeItem, onSelect, collapsed, onToggleCollapsed }) {
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState({ dashboards: true });
  const searchRef = useRef(null);
  const focusSearchOnExpand = useRef(false);

  // The rail's search button opens the full pane with the search field focused.
  useEffect(() => {
    if (!collapsed && focusSearchOnExpand.current) {
      focusSearchOnExpand.current = false;
      searchRef.current?.focus();
    }
  }, [collapsed]);

  const groups = useMemo(() => {
    if (!query.trim()) return navigation.groups;
    return navigation.groups
      .map((group) => {
        const children = (group.children || []).filter((child) => matches(child.label, query));
        if (matches(group.label, query) || children.length) {
          return { ...group, children: group.children ? (children.length ? children : group.children) : undefined };
        }
        return null;
      })
      .filter(Boolean);
  }, [query]);

  if (collapsed) {
    // Figma 11:10289 "New side navigation v2.0" (collapsed): a 48px rail, every icon centred in it.
    return (
      <aside className="nav-rail" aria-label="Dashboards navigation">
        <span className="nav-rail__brand" aria-hidden="true">
          <img src={railDashboardIcon} alt="" width="24" height="24" />
        </span>
        <button
          type="button"
          className="nav-rail__expand"
          onClick={onToggleCollapsed}
          aria-label="Expand navigation"
          aria-expanded="false"
          title="Expand navigation"
        >
          <img src={railChevronIcon} alt="" width="24" height="24" />
        </button>

        <ul className="nav-rail__list">
          <li>
            <button
              type="button"
              className="nav-rail__item"
              aria-label="Search"
              title="Search"
              onClick={() => {
                focusSearchOnExpand.current = true;
                onToggleCollapsed();
              }}
            >
              <img src={railSearchIcon} alt="" width="24" height="24" />
            </button>
          </li>
          {navigation.groups.map((group) => {
            const isActive =
              activeItem === group.id || (group.children || []).some((child) => child.id === activeItem);
            const icon = RAIL_ICONS[group.id];
            const handleClick = () => {
              if (group.expandable) {
                // Groups with sub-pages open the full pane so the sub-items are reachable.
                setExpanded((state) => ({ ...state, [group.id]: true }));
                onToggleCollapsed();
              } else {
                onSelect(group.id);
              }
            };
            return (
              <li key={group.id}>
                <button
                  type="button"
                  className={`nav-rail__item nav-rail__item--${icon.size}`}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={group.label}
                  title={group.label}
                  onClick={handleClick}
                >
                  <img src={icon.src} alt="" width={icon.width} height={icon.width} />
                </button>
              </li>
            );
          })}
        </ul>
        <hr className="nav-rail__separator" />
      </aside>
    );
  }

  return (
    <aside className="nav-pane" aria-label="Dashboards navigation">
      <div className="nav-pane__header">
        <img src={leftStripIcon} alt="" width="16" height="16" />
        <h2 className="nav-pane__title">{navigation.title}</h2>
        <button
          type="button"
          className="icon-button nav-pane__toggle"
          onClick={onToggleCollapsed}
          aria-label="Collapse navigation"
          aria-expanded="true"
        >
          <img src={collapseIcon} alt="" width="16" height="16" />
        </button>
      </div>

      <div className="nav-pane__content">
        <div className="nav-pane__search">
          <label className="nav-pane__search-label" htmlFor="nav-search">
            Search
          </label>
          <div className="nav-pane__search-field">
            <img className="nav-pane__search-icon" src={searchIcon} alt="" width="16" height="16" />
            <input
              id="nav-search"
              ref={searchRef}
              type="search"
              placeholder="Search by ID, Provider"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
        </div>

        <ul className="nav-pane__list">
          {groups.map((group) => {
            const isExpanded = query.trim() ? true : Boolean(expanded[group.id]);
            const isActive = activeItem === group.id;
            return (
              <li key={group.id}>
                {group.expandable ? (
                  <button
                    type="button"
                    className="nav-item nav-item--group"
                    aria-expanded={isExpanded}
                    onClick={() => setExpanded((state) => ({ ...state, [group.id]: !state[group.id] }))}
                  >
                    <span className={`nav-item__caret${isExpanded ? '' : ' nav-item__caret--closed'}`}>
                      <img src={caretIcon} alt="" width="12" height="12" />
                    </span>
                    <span className="nav-item__icon">
                      <img src={ICONS[group.icon]} alt="" width="12" height="12" />
                    </span>
                    <span>{group.label}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className={`nav-item${isActive ? ' nav-item--active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => onSelect(group.id)}
                  >
                    <span className="nav-item__icon">
                      <img src={ICONS[group.icon]} alt="" width="12" height="12" />
                    </span>
                    <span>{group.label}</span>
                  </button>
                )}

                {group.children && isExpanded && (
                  <ul className="nav-pane__sublist">
                    {group.children.map((child) => {
                      const childActive = activeItem === child.id;
                      return (
                        <li key={child.id}>
                          <button
                            type="button"
                            className={`nav-item nav-item--sub${childActive ? ' nav-item--active' : ''}`}
                            aria-current={childActive ? 'page' : undefined}
                            onClick={() => onSelect(child.id)}
                          >
                            {child.label}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
          {groups.length === 0 && <li className="nav-pane__empty">No matches</li>}
        </ul>
      </div>

      <div className="nav-pane__footer">
        {navigation.footerLinks.map((link) => (
          <button key={link.id} type="button" className="nav-pane__footer-link">
            <img src={ICONS[link.icon]} alt="" width="16" height="16" />
            <span>{link.label}</span>
          </button>
        ))}
        <p className="nav-pane__version">
          Optum Insights <span>{navigation.version}</span>
        </p>
      </div>
    </aside>
  );
}
