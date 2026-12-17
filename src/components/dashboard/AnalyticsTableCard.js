import { useMemo, useRef, useState } from 'react';
import ChartCard from '../charts/ChartCard.js';
import fullscreenIcon from '../../assets/icons/fullscreen.svg';
import './AnalyticsTableCard.css';

function sortValue(value, type) {
  if (type === 'money' || type === 'number') return parseFloat(String(value).replace(/[$,%M]/g, ''));
  if (type === 'date') {
    const [day, month, year] = value.split('/').map(Number);
    return new Date(year, month - 1, day).getTime();
  }
  return String(value).toLowerCase();
}

function HeaderLabel({ label }) {
  if (Array.isArray(label)) {
    return (
      <>
        {label[0]}
        <br />
        {label[1]}
      </>
    );
  }
  return label;
}

export default function AnalyticsTableCard({ data, onViewAll, className = '' }) {
  const cardRef = useRef(null);
  const [sort, setSort] = useState({ key: null, direction: 'ascending' });

  const rows = useMemo(() => {
    if (!sort.key) return data.rows;
    const column = data.columns.find((col) => col.key === sort.key);
    const type = column?.sort || (sort.key === 'rank' ? 'number' : 'text');
    const sorted = [...data.rows].sort((a, b) => {
      const av = sortValue(a[sort.key], type);
      const bv = sortValue(b[sort.key], type);
      if (av < bv) return -1;
      if (av > bv) return 1;
      return 0;
    });
    return sort.direction === 'ascending' ? sorted : sorted.reverse();
  }, [data, sort]);

  const toggleSort = (key) => {
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === 'ascending' ? 'descending' : 'ascending' }
        : { key, direction: 'ascending' },
    );
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      cardRef.current?.requestFullscreen?.();
    }
  };

  return (
    <ChartCard
      title={data.title}
      variant="flat"
      className={`analytics-table ${className}`.trim()}
      cardRef={cardRef}
      actions={
        <button type="button" className="icon-button" onClick={toggleFullscreen} aria-label="Toggle full screen">
          <img src={fullscreenIcon} alt="" width="24" height="24" />
        </button>
      }
    >
      <div className="analytics-table__scroll">
        <table className="analytics-table__table">
          <colgroup>
            {data.columns.map((col) => (
              <col key={col.key} style={{ width: col.width }} />
            ))}
          </colgroup>
          <thead>
            <tr>
              {data.columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={`is-${col.align}`}
                  aria-sort={sort.key === col.key ? sort.direction : 'none'}
                >
                  <button type="button" onClick={() => toggleSort(col.key)}>
                    <HeaderLabel label={col.label} />
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.rule + row.rank}>
                {data.columns.map((col) => (
                  <td key={col.key} className={`is-${col.align}`}>
                    {row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="analytics-table__footer">
        <button type="button" className="link-button" onClick={onViewAll}>
          View All Analytics
        </button>
      </div>
    </ChartCard>
  );
}
