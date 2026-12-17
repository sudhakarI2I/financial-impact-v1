import PageHeader from '../components/dashboard/PageHeader.js';
import { pageInfo } from '../data/dashboardData.js';
import './ClaimsSummaryPage.css';

/** Claims Summary — placeholder until the page is designed. */
export default function ClaimsSummaryPage() {
  return (
    <div className="claims-summary">
      <PageHeader title="Claims Summary" lastRefresh={pageInfo.lastRefresh} />
      <section className="claims-summary__empty" aria-label="Claims Summary">
        <h2 className="claims-summary__empty-title">Claims Summary is on its way</h2>
        <p className="claims-summary__empty-text">This dashboard hasn’t been designed yet. Its content will appear here.</p>
      </section>
    </div>
  );
}
