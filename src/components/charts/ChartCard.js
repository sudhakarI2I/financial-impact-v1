import './ChartCard.css';

/** White card that frames every chart: title, optional subtitle, actions and body. */
export default function ChartCard({ title, subtitle, actions, variant, className = '', children, cardRef }) {
  const classes = ['chart-card', variant ? `chart-card--${variant}` : '', className].filter(Boolean).join(' ');
  return (
    <section className={classes} ref={cardRef} aria-label={title}>
      <header className="chart-card__header">
        <div className="chart-card__heading">
          <h3 className="chart-card__title">{title}</h3>
          {subtitle && <p className="chart-card__subtitle">{subtitle}</p>}
        </div>
        {actions && <div className="chart-card__actions">{actions}</div>}
      </header>
      {children}
    </section>
  );
}
