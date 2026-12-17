import PageHeader from '../components/dashboard/PageHeader.js';
import SectionHeader from '../components/dashboard/SectionHeader.js';
import { KpiGrid } from '../components/dashboard/KpiCard.js';
import ChartCard from '../components/charts/ChartCard.js';
import ColumnChart from '../components/charts/ColumnChart.js';
import LineChart from '../components/charts/LineChart.js';
import MarketMapCard from '../components/dashboard/MarketMapCard.js';
import AnalyticCategoryCard from '../components/dashboard/AnalyticCategoryCard.js';
import FundingTypeCard from '../components/dashboard/FundingTypeCard.js';
import AnalyticsTableCard from '../components/dashboard/AnalyticsTableCard.js';
import {
  pageInfo,
  financialOverview,
  utilizationImpact,
  savingsByService,
  savingsTrendMonthly,
  savingsByMarket,
  savingsByLob,
  quarterlySavingsByService,
  monthlySavingsTrend,
  savingsByProvider,
  savingsByAnalyticCategory,
  savingsByFundingType,
  savingsByCohort,
  savingsByAnalytics,
} from '../data/dashboardData.js';
import './FinancialImpactPage.css';

/**
 * wide: layout used while the side navigation is collapsed (Figma 11:8388) — the content grows to
 * 1296px and the charts sit two per row. Figma repeats the LOB chart in that frame; it is rendered once
 * here, so the charts after it move up one cell and the analytics table takes the full last row.
 */
export default function FinancialImpactPage({ wide = false }) {
  return (
    <div className={`financial-impact${wide ? ' financial-impact--wide' : ''}`}>
      <PageHeader title={pageInfo.title} lastRefresh={pageInfo.lastRefresh} />

      <section className="financial-impact__section" aria-labelledby="financial-overview-heading">
        <SectionHeader title="Financial Overview" id="financial-overview-heading" />
        <KpiGrid items={financialOverview} labelledBy="financial-overview-heading" />
      </section>

      <section className="financial-impact__section" aria-labelledby="utilization-heading">
        <SectionHeader title="Utilization / Impact" id="utilization-heading" />
        <KpiGrid items={utilizationImpact} labelledBy="utilization-heading" />
      </section>

      <div className="financial-impact__charts">
        <ChartCard title={savingsByService.title} subtitle={savingsByService.subtitle}>
          <ColumnChart
            categories={savingsByService.categories}
            series={savingsByService.series}
            ticks={savingsByService.ticks}
            bandWidth={128}
            barWidth={60}
          />
        </ChartCard>

        <ChartCard title={savingsTrendMonthly.title}>
          <ColumnChart
            categories={savingsTrendMonthly.categories}
            series={savingsTrendMonthly.series}
            ticks={savingsTrendMonthly.ticks}
            plotHeight={328}
            trendSeries={savingsTrendMonthly.trendSeries}
          />
        </ChartCard>

        <MarketMapCard data={savingsByMarket} />

        <ChartCard title={savingsByLob.title}>
          <ColumnChart
            categories={savingsByLob.categories}
            series={savingsByLob.series}
            ticks={savingsByLob.ticks}
            bandWidth={175}
            xLabelVariant="small"
          />
        </ChartCard>

        <ChartCard title={quarterlySavingsByService.title}>
          <ColumnChart
            categories={quarterlySavingsByService.categories}
            series={quarterlySavingsByService.series}
            ticks={quarterlySavingsByService.ticks}
            stacked
            bandWidth={181}
            barWidth={60}
            xLabelVariant="small"
          />
        </ChartCard>

        <ChartCard title={monthlySavingsTrend.title} subtitle={monthlySavingsTrend.subtitle}>
          <LineChart
            categories={monthlySavingsTrend.categories}
            series={monthlySavingsTrend.series}
            ticks={monthlySavingsTrend.ticks}
          />
        </ChartCard>

        <ChartCard title={savingsByProvider.title} subtitle={savingsByProvider.subtitle}>
          <ColumnChart
            categories={savingsByProvider.categories}
            series={savingsByProvider.series}
            ticks={savingsByProvider.ticks}
            bandWidth={128}
            barWidth={60}
            xLabelVariant="wrap"
          />
        </ChartCard>

        <AnalyticCategoryCard data={savingsByAnalyticCategory} />

        <FundingTypeCard data={savingsByFundingType} />

        <ChartCard title={savingsByCohort.title} subtitle={savingsByCohort.subtitle}>
          <ColumnChart
            categories={savingsByCohort.categories}
            series={savingsByCohort.series}
            ticks={savingsByCohort.ticks}
            rightTicks={savingsByCohort.rightTicks}
            bandWidth={157}
            barWidth={35}
            xLabelVariant="large"
            lineSeries={savingsByCohort.lineSeries}
          />
        </ChartCard>

        <AnalyticsTableCard data={savingsByAnalytics} className="financial-impact__span" />
      </div>
    </div>
  );
}
