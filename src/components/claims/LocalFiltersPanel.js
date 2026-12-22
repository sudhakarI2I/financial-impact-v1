import { useState } from 'react';
import Button from '../controls/Button.js';
import SearchInput from '../controls/SearchInput.js';
import FormField, { SelectInput, TextInput } from '../controls/FormField.js';
import DateRangePicker from '../controls/DateRangePicker.js';
import ExportMenu from './ExportMenu.js';
import FilterAltOutlinedIcon from '@mui/icons-material/FilterAltOutlined';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import RefreshIcon from '@mui/icons-material/Refresh';
import { CHEVRON, ICON } from '../controls/iconSizes.js';
import './LocalFiltersPanel.css';

function FilterControl({ field, id, value, onChange }) {
  if (field.type === 'dateRange') return <DateRangePicker id={id} value={value} onChange={onChange} />;
  if (field.type === 'select') return <SelectInput id={id} value={value} options={field.options} onChange={onChange} />;
  return <TextInput id={id} value={value} placeholder={field.placeholder} onChange={onChange} />;
}

/**
 * Search row ("Search anything" + Filters + Export). With the panel open it becomes the "Local Filters"
 * card: a category list on the left and the filter groups (each collapsible) with "Apply Filters" below.
 */
export default function LocalFiltersPanel({
  groups,
  values,
  onValueChange,
  open,
  onOpenChange,
  search,
  onSearchChange,
  onApply,
  onClearAll,
  onExport,
  exportSummary,
}) {
  const [category, setCategory] = useState('all');
  const [collapsedGroups, setCollapsedGroups] = useState({});

  const toolbar = (
    <div className="local-filters__toolbar">
      <SearchInput value={search} onChange={onSearchChange} placeholder="Search anything" />
      <Button icon={<FilterAltOutlinedIcon sx={ICON} />} active={open} onClick={() => onOpenChange(!open)} aria-expanded={open} aria-controls="local-filters-body">
        Filters
      </Button>
      <ExportMenu onExport={onExport} summary={exportSummary} />
    </div>
  );

  if (!open) return toolbar;

  const visibleGroups = category === 'all' ? groups : groups.filter((group) => group.id === category);
  const toggleGroup = (id) => setCollapsedGroups((current) => ({ ...current, [id]: !current[id] }));

  return (
    <section className="local-filters" aria-labelledby="local-filters-title">
      <header className="local-filters__header">
        <h2 className="local-filters__title" id="local-filters-title">
          Local Filters
        </h2>
        <div className="local-filters__header-actions">
          <button type="button" className="link-button local-filters__clear" onClick={onClearAll}>
            <RefreshIcon sx={{ fontSize: 14 }} />
            Clear Filters
          </button>
          <button type="button" className="icon-button local-filters__collapse" onClick={() => onOpenChange(false)} aria-label="Hide filters">
            <KeyboardArrowDownIcon sx={CHEVRON} />
          </button>
        </div>
      </header>

      <div className="local-filters__inner">
        {toolbar}

        <div className="local-filters__body" id="local-filters-body">
          <nav className="local-filters__categories" aria-label="Filter categories">
            {[{ id: 'all', label: 'All' }, ...groups].map((item) => (
              <button
                key={item.id}
                type="button"
                className={`local-filters__category${category === item.id ? ' is-active' : ''}`}
                aria-pressed={category === item.id}
                onClick={() => setCategory(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="local-filters__groups">
            {visibleGroups.map((group) => {
              const collapsed = collapsedGroups[group.id];
              return (
                <section key={group.id} className="filter-group" aria-label={group.label}>
                  <button
                    type="button"
                    className={`filter-group__header${collapsed ? ' is-collapsed' : ''}`}
                    onClick={() => toggleGroup(group.id)}
                    aria-expanded={!collapsed}
                  >
                    <span className="filter-group__title">{group.label}</span>
                    <KeyboardArrowDownIcon className="filter-group__chevron" sx={CHEVRON} />
                  </button>
                  {!collapsed && (
                    <div className="filter-group__fields">
                      {group.fields.map((field) => (
                        <FormField key={field.key} label={field.label}>
                          {(id) => (
                            <FilterControl
                              field={field}
                              id={id}
                              value={values[field.key]}
                              onChange={(value) => onValueChange(field.key, value)}
                            />
                          )}
                        </FormField>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}

            <div className="local-filters__apply">
              <Button variant="primary" onClick={onApply}>
                Apply Filters
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
