import { useMemo, useRef, useState } from 'react';
import PageHeader from '../components/dashboard/PageHeader.js';
import LocalFiltersPanel from '../components/claims/LocalFiltersPanel.js';
import AppliedFiltersBar from '../components/claims/AppliedFiltersBar.js';
import TableToolbar from '../components/claims/TableToolbar.js';
import ClaimsTable from '../components/claims/ClaimsTable.js';
import Checkbox from '../components/controls/Checkbox.js';
import { emptyValue } from '../components/claims/filterUtils.js';
import { exportClaims, sortClaims } from '../components/claims/exportClaims.js';
import { claimsPageInfo, filterGroups, initialFilterValues, claimsColumns, claimsRows } from '../data/claimsSummaryData.js';
import './ClaimsSummaryPage.css';

const numberFormat = new Intl.NumberFormat('en-US');
const allFields = filterGroups.flatMap((group) => group.fields);

// Filters the mock rows can answer. The rest only drive the chips until the API is wired up.
const CLAIM_TYPES = ['Inpatient', 'Outpatient'];
const LOBS = ['Commercial', 'Medicare', 'Medicaid'];

function matchesSearch(row, term) {
  if (!term) return true;
  const needle = term.trim().toLowerCase();
  return Object.values(row).some((value) => String(value).toLowerCase().includes(needle));
}

export default function ClaimsSummaryPage() {
  const filtersRef = useRef(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [appliedOpen, setAppliedOpen] = useState(false);
  const [draftFilters, setDraftFilters] = useState(initialFilterValues);
  const [appliedFilters, setAppliedFilters] = useState(initialFilterValues);
  const [globalSearch, setGlobalSearch] = useState('');
  const [tableSearch, setTableSearch] = useState('');
  const [hiddenColumns, setHiddenColumns] = useState(() => new Set());
  const [selectSpecific, setSelectSpecific] = useState(false);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [selectedColumns, setSelectedColumns] = useState(() => new Set());
  const [sortModel, setSortModel] = useState([{ field: 'claimId', sort: 'asc' }]);

  const visibleColumns = claimsColumns.filter((col) => !hiddenColumns.has(col.key));

  const rows = useMemo(() => {
    const { claimType, lob } = appliedFilters;
    return claimsRows.filter(
      (row) =>
        (!CLAIM_TYPES.includes(claimType) || row.claimType === claimType) &&
        (!LOBS.includes(lob) || row.lob === lob) &&
        matchesSearch(row, globalSearch) &&
        matchesSearch(row, tableSearch),
    );
  }, [appliedFilters, globalSearch, tableSearch]);

  const narrowed = rows.length !== claimsRows.length;
  const showing = narrowed ? rows.length : claimsPageInfo.totalClaims;

  // Clearing a filter takes it out of both the applied set and the panel's working copy.
  const clearKeys = (keys) => {
    const cleared = Object.fromEntries(keys.map((key) => [key, emptyValue(allFields.find((field) => field.key === key))]));
    setAppliedFilters((current) => ({ ...current, ...cleared }));
    setDraftFilters((current) => ({ ...current, ...cleared }));
  };

  // The table search row hides with the panel, so its search is cleared rather than left active out of sight.
  const closeFilters = () => {
    setFiltersOpen(false);
    setTableSearch('');
  };

  // Apply closes the panel and lists the chosen filters under the search row.
  const applyFilters = () => {
    setAppliedFilters(draftFilters);
    closeFilters();
    setAppliedOpen(true);
  };

  // Modify reopens the panel with the applied filters still listed beneath it.
  const openFilters = () => {
    setDraftFilters(appliedFilters);
    setFiltersOpen(true);
    setAppliedOpen(true);
    requestAnimationFrame(() => filtersRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  // Export covers the ticked claims (including any the current search hides) and the ticked columns.
  // With no claims ticked it takes every claim shown; with no columns ticked, every visible column.
  const tickedRows = claimsRows.filter((row) => selectedIds.has(row.claimId));
  const tickedColumns = visibleColumns.filter((col) => selectedColumns.has(col.key));
  const exportRows = tickedRows.length ? tickedRows : rows;
  const exportColumns = tickedColumns.length ? tickedColumns : visibleColumns;
  const plural = (count, word) => `${numberFormat.format(count)} ${word}${count === 1 ? '' : 's'}`;
  const exportSummary = `${plural(exportRows.length, 'claim')}, ${plural(exportColumns.length, 'column')}`;
  const handleExport = (format) => exportClaims(format, exportColumns, sortClaims(exportRows, claimsColumns, sortModel));

  return (
    <div className="claims-summary">
      <PageHeader title={claimsPageInfo.title} lastRefresh={claimsPageInfo.lastRefresh} />

      <div className={`claims-summary__filters${filtersOpen ? ' is-open' : ''}`} ref={filtersRef}>
        <LocalFiltersPanel
          groups={filterGroups}
          values={draftFilters}
          onValueChange={(key, value) => setDraftFilters((current) => ({ ...current, [key]: value }))}
          open={filtersOpen}
          onOpenChange={(open) => (open ? setFiltersOpen(true) : closeFilters())}
          search={globalSearch}
          onSearchChange={setGlobalSearch}
          onApply={applyFilters}
          onClearAll={() => clearKeys(allFields.map((field) => field.key))}
          onExport={handleExport}
          exportSummary={exportSummary}
        />

        <AppliedFiltersBar
          groups={filterGroups}
          values={appliedFilters}
          expanded={appliedOpen}
          onExpandedChange={setAppliedOpen}
          onRemove={(key) => clearKeys([key])}
          onClearGroup={(groupId) => clearKeys(filterGroups.find((group) => group.id === groupId).fields.map((field) => field.key))}
          onModify={openFilters}
        />
      </div>

      <section className="claims-summary__results" aria-label="Claims">
        {/* The design shows the table's own search row only while the filter panel is open. */}
        {filtersOpen && (
          <TableToolbar
            search={tableSearch}
            onSearchChange={setTableSearch}
            onExport={handleExport}
            exportSummary={exportSummary}
            columns={claimsColumns}
            hiddenColumns={hiddenColumns}
            onHiddenColumnsChange={setHiddenColumns}
          />
        )}

        <div className="claims-summary__meta">
          <p className="claims-summary__count" aria-live="polite">
            Showing <strong>{numberFormat.format(showing)}</strong> Claims of <strong>{numberFormat.format(claimsPageInfo.totalClaims)}</strong> Total
          </p>
          <Checkbox
            checked={selectSpecific}
            onChange={(checked) => {
              setSelectSpecific(checked);
              if (!checked) {
                setSelectedIds(new Set());
                setSelectedColumns(new Set());
              }
            }}
            label="Select Specific"
          />
        </div>

        <ClaimsTable
          columns={visibleColumns}
          rows={rows}
          selectable={selectSpecific}
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
          selectedColumns={selectedColumns}
          onSelectedColumnsChange={setSelectedColumns}
          sortModel={sortModel}
          onSortModelChange={setSortModel}
        />
      </section>
    </div>
  );
}
