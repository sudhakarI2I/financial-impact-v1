import { sortValue } from '../common/DataTable.js';

const FILE_NAME = 'claims-summary';
const HEADER_FILL = '#f4f6f8';

const headerText = (col) => (Array.isArray(col.label) ? col.label.join(' ') : col.label);

/** Orders two values of a column the way the grid shows them (numbers, dd/mm/yyyy dates or text). */
export function compareClaims(a, b, type) {
  const av = sortValue(a, type);
  const bv = sortValue(b, type);
  if (av === bv) return 0;
  return av < bv ? -1 : 1;
}

/** Applies the grid's sort model, so a download lists the claims in the order on screen. */
export function sortClaims(rows, columns, sortModel) {
  const [sort] = sortModel;
  if (!sort?.sort) return rows;
  const type = columns.find((col) => col.key === sort.field)?.sort;
  const sign = sort.sort === 'desc' ? -1 : 1;
  return [...rows].sort((a, b) => sign * compareClaims(a[sort.field], b[sort.field], type));
}

function downloadCsv(columns, rows) {
  const escape = (value) => `"${String(value).replace(/"/g, '""')}"`;
  const header = columns.map((col) => escape(headerText(col))).join(',');
  const lines = rows.map((row) => columns.map((col) => escape(row[col.key])).join(','));
  const url = URL.createObjectURL(new Blob([[header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${FILE_NAME}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

/* Numbers and dates go in as real Excel values so they sort and filter there; IDs stay text. */
function excelCell(value, type) {
  if (type === 'number') return { value: Number(value), type: Number };
  if (type === 'date') {
    const [day, month, year] = value.split('/').map(Number);
    return { value: new Date(Date.UTC(year, month - 1, day)), type: Date, format: 'dd/mm/yyyy' };
  }
  return { value: String(value), type: String };
}

async function downloadExcel(columns, rows) {
  // Loaded on first use: the Excel writer is only needed once someone picks this format.
  const { default: writeExcelFile } = await import('write-excel-file/browser');
  const header = columns.map((col) => ({ value: headerText(col), type: String, fontWeight: 'bold', backgroundColor: HEADER_FILL }));
  const body = rows.map((row) => columns.map((col) => excelCell(row[col.key], col.sort)));
  // A column is as wide as its longest value.
  const widths = columns.map((col) => ({
    width: Math.max(headerText(col).length, ...rows.map((row) => String(row[col.key]).length)) + 2,
  }));
  await writeExcelFile([header, ...body], { sheet: 'Claims', columns: widths, stickyRowsCount: 1 }).toFile(`${FILE_NAME}.xlsx`);
}

/** Downloads the given rows and columns. format: 'csv' | 'excel'. */
export function exportClaims(format, columns, rows) {
  return format === 'excel' ? downloadExcel(columns, rows) : downloadCsv(columns, rows);
}
