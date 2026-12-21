// Mock data for the Claims Summary page, taken from the Figma screenshots.
// Replace with API data when the backend is wired up.

export const claimsPageInfo = {
  title: 'Claims Summary',
  lastRefresh: '12 hours ago',
  totalClaims: 685854,
};

/* ---------------------------------------------------------------- Filters */

const DEFAULT_RANGE = { start: '2025-07-01', end: '2026-06-01' };

const options = (...values) => values.map((value) => ({ value, label: value }));

/**
 * Filter groups in the order the design shows them. Field types:
 *   dateRange — start/end date picker, value { start, end } (ISO yyyy-mm-dd)
 *   select    — single-choice dropdown, value string
 *   text      — free-text input, value string
 * `chipLabel` overrides `label` in the applied-filters chips where the design spells it differently.
 */
export const filterGroups = [
  {
    id: 'dates',
    label: 'Dates',
    fields: [
      { key: 'optumReceiptDate', label: 'Optum Receipt Date', type: 'dateRange' },
      { key: 'adjudicationDate', label: 'Adjudication Date', type: 'dateRange' },
      { key: 'dateOfService', label: 'Date of Service', type: 'dateRange' },
      { key: 'caseClosureDate', label: 'Case closure Date', chipLabel: 'Case Closure Date', type: 'dateRange' },
      { key: 'transactionDate', label: 'Transaction Date', type: 'dateRange' },
    ],
  },
  {
    id: 'provider',
    label: 'Provider',
    fields: [
      { key: 'providerType', label: 'Provider Type', type: 'select', options: options('ABC', 'Facility', 'Professional', 'Ancillary') },
      { key: 'providerNpi', label: 'Provider NPI', type: 'select', options: options('ABC', '6898109285', '5875545624', '8465891876') },
      { key: 'providerTin', label: 'Provider TIN', type: 'select', options: options('123', '15-9667046', '21-8667046', '55-9667046') },
      { key: 'providerName', label: 'Provider Name', type: 'select', options: options('ABC', 'Cardiac Care Center K', 'Riverside Clinic O', 'Westside Hospital B') },
      { key: 'revenueCode', label: 'Revenue Code', type: 'select', options: options('ABC', '0120', '0250', '0450') },
    ],
  },
  {
    id: 'claim',
    label: 'Claim',
    fields: [
      { key: 'claimId', label: 'Claim ID', type: 'select', options: options('ABC1234', 'CLM1000017', 'CLM1000018', 'CLM1000019') },
      { key: 'claimType', label: 'Claim Type', type: 'select', options: options('All Claim Types', 'Inpatient', 'Outpatient') },
      { key: 'recommendationPhase', label: 'Recommendation Phase', type: 'text', placeholder: 'ABC' },
      { key: 'recommendationStatus', label: 'Recommendation Status', type: 'text', placeholder: 'ABC' },
      { key: 'analyticId', label: 'Analytic ID', type: 'text', placeholder: 'ABC' },
    ],
  },
  {
    id: 'piService',
    label: 'PI Service',
    fields: [
      { key: 'piService', label: 'PI Service', type: 'text', placeholder: 'ABC' },
      { key: 'claimAuditPhase', label: 'Claim Audit Phase', type: 'text', placeholder: 'ABC' },
      { key: 'savingsType', label: 'Savings Type', type: 'select', options: options('All', 'Cost Avoidance', 'Recovery') },
      { key: 'market', label: 'Market', type: 'select', options: options('All Providers', 'Michigan', 'Ohio', 'Indiana') },
      { key: 'lob', label: 'LOB', type: 'select', options: options('All Services', 'Commercial', 'Medicare', 'Medicaid') },
      { key: 'fundingType', label: 'Funding Type', type: 'select', options: options('Type 1', 'Type 2', 'Type 3') },
    ],
  },
];

/** Values the design shows on load — every one of the 21 filters is set ("21 Filters applied"). */
export const initialFilterValues = {
  optumReceiptDate: DEFAULT_RANGE,
  adjudicationDate: DEFAULT_RANGE,
  dateOfService: DEFAULT_RANGE,
  caseClosureDate: DEFAULT_RANGE,
  transactionDate: DEFAULT_RANGE,
  providerType: 'ABC',
  providerNpi: 'ABC',
  providerTin: '123',
  providerName: 'ABC',
  revenueCode: 'ABC',
  claimId: 'ABC1234',
  claimType: 'All Claim Types',
  recommendationPhase: 'ABC',
  recommendationStatus: 'ABC',
  analyticId: 'ABC',
  piService: 'ABC',
  claimAuditPhase: 'ABC',
  savingsType: 'All',
  market: 'All Providers',
  lob: 'All Services',
  fundingType: 'Type 1',
};

/* ------------------------------------------------------------------ Table */

