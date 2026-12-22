import { useId, useState } from 'react';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Button from '../controls/Button.js';
import './ExportMenu.css';

const FORMATS = [
  { id: 'csv', label: 'CSV (.csv)' },
  { id: 'excel', label: 'Excel (.xlsx)' },
];

/**
 * "Export" button with a CSV / Excel choice.
 * summary: what will be downloaded ("3 claims, 2 columns"), shown above the formats.
 */
export default function ExportMenu({ onExport, summary }) {
  const menuId = useId();
  const [anchor, setAnchor] = useState(null);
  const [failed, setFailed] = useState(false);
  const open = Boolean(anchor);

  const choose = async (format) => {
    try {
      await onExport(format);
      setAnchor(null);
    } catch {
      setFailed(true);
    }
  };

  return (
    <>
      <Button
        onClick={(event) => {
          setFailed(false);
          setAnchor(event.currentTarget);
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
      >
        Export
      </Button>
      <Menu
        id={menuId}
        className="export-menu"
        anchorEl={anchor}
        open={open}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        disableScrollLock
      >
        <li className="export-menu__summary" role="presentation">
          {failed ? 'Export failed. Try again.' : `Download ${summary}`}
        </li>
        {FORMATS.map((format) => (
          <MenuItem key={format.id} onClick={() => choose(format.id)}>
            {format.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
