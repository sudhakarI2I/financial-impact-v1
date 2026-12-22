import { useEffect, useRef, useState } from 'react';
import Button from '../controls/Button.js';
import Checkbox from '../controls/Checkbox.js';
import SearchInput from '../controls/SearchInput.js';
import ExportMenu from './ExportMenu.js';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { CHEVRON } from '../controls/iconSizes.js';
import './TableToolbar.css';

/** Row above the claims grid: search, Export and an "Options" menu that shows or hides columns. */
export default function TableToolbar({ search, onSearchChange, onExport, exportSummary, columns, hiddenColumns, onHiddenColumnsChange }) {
  const menuRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onPointer = (event) => {
      if (!menuRef.current?.contains(event.target)) setMenuOpen(false);
    };
    const onKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const toggleColumn = (key, visible) => {
    const next = new Set(hiddenColumns);
    if (visible) next.delete(key);
    else next.add(key);
    onHiddenColumnsChange(next);
  };

  return (
    <div className="table-toolbar">
      <SearchInput value={search} onChange={onSearchChange} placeholder="Search" label="Search claims" />
      <ExportMenu onExport={onExport} summary={exportSummary} />
      <div className="table-toolbar__menu" ref={menuRef}>
        <Button iconAfter={<KeyboardArrowDownIcon sx={CHEVRON} />} onClick={() => setMenuOpen((value) => !value)} aria-haspopup="true" aria-expanded={menuOpen}>
          Options
        </Button>
        {menuOpen && (
          <div className="table-toolbar__popover" role="group" aria-label="Visible columns">
            <p className="table-toolbar__popover-title">Columns</p>
            {columns.map((col) => (
              <Checkbox
                key={col.key}
                checked={!hiddenColumns.has(col.key)}
                onChange={(checked) => toggleColumn(col.key, checked)}
                label={Array.isArray(col.label) ? col.label.join(' ') : col.label}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
