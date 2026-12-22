import { useMemo } from 'react';
import { DataGrid, GRID_CHECKBOX_SELECTION_COL_DEF } from '@mui/x-data-grid';
import Checkbox from '@mui/material/Checkbox';
import SvgIcon from '@mui/material/SvgIcon';
import { compareClaims } from './exportClaims.js';
import './ClaimsTable.css';

const RECOMMENDATION_CLASS = { Approve: 'is-approve', Hold: 'is-hold', Pending: 'is-pending' };
// Tick boxes in front of each claim (and "select all") in Select Specific. Set to true to bring them back.
const ROW_TICK_BOXES = false;

const COLUMN_BOX_WIDTH = 26; // Room for the tick box in front of a column's label.
const FREE_PAGE_LIMIT = 100; // The MIT DataGrid shows at most 100 rows a page.

// Figma's up/down arrow pair, which MUI has no icon for. The arrow for the current direction is the darker one.
function SortArrows({ direction }) {
  const [up, down] = direction === 'desc' ? ['#929496', '#323334'] : ['#323334', '#929496'];
  return (
    <SvgIcon viewBox="0 0 12 12" sx={{ fontSize: 12, fill: 'none', strokeWidth: 1.1, strokeLinecap: 'round', strokeLinejoin: 'round' }}>
      <path d="M3.5 10V2M3.5 2L1.5 4M3.5 2L5.5 4" stroke={up} />
      <path d="M8.5 2V10M8.5 10L6.5 8M8.5 10L10.5 8" stroke={down} />
    </SvgIcon>
  );
}

const slots = {
  columnSortedAscendingIcon: () => <SortArrows direction="asc" />,
  columnSortedDescendingIcon: () => <SortArrows direction="desc" />,
  columnUnsortedIcon: null,
};

// The tick boxes sit right in front of the Claim ID.
const checkboxColumn = { ...GRID_CHECKBOX_SELECTION_COL_DEF, width: 25, minWidth: 25, maxWidth: 25 };

function HeaderLabel({ label }) {
  if (!Array.isArray(label)) return <span className="claims-table__label">{label}</span>;
  return (
    <span className="claims-table__label claims-table__two-line">
      {label[0]}
      <br />
      {label[1]}
    </span>
  );
}

// Clicking a header sorts it, so clicks and key presses on the tick box must not reach the header.
const stop = (event) => event.stopPropagation();

function ColumnPicker({ name, checked, onChange }) {
  return (
    <Checkbox
      className="claims-table__column-box"
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
      onClick={stop}
      onKeyDown={stop}
      title={`Export the ${name} column`}
      slotProps={{ input: { 'aria-label': `Export the ${name} column` } }}
      disableRipple
    />
  );
}

/** picker: { checked, onChange } puts a tick box in the column's header; null leaves it out. */
function toGridColumn(col, picker) {
  const align = col.align || 'left';
  const name = Array.isArray(col.label) ? col.label.join(' ') : col.label;
  const width = col.width + (picker ? COLUMN_BOX_WIDTH : 0);
  return {
    field: col.key,
    headerName: name,
    // Columns keep their Figma width and only stretch when hiding others leaves spare room.
    minWidth: width,
    flex: width,
    align,
    headerAlign: align,
    cellClassName: [col.strong && 'is-strong', picker?.checked && 'is-picked'].filter(Boolean).join(' '),
    sortable: col.sortable !== false,
    sortComparator: (a, b) => compareClaims(a, b, col.sort),
    renderHeader: () => (
      <>
        {picker && <ColumnPicker name={name} {...picker} />}
        <HeaderLabel label={col.label} />
      </>
    ),
    renderCell:
      col.type === 'action'
        ? ({ value }) => (
            <button type="button" className={`claims-table__action ${RECOMMENDATION_CLASS[value] || ''}`}>
              {value}
            </button>
          )
        : undefined,
  };
}

/**
 * Claims grid on the free MUI DataGrid, styled to the Figma table.
 * With `selectable` ("Select Specific") every column header gets a tick box; ROW_TICK_BOXES adds them to the rows too.
 * The page holds the ticked rows, the ticked columns and the sort, because Export needs them.
 */
export default function ClaimsTable({
  columns,
  rows,
  selectable = false,
  selectedIds,
  onSelectionChange,
  selectedColumns,
  onSelectedColumnsChange,
  sortModel,
  onSortModelChange,
}) {
  const gridColumns = useMemo(() => {
    if (!selectable) return columns.map((col) => toGridColumn(col, null));
    const toggle = (key, checked) => {
      const next = new Set(selectedColumns);
      if (checked) next.add(key);
      else next.delete(key);
      onSelectedColumnsChange(next);
    };
    const list = columns.map((col) =>
      toGridColumn(col, { checked: selectedColumns.has(col.key), onChange: (checked) => toggle(col.key, checked) }),
    );
    return ROW_TICK_BOXES ? [checkboxColumn, ...list] : list;
  }, [columns, selectable, selectedColumns, onSelectedColumnsChange]);

  const selectionModel = useMemo(() => ({ type: 'include', ids: selectedIds }), [selectedIds]);

  return (
    <div className="claims-table__frame">
      <DataGrid
        className="claims-table"
        aria-label="Claims"
        columns={gridColumns}
        rows={rows}
        getRowId={(row) => row.claimId}
        slots={slots}
        sortModel={sortModel}
        onSortModelChange={onSortModelChange}
        sortingOrder={['asc', 'desc']}
        checkboxSelection={ROW_TICK_BOXES && selectable}
        rowSelectionModel={selectionModel}
        onRowSelectionModelChange={(model) => onSelectionChange(new Set(model.ids))}
        disableRowSelectionExcludeModel
        disableRowSelectionOnClick
        keepNonExistentRowsSelected
        disableColumnMenu
        disableColumnFilter
        disableColumnResize
        getRowHeight={() => 'auto'}
        getEstimatedRowHeight={() => 59}
        columnHeaderHeight={58}
        hideFooter={rows.length <= FREE_PAGE_LIMIT}
        localeText={{ noRowsLabel: 'No claims match the current search.' }}
      />
    </div>
  );
}
