import { useMemo, useRef } from 'react';
import ChartCard from '../charts/ChartCard.js';
import DataTable from '../common/DataTable.js';
import fullscreenIcon from '../../assets/icons/fullscreen.svg';
import './AnalyticsTableCard.css';

export default function AnalyticsTableCard({ data, onViewAll, className = '' }) {
  const cardRef = useRef(null);

  // Rank has no sort type in the data but sorts numerically.
  const columns = useMemo(
    () => data.columns.map((col) => (col.key === 'rank' && !col.sort ? { ...col, sort: 'number' } : col)),
    [data.columns],
  );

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
      <DataTable columns={columns} rows={data.rows} getRowKey={(row) => row.rule + row.rank} minWidth={983} />
      <div className="analytics-table__footer">
        <button type="button" className="link-button" onClick={onViewAll}>
          View All Analytics
        </button>
      </div>
    </ChartCard>
  );
}
