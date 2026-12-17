import { useState } from 'react';
import ChartCard from '../charts/ChartCard.js';
import DonutChart from '../charts/DonutChart.js';
import './FundingTypeCard.css';

export default function FundingTypeCard({ data }) {
  const [active, setActive] = useState(null);

  return (
    <ChartCard title={data.title} className="funding-type">
      <div className="funding-type__body">
        <DonutChart
          slices={data.slices}
          outerRadius={106}
          innerRadius={64}
          width={470}
          height={290}
          ariaLabel={data.title}
          formatValue={(slice) => `${slice.display} (${slice.share})`}
          activeKey={active}
          onActiveChange={setActive}
        />
        <table className="funding-type__table">
          <caption className="visually-hidden">{data.title}</caption>
          <thead className="visually-hidden">
            <tr>
              <th scope="col">#</th>
              <th scope="col">Funding type</th>
              <th scope="col">Savings</th>
              <th scope="col">Share</th>
            </tr>
          </thead>
          <tbody>
            {data.slices.map((slice, index) => (
              <tr
                key={slice.key}
                className={active === slice.key ? 'is-active' : undefined}
                onMouseEnter={() => setActive(slice.key)}
                onMouseLeave={() => setActive(null)}
              >
                <td className="funding-type__num">{index + 1}</td>
                <th scope="row" className="funding-type__name">
                  {slice.name}
                </th>
                <td className="funding-type__amount">{slice.display}</td>
                <td className="funding-type__share">{slice.share}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td className="funding-type__num" />
              <th scope="row" className="funding-type__name">
                Total
              </th>
              <td className="funding-type__amount">{data.total.display}</td>
              <td className="funding-type__share funding-type__share--total">{data.total.share}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </ChartCard>
  );
}
