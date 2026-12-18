import ChartCard from '../charts/ChartCard.js';
import DonutChart from '../charts/DonutChart.js';
import './AnalyticCategoryCard.css';

const formatPercent = (slice) => `${slice.value}%`;

export default function AnalyticCategoryCard({ data }) {
  return (
    <ChartCard title={data.title} subtitle={data.subtitle} className="analytic-category">
      <div className="analytic-category__body">
        <DonutChart
          slices={data.slices}
          outerRadius={78}
          innerRadius={47}
          width={420}
          height={250}
          ariaLabel={data.title}
          formatValue={formatPercent}
          legend
          legendValue={formatPercent}
        />
      </div>
    </ChartCard>
  );
}
