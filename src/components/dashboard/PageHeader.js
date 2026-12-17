import './PageHeader.css';

export default function PageHeader({ title, lastRefresh }) {
  return (
    <header className="page-header">
      <h1 className="page-header__title">{title}</h1>
      <p className="page-header__meta">
        <strong>Last Data Refresh: </strong>
        <span className="page-header__refresh">{lastRefresh}</span>
      </p>
    </header>
  );
}
