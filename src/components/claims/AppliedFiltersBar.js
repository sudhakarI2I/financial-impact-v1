import { useState } from 'react';
import Button from '../controls/Button.js';
import FilterAltOutlinedIcon from '@mui/icons-material/FilterAltOutlined';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import CloseIcon from '@mui/icons-material/Close';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { chipText, chipTitle, isFilterSet } from './filterUtils.js';
import { CHEVRON, ICON } from '../controls/iconSizes.js';
import './AppliedFiltersBar.css';

/**
 * "21 Filters applied" bar. Collapsed it is a single cyan strip; expanded it lists the applied filters as
 * removable chips, grouped, with category tabs, "Modify" (opens the filter panel) and a "Clear" per group.
 * The page controls `expanded` so applying filters can open the list and "Modify" can keep it open.
 */
export default function AppliedFiltersBar({ groups, values, expanded, onExpandedChange, onRemove, onClearGroup, onModify }) {
  const [tab, setTab] = useState('all');

  const appliedGroups = groups
    .map((group) => ({ ...group, fields: group.fields.filter((field) => isFilterSet(values[field.key])) }))
    .filter((group) => group.fields.length > 0);
  const count = appliedGroups.reduce((total, group) => total + group.fields.length, 0);

  if (count === 0) return null;

  const visibleGroups = tab === 'all' ? appliedGroups : appliedGroups.filter((group) => group.id === tab);

  return (
    <section className={`applied-filters${expanded ? ' is-expanded' : ''}`} aria-label="Applied filters">
      <button
        type="button"
        className="applied-filters__bar"
        onClick={() => onExpandedChange(!expanded)}
        aria-expanded={expanded}
        aria-controls="applied-filters-body"
      >
        <FilterAltOutlinedIcon sx={ICON} />
        <span className="applied-filters__count">
          {count} {count === 1 ? 'Filter' : 'Filters'} applied
        </span>
        <KeyboardArrowDownIcon className="applied-filters__chevron" sx={CHEVRON} />
      </button>

      {expanded && (
        <div className="applied-filters__body" id="applied-filters-body">
          <div className="applied-filters__tabs-row">
            <div className="applied-filters__tabs" role="tablist" aria-label="Filter categories">
              {[{ id: 'all', label: 'All' }, ...groups].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.id}
                  className={`applied-filters__tab${tab === item.id ? ' is-active' : ''}`}
                  onClick={() => setTab(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <Button variant="subtle" icon={<EditOutlinedIcon sx={{ fontSize: 16 }} />} onClick={onModify}>
              Modify
            </Button>
          </div>

          {visibleGroups.map((group) => (
            <div key={group.id} className="applied-filters__group">
              <div className="applied-filters__group-header">
                <h3 className="applied-filters__group-title">{group.label}</h3>
                <button type="button" className="link-button applied-filters__clear" onClick={() => onClearGroup(group.id)}>
                  Clear
                </button>
              </div>
              <ul className="applied-filters__chips">
                {group.fields.map((field) => (
                  <li key={field.key} className="filter-chip" title={chipTitle(field, values[field.key])}>
                    <span>{chipText(field, values[field.key])}</span>
                    <button
                      type="button"
                      className="filter-chip__remove"
                      onClick={() => onRemove(field.key)}
                      aria-label={`Remove ${field.chipLabel || field.label} filter`}
                    >
                      <CloseIcon sx={{ fontSize: 12 }} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {visibleGroups.length === 0 && <p className="applied-filters__empty">No filters applied in this category.</p>}
        </div>
      )}
    </section>
  );
}
