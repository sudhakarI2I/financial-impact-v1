import ChartCard from '../charts/ChartCard.js';
import ChoroplethMap from '../charts/ChoroplethMap.js';
import './MarketMapCard.css';

/** "Savings by Market": US states shaded by savings tier. */
export default function MarketMapCard({ data }) {
  return (
    <ChartCard title={data.title} variant="outlined" className="market-map">
      <ChoroplethMap
        values={data.values}
        tiers={data.tiers}
        outside={data.outside}
        ariaLabel={`${data.title}: US states shaded by savings band`}
      />
    </ChartCard>
  );
}
