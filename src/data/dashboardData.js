// Mock data for the Financial Impact dashboard, taken from the Figma design.
// Replace with API data when the backend is wired up.

export const COLORS = {
  teal: '#15a796',
  pink: '#c72887',
  purple: '#8061bc',
  orange: '#e4780c',
  blue: '#4584ba',
  navy: '#0c55b8',
  // Softer "dataviz" palette used by single-series bar and donut charts.
  vizTeal: '#3aa08f',
  vizPink: '#c44e90',
  vizPurple: '#8061bc',
  vizPurpleDark: '#765ca9',
  vizOrange: '#de8439',
  vizBlue: '#4584ba',
  vizRed: '#a32a2e',
  infoBlue: '#126ecf',
};

export const pageInfo = {
  title: 'Financial Impact',
  lastRefresh: '12 hours ago',
};

export const financialOverview = [
  { id: 'allowed', title: 'Total Allowed Amount', value: '$1.24B', change: '6.8%', caption: 'vs. last period' },
  { id: 'paid', title: 'Total Paid Amount', value: '360.1M', change: '6.8%', caption: 'vs. last period' },
  { id: 'savings', title: 'Total Savings', value: '$3.8M', change: '6.8%', caption: 'of Total Paid Amount' },
  { id: 'prepay', title: 'Prepay Savings', value: '$0', change: '0%', caption: 'vs. last period' },
  { id: 'postpay', title: 'Postpay Savings', value: '$0', change: '0%', caption: 'vs. last period', sparkline: 'alt' },
];

export const utilizationImpact = [
  { id: 'claims', title: 'Total Claims Received', value: '1.2B', sparkline: 'util' },
  { id: 'claimLines', title: 'Total Claims Lines Received', value: '3.28B', sparkline: 'util' },
  { id: 'tagged', title: 'Tagged Claims', value: '1.28M', change: '18.6%', caption: 'of Total Claims', sparkline: 'util' },
  { id: 'taggedLines', title: 'Tagged Claims Lines', value: '2.65M', change: '21.4%', caption: 'of Total Claim Lines', sparkline: 'utilAlt' },
  {
    id: 'tprWith',
    title: 'True Positive Rate',
    titleNote: '(With Tech Denials)',
    value: '25%',
    change: 'Savings',
    caption: 'Achieved',
    sparkline: 'utilAlt',
  },
  {
    id: 'tprWithout',
    title: 'True Positive Rate',
    titleNote: '(Without Tech Denials)',
    value: '22%',
    change: 'Savings',
    caption: 'Achieved',
    sparkline: 'utilAlt',
  },
];

// Values are in millions of dollars.
export const savingsByService = {
  title: 'Savings by service',
  subtitle: 'Individual service contribution to total savings (in millions)',
  ticks: [0, 0.5, 0.75, 1, 1.25],
  categories: ['IBR', 'Spec RX', 'Recovery', 'PPCV', 'CES'],
  series: [
    {
      key: 'savings',
      name: 'Savings',
      values: [1.16, 1.07, 1.12, 1.09, 1.04],
      colors: [COLORS.vizTeal, COLORS.vizPink, COLORS.vizPurple, COLORS.vizOrange, COLORS.vizBlue],
    },
  ],
};

const MONTHS = ['Jul’25', 'Aug’25', 'Sep’25', 'Oct’25', 'Nov’25', 'Dec’25', 'Jan’26', 'Feb’26', 'Mar’26', 'Apr’26'];

export const savingsTrendMonthly = {
  title: 'Savings Trend (Monthly)',
  ticks: [0, 50, 100, 200],
  categories: MONTHS,
  series: [
    { key: 'allowed', name: 'Allowed Amount', color: COLORS.purple, values: [163.4, 136.9, 154.3, 138.7, 139.6, 116.8, 137.8, 139.6, 184.5, 107.6] },
    { key: 'paid', name: 'Paid Amount', color: COLORS.pink, values: [71.3, 68.6, 70.0, 68.6, 62.2, 59.9, 61.7, 68.6, 59.9, 59.0] },
    { key: 'savings', name: 'Savings', color: COLORS.teal, values: [35.7, 34.8, 35.7, 35.2, 34.8, 33.8, 34.8, 35.2, 36.6, 35.7] },
  ],
  trendSeries: 'savings',
};

