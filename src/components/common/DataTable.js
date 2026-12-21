import { useMemo, useState } from 'react';
import './DataTable.css';

/**
 * Sortable table shared by the Financial Impact "Savings by Analytics" card and the Claims Summary grid.
 *
 * columns: { key, label, width, align: 'left' | 'center', sort?: 'text' | 'number' | 'money' | 'date', sortable?: false }
 *   label may be [line1, line2] for a two-line header. Dates sort as dd/mm/yyyy.
 * rows: array of objects keyed by column key.
 * getRowKey(row): stable key for each row.
 * minWidth: table width below which it scrolls sideways (defaults to the sum of the column widths).
 * initialSort: { key, direction: 'ascending' | 'descending' } or null.
 * sortIcon(direction): returns the element shown beside the sorted header; without it the header gets a ▲ / ▼ marker.
 * renderCell(row, col) / renderHeader(col, label): optional overrides for a cell's or header's content.
 * rowClassName(row), className, scrollClassName, emptyMessage: optional.
 */

export function sortValue(value, type) {
  if (type === 'money' || type === 'number') return parseFloat(String(value).replace(/[$,%M]/g, ''));
  if (type === 'date') {
    const [day, month, year] = String(value).split('/').map(Number);
    return new Date(year, month - 1, day).getTime();
  }
  return String(value).toLowerCase();
}

function HeaderLabel({ label }) {
  if (Array.isArray(label)) {
    return (
      <>
        {label[0]}
        <br />
        {label[1]}
      </>
    );
  }
  return label;
}

export default function DataTable({
  columns,
  rows,
  getRowKey,
  minWidth,
  initialSort = null,
  sortIcon,
  renderCell,
  renderHeader,
  rowClassName,
  className = '',
  scrollClassName = '',
  emptyMessage,
}) {
  const [sort, setSort] = useState(initialSort || { key: null, direction: 'ascending' });

  const sortedRows = useMemo(() => {
    if (!sort.key) return rows;
    const column = columns.find((col) => col.key === sort.key);
    const type = column?.sort || 'text';
    const sorted = [...rows].sort((a, b) => {
      const av = sortValue(a[sort.key], type);
      const bv = sortValue(b[sort.key], type);
      if (av < bv) return -1;
      if (av > bv) return 1;
      return 0;
    });
    return sort.direction === 'ascending' ? sorted : sorted.reverse();
  }, [columns, rows, sort]);

  const toggleSort = (key) => {
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === 'ascending' ? 'descending' : 'ascending' }
        : { key, direction: 'ascending' },
    );
  };

  const tableWidth = minWidth ?? columns.reduce((total, col) => total + col.width, 0);
  const tableClasses = ['data-table', sortIcon ? 'data-table--icon-sort' : '', className].filter(Boolean).join(' ');

  return (
    <div className={`data-table__scroll ${scrollClassName}`.trim()}>
      <table className={tableClasses} style={{ minWidth: tableWidth }}>
        <colgroup>
          {columns.map((col) => (
            <col key={col.key} style={{ width: col.width }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {columns.map((col) => {
              const sorted = sort.key === col.key;
              const label =
                col.sortable === false ? (
                  <HeaderLabel label={col.label} />
                ) : (
                  <button type="button" onClick={() => toggleSort(col.key)}>
                    <HeaderLabel label={col.label} />
                    {sorted && sortIcon?.(sort.direction)}
                  </button>
                );
              return (
                <th
                  key={col.key}
                  scope="col"
                  className={`is-${col.align || 'left'}`}
                  aria-sort={col.sortable === false ? undefined : sorted ? sort.direction : 'none'}
                >
                  {renderHeader ? renderHeader(col, label) : label}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sortedRows.map((row) => (
            <tr key={getRowKey(row)} className={rowClassName?.(row)}>
              {columns.map((col) => (
                <td key={col.key} className={`is-${col.align || 'left'}${col.strong ? ' is-strong' : ''}`}>
                  {renderCell ? renderCell(row, col) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
          {sortedRows.length === 0 && emptyMessage && (
            <tr>
              <td className="data-table__empty" colSpan={columns.length}>
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
