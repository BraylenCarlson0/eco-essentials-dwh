import Card from './Card.jsx';
import { count, money, pct } from '../format.js';

function Kpi({ label, state, value, detail }) {
  return (
    <Card state={state} className="kpi" skeletonHeight={72} eyebrow={<p className="kpi-label">{label}</p>}>
      <p className="kpi-value">{value}</p>
      {detail && <p className="kpi-detail">{detail}</p>}
    </Card>
  );
}

export default function KpiCards({ kpis, funnel }) {
  const k = kpis.data;
  const f = funnel.data;
  return (
    <div className="kpi-row">
      <Kpi label="Total Revenue" state={kpis} value={k && money(k.totalRevenue)} detail="After discounts" />
      <Kpi label="Total Orders" state={kpis} value={k && count(k.totalOrders)} detail="Distinct orders" />
      <Kpi
        label="Campaign Revenue %"
        state={kpis}
        value={k && pct(k.campaignRevenuePct)}
        detail="Share of revenue from promo campaigns"
      />
      <Kpi
        label="Email-to-Purchase Rate"
        state={funnel}
        value={f && (f.sent ? pct(f.purchased / f.sent) : '—')}
        detail={f && `${count(f.purchased)} of ${count(f.sent)} emailed customers purchased after clicking`}
      />
    </div>
  );
}