/**
 * Savings by Market — choropleth. Markets are grouped into five equal-count bands (quintiles);
 * states without a value sit outside the footprint. Tier colours come from the Figma legend.
 */
export const savingsByMarket = {
  title: 'Savings by Market',
  tiers: [
    { key: 't1', label: '≤ $8.8M', max: 8.8, fill: '#b6ecb0', border: '#04ab03' },
    { key: 't2', label: '$8.8M–$11.2M', max: 11.2, fill: '#78d789', border: '#04ab03' },
    { key: 't3', label: '$11.2M–$15.8M', max: 15.8, fill: '#42baa6', border: '#15a896' },
    { key: 't4', label: '$15.8M–$21.5M', max: 21.5, fill: '#269f8d', border: '#269f8d' },
    { key: 't5', label: '> $21.5M', max: Infinity, fill: '#218371', border: '#218371' },
  ],
  outside: { key: 'outside', label: 'Outside footprint', fill: '#e4e8ee', border: '#e4e8ee' },
  // Savings in $M, keyed by state name as it appears in the map geometry.
  values: {
    Oregon: 6.2, Utah: 5.4, Oklahoma: 7.1, Kentucky: 8.1, Alabama: 6.8, 'South Carolina': 7.6,
    Minnesota: 10.4, Wisconsin: 9.7, Missouri: 10.9, Indiana: 9.2, Louisiana: 10.1, Connecticut: 9.0,
    Washington: 14.6, Colorado: 13.2, Arizona: 15.1, Tennessee: 12.4, Massachusetts: 14.0, Maryland: 11.8,
    Michigan: 19.6, Ohio: 20.8, Virginia: 17.3, 'North Carolina': 18.9, Georgia: 16.4, 'New Jersey': 18.1,
    California: 38.4, Texas: 34.7, Illinois: 24.9, 'New York': 31.2, Pennsylvania: 26.3, Florida: 29.5,
  },
};

export const savingsByLob = {
  title: 'Savings by Line of Business (LOB)',
  ticks: [0, 200, 400, 800, 1000],
  categories: ['Commercial', 'Medicaid', 'Medicare', 'Other'],
  series: [
    { key: 'allowed', name: 'Allowed Amount', color: COLORS.purple, values: [819.4, 714.0, 795.7, 722.6] },
    { key: 'paid', name: 'Paid Amount', color: COLORS.pink, values: [335.5, 322.6, 329.0, 322.6] },
    { key: 'savings', name: 'Savings', color: COLORS.teal, values: [167.7, 163.4, 167.7, 165.6] },
  ],
};

export const quarterlySavingsByService = {
  title: 'Quarterly Savings by Service',
  ticks: [0, 1, 4, 6, 8],
  categories: ['Q1 2025', 'Q2 2025', 'Q3 2025', 'Q4 2025', 'Q1 2026'],
  // Stacked bottom → top.
  series: [
    { key: 'recovery', name: 'Recovery', color: COLORS.purple, values: [0.74, 1.01, 0.32, 0.75, 1.01] },
    { key: 'specRx', name: 'Spec RX', color: COLORS.pink, values: [2.13, 2.65, 1.31, 3.63, 1.73] },
    { key: 'ibr', name: 'IBR', color: COLORS.teal, values: [1.9, 1.4, 2.26, 0.92, 2.56] },
    { key: 'ppcv', name: 'PPCV', color: COLORS.orange, values: [0.81, 1.04, 0.86, 0.8, 0.8] },
    { key: 'ces', name: 'CES', color: COLORS.blue, values: [0.15, 0.2, 0.2, 0.42, 0.16] },
  ],
};

