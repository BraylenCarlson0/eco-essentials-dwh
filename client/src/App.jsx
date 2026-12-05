import { useApi } from './useApi.js';
import KpiCards from './components/KpiCards.jsx';
import EmailFunnel from './components/EmailFunnel.jsx';
import MonthlyRevenue from './components/MonthlyRevenue.jsx';
import CampaignRevenue from './components/CampaignRevenue.jsx';

export default function App() {
  const kpis = useApi('/api/kpis');
  const funnel = useApi('/api/funnel');
  const monthly = useApi('/api/monthly');
  const campaigns = useApi('/api/campaigns');

  return (
    <>
      <header className="masthead">
        <div className="masthead-inner">
          <svg className="leaf" viewBox="0 0 32 32" aria-hidden="true">
            <path d="M6 26C6 12 16 5 28 4c-1 12-8 22-22 22z" fill="currentColor" />
            <path d="M6 26C12 18 18 13 24 9" stroke="var(--brand-deep)" strokeWidth="1.6" fill="none" />
          </svg>
          <h1>Eco Essentials: Sales &amp; Email Campaign Performance</h1>
        </div>
      </header>
      <main className="page">
        <KpiCards kpis={kpis} funnel={funnel} />
        <div className="grid-2">
          <EmailFunnel state={funnel} />
          <MonthlyRevenue state={monthly} />
        </div>
        <CampaignRevenue state={campaigns} />
        <footer className="foot">Source: Snowflake · ECOESSENTIALS_DWH.PROD</footer>
      </main>
    </>
  );
}
