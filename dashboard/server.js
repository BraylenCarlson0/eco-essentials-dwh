import 'dotenv/config';
import express from 'express';
import { query } from './server/snowflake.js';
import * as Q from './server/queries.js';

const app = express();
app.disable('x-powered-by');

const num = (v) => (v == null ? 0 : Number(v));

// Results are cached for 15 minutes in memory and at Vercel's CDN, so page views
// don't each hit the warehouse. The data changes at most daily.
const CACHE_SECONDS = 900;
const cache = new Map();

// Each route runs fixed SQL only; the client can never send SQL.
const route = (path, handler) =>
  app.get(path, async (_req, res) => {
    try {
      const hit = cache.get(path);
      let data;
      if (hit && Date.now() - hit.at < CACHE_SECONDS * 1000) {
        data = hit.data;
      } else {
        data = await handler();
        cache.set(path, { at: Date.now(), data });
      }
      res.set('Cache-Control', `public, s-maxage=${CACHE_SECONDS}, stale-while-revalidate=3600`);
      res.json(data);
    } catch (err) {
      // Full detail stays in the server console; the browser gets a generic message.
      console.error(`[${path}]`, err.message);
      res.status(502).json({ error: 'Could not load data from Snowflake' });
    }
  });

route('/api/kpis', async () => {
  const [r] = await query(Q.KPIS);
  return {
    totalRevenue: num(r.TOTAL_REVENUE),
    totalOrders: num(r.TOTAL_ORDERS),
    campaignRevenuePct: num(r.CAMPAIGN_REVENUE_PCT),
  };
});

route('/api/funnel', async () => {
  const [[f], [p]] = await Promise.all([query(Q.FUNNEL), query(Q.PURCHASED)]);
  return {
    sent: num(f.SENT),
    opened: num(f.OPENED),
    clicked: num(f.CLICKED),
    purchased: num(p.PURCHASED),
  };
});

route('/api/monthly', async () => {
  const rows = await query(Q.MONTHLY);
  return rows.map((r) => ({
    monthNumber: num(r.MONTH_NUMBER),
    monthName: r.MONTH_NAME,
    organicRevenue: num(r.ORGANIC_REVENUE),
    campaignRevenue: num(r.CAMPAIGN_REVENUE),
  }));
});

route('/api/campaigns', async () => {
  const rows = await query(Q.CAMPAIGNS);
  return rows.map((r) => ({
    promoCampaignName: r.PROMO_CAMPAIGN_NAME,
    revenue: num(r.REVENUE),
  }));
});

app.get('/api/health', (_req, res) => res.json({ ok: true }));

// On Vercel the exported app becomes a Function; locally we listen on a port.
if (!process.env.VERCEL) {
  const port = Number(process.env.PORT) || 3001;
  app.listen(port, '127.0.0.1', () => {
    console.log(`API listening on http://127.0.0.1:${port}`);
  });
}

export default app;