export const claimsColumns = [
  { key: 'claimId', label: 'Claim ID', width: 100 },
  { key: 'line', label: 'Line', width: 44, align: 'center', sort: 'number' },
  { key: 'lob', label: 'LOB', width: 88, align: 'center', strong: true },
  { key: 'claimType', label: 'Claim Type', width: 86 },
  { key: 'tob', label: 'TOB', width: 44, sort: 'number' },
  { key: 'pos', label: 'POS', width: 44, sort: 'number' },
  { key: 'payToTaxId', label: 'Pay to TAX ID', width: 100 },
  { key: 'providerId', label: 'Provider ID', width: 86 },
  { key: 'providerName', label: 'Provider Name', width: 128 },
  { key: 'treatingNpi', label: 'Treating NPI', width: 96 },
  { key: 'recipientId', label: 'Recipient ID', width: 96 },
  { key: 'recipientName', label: 'Recipient Name', width: 130, align: 'center' },
  { key: 'dateOfService', label: 'Date of Service', width: 100, sort: 'date' },
  { key: 'service', label: 'Service', width: 132, align: 'center' },
  { key: 'recommendation', label: ['Initial', 'Recommendation'], width: 112, align: 'center', type: 'action', sortable: false },
];

// The ten rows shown in the design.
const designRows = [
  ['CLM1000017', 'Outpatient', 111, 11, '15-9667046', 'PRV12775', 'Specialty Physicians PC T', '6898109285', 'MBR835110', 'John Smith', '14/11/2026', '1st pass Editing', 'Approve'],
  ['CLM1000018', 'Inpatient', 131, 23, '21-8667046', 'PRV25324', 'Cardiac Care Center K', '5875545624', 'MBR281995', 'William Rodriguez', '30/09/2026', 'COC Analyzer - Facility', 'Approve'],
  ['CLM1000019', 'Outpatient', 121, 23, '55-9667046', 'PRV16358', 'Riverside Clinic O', '8465891876', 'MBR361658', 'Mary Johnson', '06/09/2026', 'Post-Pay COB', 'Approve'],
  ['CLM1000020', 'Outpatient', 221, 11, '34-3095791', 'PRV26901', 'Westside Hospital B', '6291310186', 'MBR915114', 'John Smith', '20/10/2026', 'Specialty RX Analytic Suite', 'Approve'],
  ['CLM1000021', 'Inpatient', 831, 21, '17-8104739', 'PRV13916', 'St. Mary Medical Center Q', '3814376525', 'MBR414268', 'David Anderson', '21/10/2026', 'Credit Balance', 'Approve'],
  ['CLM1000022', 'Outpatient', 211, 23, '31-3848954', 'PRV26352', 'Regional Health System Y', '4860580122', 'MBR106572', 'David Anderson', '28/11/2026', 'Post-Pay COB', 'Hold'],
  ['CLM1000023', 'Inpatient', 131, 22, '54-8265282', 'PRV27192', 'Midwest Medical Group G', '6697419703', 'MBR677284', 'Robert Williams', '14/09/2026', 'Specialty RX Analytic Suite', 'Approve'],
  ['CLM1000024', 'Inpatient', 111, 21, '99-4505299', 'PRV23151', 'Memorial Hospital V', '4145336666', 'MBR794964', 'John Smith', '02/09/2026', 'Pre-Pay Claim Validation (PPCV)', 'Pending'],
  ['CLM1000025', 'Inpatient', 221, 22, '61-3370750', 'PRV33794', 'Coastal Medical Associates E', '1342069785', 'MBR760088', 'Robert Williams', '14/10/2026', 'Recovery', 'Approve'],
  ['CLM1000026', 'Outpatient', 122, 22, '10-7332317', 'PRV20917', 'City General Hospital X', '9607609277', 'MBR687227', 'Sarah Taylor', '12/12/2026', 'Credit Balance', 'Approve'],
];

const toRow = ([claimId, claimType, tob, pos, payToTaxId, providerId, providerName, treatingNpi, recipientId, recipientName, dateOfService, service, recommendation]) => ({
  claimId, line: 1, lob: 'Commercial', claimType, tob, pos, payToTaxId, providerId, providerName, treatingNpi, recipientId, recipientName, dateOfService, service, recommendation,
});

// Further rows are cycled from the design rows (new IDs) so the table scrolls like a live result set.
function buildRows(count) {
  const rows = designRows.map(toRow);
  for (let i = designRows.length; i < count; i += 1) {
    const source = rows[i % designRows.length];
    const shift = Math.floor(i / designRows.length);
    rows.push({
      ...source,
      claimId: `CLM${1000017 + i}`,
      providerId: `PRV${String(10000 + ((Number(source.providerId.slice(3)) * 7 + shift * 131) % 90000))}`,
      recipientId: `MBR${String(100000 + ((Number(source.recipientId.slice(3)) * 3 + shift * 977) % 900000))}`,
      recommendation: ['Approve', 'Approve', 'Hold', 'Approve', 'Pending'][(i + shift) % 5],
    });
  }
  return rows;
}

export const claimsRows = buildRows(40);