export const monthlySavingsTrend = {
  title: 'Monthly Savings Trend',
  subtitle: '12-month trend for total savings, payment prevented, and amount recovered (in millions)',
  ticks: [0, 0.4, 0.8, 1.2, 1.4, 1.8],
  categories: ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'],
  series: [
    {
      key: 'total',
      name: 'Total Savings',
      color: COLORS.vizTeal,
      marker: 'circle',
      values: [1.34, 1.24, 1.44, 1.64, 1.64, 1.64, 1.59, 1.55, 1.58, 1.6, 1.48, 1.36, 1.36],
    },
    {
      key: 'prepay',
      name: 'Pre-Pay',
      color: COLORS.vizPink,
      marker: 'square',
      values: [1.1, 0.91, 1.03, 1.15, 1.16, 1.16, 1.23, 1.29, 1.28, 1.27, 1.21, 1.16, 1.16],
    },
    {
      key: 'postpay',
      name: 'Post-Pay',
      color: COLORS.infoBlue,
      marker: 'triangle',
      values: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    },
  ],
};

export const savingsByProvider = {
  title: 'Savings Distribution by Top Billing Provider',
  subtitle: 'Distribution of total savings across treating providers',
  ticks: [0, 0.5, 0.75, 1, 1.25],
  categories: [
    'St. Catherine’s Medical Center',
    'Riverside Regional Medical Center',
    'Vally Orthopaedic Center',
    'Parkview Medical Center',
    'Memorial Hospital Center',
    'Other',
  ],
  series: [
    {
      key: 'savings',
      name: 'Savings',
      values: [1.25, 1.17, 1.12, 1.09, 1.04, 1.04],
      colors: [COLORS.vizTeal, COLORS.vizPink, COLORS.vizPurple, COLORS.vizOrange, COLORS.vizBlue, COLORS.vizRed],
    },
  ],
};

export const savingsByAnalyticCategory = {
  title: 'Savings Distribution by Analytic Category',
  subtitle: 'Distribution of total savings across treating providers',
  slices: [
    { key: 'duplicated', name: 'Duplicated Claims', value: 28, color: COLORS.vizTeal },
    { key: 'coding', name: 'Coding Errors', value: 24, color: COLORS.vizPink },
    { key: 'billing', name: 'Billing Errors', value: 18, color: COLORS.vizPurpleDark },
    { key: 'provider', name: 'Provider Issues', value: 15, color: COLORS.vizOrange },
    { key: 'other', name: 'Other', value: 15, color: COLORS.vizBlue },
  ],
};

export const savingsByFundingType = {
  title: 'Savings by Funding Type (Commercial)',
  slices: [
    { key: 'aso', name: 'ASO', value: 57.8, display: '$57.8M', share: '55.7%', color: COLORS.vizOrange },
    { key: 'fully', name: 'Fully Insured', value: 33.2, display: '$33.2M', share: '32.0%', color: COLORS.vizBlue },
    { key: 'its', name: 'ITS', value: 9.6, display: '$9.6M', share: '9.2%', color: COLORS.vizPurpleDark },
    { key: 'other', name: 'Other', value: 3.1, display: '$3.1M', share: '3.1%', color: COLORS.teal },
  ],
  total: { display: '$103.7M', share: '100%' },
};

export const savingsByCohort = {
  title: 'Savings by Go Live Cohort',
  subtitle: 'Savings contribution by service type',
  ticks: [0, 10, 40, 80, 100],
  rightTicks: ['0%', '10%', '20%', '30%', '40%'],
  categories: ['Q1 2025', 'Q2 2025', 'Q3 2025', 'Q4 2025', 'Q1 2026'],
  series: [
    { key: 'allowed', name: 'Allowed Amount', color: COLORS.purple, values: [72.3, 81.9, 71.4, 79.6, 79.6] },
    { key: 'paid', name: 'Paid Amount', color: COLORS.pink, values: [31.9, 46.5, 46.9, 36.8, 49.0] },
    { key: 'savings', name: 'Savings', color: COLORS.teal, values: [21.0, 24.2, 26.8, 30.0, 34.5] },
  ],
  // Drawn as a line against the right-hand % axis (0–40%).
  lineSeries: { key: 'savingsPct', name: 'Savings % ( Vs Paid Amount)', color: COLORS.navy, max: 40, values: [13.2, 14.8, 15.4, 16.6, 18.1] },
};

