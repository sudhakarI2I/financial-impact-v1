import arrowUpIcon from '../../assets/kpi/arrow-up.svg';
import sparkArea from '../../assets/kpi/sparkline-area.svg';
import sparkLine from '../../assets/kpi/sparkline-line.svg';
import sparkLineAlt from '../../assets/kpi/sparkline-line-alt.svg';
import sparkLineUtil from '../../assets/kpi/sparkline-line-util.svg';
import sparkLineUtilAlt from '../../assets/kpi/sparkline-line-util-alt.svg';
import './KpiCard.css';

const SPARK_LINES = {
  default: sparkLine,
  alt: sparkLineAlt,
  util: sparkLineUtil,
  utilAlt: sparkLineUtilAlt,
};

export default function KpiCard({ title, titleNote, value, change, caption, sparkline = 'default' }) {
  return (
    <article className="kpi-card">
      <h3 className="kpi-card__title">
        {title}
        {titleNote && <span className="kpi-card__title-note"> {titleNote}</span>}
      </h3>
      <div className="kpi-card__body">
        <div className="kpi-card__inner">
          <div className="kpi-card__value-row">
            <p className="kpi-card__value">{value}</p>
            {change && (
              <p className="kpi-card__comparison">
                <span className="kpi-card__change">
                  <img src={arrowUpIcon} alt="" width="14" height="14" />
                  {change}
                </span>
                <span>{caption}</span>
              </p>
            )}
          </div>
        </div>
        <div className="kpi-card__sparkline" aria-hidden="true">
          <img className="kpi-card__spark-area" src={sparkArea} alt="" />
          <img className="kpi-card__spark-line" src={SPARK_LINES[sparkline]} alt="" />
        </div>
      </div>
    </article>
  );
}

export function KpiGrid({ items, labelledBy }) {
  return (
    <div className="kpi-grid" role="list" aria-labelledby={labelledBy}>
      {items.map((item) => (
        <div role="listitem" key={item.id}>
          <KpiCard {...item} />
        </div>
      ))}
    </div>
  );
}
