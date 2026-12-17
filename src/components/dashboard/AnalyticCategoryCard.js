import { useState } from 'react';
import ChartCard from '../charts/ChartCard.js';
import DonutChart from '../charts/DonutChart.js';
import dotTeal from '../../assets/legend/dot-teal.svg';
import dotPink from '../../assets/legend/dot-pink.svg';
import dotPurple from '../../assets/legend/dot-purple.svg';
import dotOrange from '../../assets/legend/dot-orange.svg';
import dotBlue from '../../assets/legend/dot-blue.svg';
import './AnalyticCategoryCard.css';

const DOTS = [dotTeal, dotPink, dotPurple, dotOrange, dotBlue];

export default function AnalyticCategoryCard({ data }) {
  const [active, setActive] = useState(null);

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
          formatValue={(slice) => `${slice.value}%`}
          activeKey={active}
          onActiveChange={setActive}
        />
        <ul className="analytic-category__legend">
          {data.slices.map((slice, index) => (
            <li
              key={slice.key}
              className={active && active !== slice.key ? 'is-dimmed' : undefined}
              onMouseEnter={() => setActive(slice.key)}
              onMouseLeave={() => setActive(null)}
            >
              <img src={DOTS[index]} alt="" width="12" height="12" />
              <span>{slice.name}</span>
              <strong>{slice.value}%</strong>
            </li>
          ))}
        </ul>
      </div>
    </ChartCard>
  );
}