export const savingsByAnalytics = {
  title: 'Savings by Analytics',
  columns: [
    { key: 'rank', label: 'Rank', width: 38, align: 'center' },
    { key: 'rule', label: 'Analytic/Rule', width: 103, align: 'left' },
    { key: 'description', label: 'Analytic Description', width: 189, align: 'left' },
    { key: 'goLive', label: 'Go Live Date', width: 96, align: 'center', sort: 'date' },
    { key: 'allowable', label: ['Pre-Edit', 'Allowable'], width: 79, align: 'center', sort: 'money' },
    { key: 'paid', label: ['Pre-Edit', 'Paid'], width: 71, align: 'center', sort: 'money' },
    { key: 'coc', label: 'CoC Savings', width: 86, align: 'center', sort: 'money' },
    { key: 'savingsPct', label: ['Savings%', '(vs Allowable)'], width: 101, align: 'center', sort: 'number' },
    { key: 'utilization', label: 'Utilization', width: 98, align: 'center', sort: 'number' },
    { key: 'impact', label: 'Impact', width: 122, align: 'center', sort: 'number' },
  ],
  rows: [
    { rank: 1, rule: 'CS -456', description: 'Inpatient Hospital- Medical Necessity', goLive: '14/11/2026', allowable: '$142.6M', paid: '$98.6M', coc: '$28.6M', savingsPct: '19.9%', utilization: '210,342', impact: '421,118' },
    { rank: 2, rule: 'CS -457', description: 'E&M Levelling- Office', goLive: '30/09/2026', allowable: '$98.6M', paid: '$72.6M', coc: '$22.1M', savingsPct: '22.9%', utilization: '184,762', impact: '365,112' },
    { rank: 3, rule: 'CS -445', description: 'Duplicate billing - Technical Component', goLive: '06/09/2026', allowable: '$76.3M', paid: '$76.3M', coc: '$17.3M', savingsPct: '23.1%', utilization: '156,342', impact: '312,442' },
    { rank: 4, rule: 'CS -985', description: 'Unbundling of Services', goLive: '20/10/2026', allowable: '$61.3M', paid: '$61.2M', coc: '$12.9M', savingsPct: '21.1%', utilization: '98,662', impact: '198,354' },
    { rank: 5, rule: 'CS -412', description: 'Modifier Validation - E&M', goLive: '21/10/2026', allowable: '$42.6M', paid: '$29.4M', coc: '$9.4M', savingsPct: '23.4%', utilization: '76,342', impact: '153,667' },
  ],
};

export const navigation = {
  title: 'Dashboards',
  groups: [
    {
      id: 'dashboards',
      label: 'Dashboards',
      icon: 'report',
      expandable: true,
      children: [
        { id: 'financial-impact', label: 'Financial Impact' },
        { id: 'delivery-performance', label: 'Delivery Performance' },
        { id: 'provider-billing-trends', label: 'Provider Billing Trends' },
        { id: 'claims-overview', label: 'Claims Overview' },
        { id: 'insights-assistant', label: 'Reporting & Insights Assistant' },
      ],
    },
    { id: 'provider-summary', label: 'Provider Summary', icon: 'provider' },
    { id: 'claim-summary', label: 'Claim Summary', icon: 'chart' },
    { id: 'analytics-summary', label: 'Analytics Summary', icon: 'pulse' },
  ],
  footerLinks: [
    { id: 'guides', label: 'Guides', icon: 'guides' },
    { id: 'support', label: 'Support', icon: 'support' },
    { id: 'feedback', label: 'Feedback', icon: 'feedback' },
  ],
  version: 'v1.1.1',
};
