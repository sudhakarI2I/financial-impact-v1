import DataTable from '../common/DataTable.js';
import Checkbox from '../controls/Checkbox.js';
import sortAscendingIcon from '../../assets/icons/sort-ascending.svg';
import sortDescendingIcon from '../../assets/icons/sort-descending.svg';
import './ClaimsTable.css';

const SELECT_WIDTH = 28;
const RECOMMENDATION_CLASS = { Approve: 'is-approve', Hold: 'is-hold', Pending: 'is-pending' };

// Up/down arrows beside the sorted header; the arrow for the current direction is the darker one.
const sortIcon = (direction) => (
  <img
    className="claims-table__sort-icon"
    src={direction === 'descending' ? sortDescendingIcon : sortAscendingIcon}
    alt=""
    width="12"
    height="12"
  />
);

/**
 * Claims grid: the shared DataTable (same table as Financial Impact) in a bordered white frame.
 * Sorted by Claim ID on load; the sorted header shows the up/down arrows. With `selectable`
 * ("Select Specific") a checkbox sits in front of the Claim ID in the header and in every row.
 */
export default function ClaimsTable({ columns, rows, selectable = false, selectedIds, onSelectionChange }) {
  const selectKey = columns[0]?.key;

  // The column holding the checkboxes widens to fit them.
  const tableColumns = selectable
    ? columns.map((col) => (col.key === selectKey ? { ...col, width: col.width + SELECT_WIDTH } : col))
    : columns;

  const allSelected = rows.length > 0 && rows.every((row) => selectedIds.has(row.claimId));
  const toggleAll = (checked) => onSelectionChange(checked ? new Set(rows.map((row) => row.claimId)) : new Set());
  const toggleRow = (id, checked) => {
    const next = new Set(selectedIds);
    if (checked) next.add(id);
    else next.delete(id);
    onSelectionChange(next);
  };

  const renderHeader = (col, label) =>
    selectable && col.key === selectKey ? (
      <>
        <Checkbox className="claims-table__select" checked={allSelected} onChange={toggleAll} label="Select all claims" hideLabel />
        {label}
      </>
    ) : (
      label
    );

  const renderCell = (row, col) => {
    if (col.type === 'action') {
      return (
        <button type="button" className={`claims-table__action ${RECOMMENDATION_CLASS[row[col.key]] || ''}`}>
          {row[col.key]}
        </button>
      );
    }
    if (selectable && col.key === selectKey) {
      return (
        <>
          <Checkbox
            className="claims-table__select"
            checked={selectedIds.has(row.claimId)}
            onChange={(checked) => toggleRow(row.claimId, checked)}
            label={`Select claim ${row.claimId}`}
            hideLabel
          />
          {row[col.key]}
        </>
      );
    }
    return row[col.key];
  };

  return (
    <div className="claims-table__frame">
      <DataTable
        columns={tableColumns}
        rows={rows}
        getRowKey={(row) => row.claimId}
        initialSort={{ key: 'claimId', direction: 'ascending' }}
        sortIcon={sortIcon}
        renderHeader={renderHeader}
        renderCell={renderCell}
        rowClassName={(row) => (selectable && selectedIds.has(row.claimId) ? 'is-selected' : undefined)}
        className="claims-table"
        scrollClassName="claims-table__scroll"
        emptyMessage="No claims match the current search."
      />
    </div>
  );
}
