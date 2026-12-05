import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Card from './Card.jsx';
import ChartTooltip from './ChartTooltip.jsx';
import { CAMPAIGN } from '../colors.js';
import { money, moneyAxis, moneyWhole, niceTicks } from '../format.js';
import { useMediaQuery } from '../useMediaQuery.js';

const ROW = 26;

// Phones: side-by-side names would squeeze the bars to nothing, so each row puts
// the name and value on one line with a full-width bar underneath.
function CampaignList({ data }) {
  const max = Math.max(0, ...data.map((d) => d.revenue)) || 1;
  return (
    <ol className="rank-list">
      {data.map((d) => (
        <li key={d.promoCampaignName}>
          <div className="rank-row">
            <span className="rank-name">{d.promoCampaignName}</span>
            <span className="rank-value">{moneyWhole(d.revenue)}</span>
          </div>
          <div className="rank-track" aria-hidden="true">
            <div className="rank-bar" style={{ width: `${(d.revenue / max) * 100}%`, background: CAMPAIGN }} />
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function CampaignRevenue({ state }) {
  const narrow = useMediaQuery('(max-width: 600px)');
  const data = [...(state.data ?? [])].sort((a, b) => b.revenue - a.revenue);
  const height = Math.max(160, data.length * ROW + 40);
  const longest = data.reduce((m, d) => Math.max(m, d.promoCampaignName.length), 0);
  const labelWidth = Math.min(290, Math.max(120, longest * 7.6));
  const ticks = niceTicks(Math.max(0, ...data.map((d) => d.revenue)));

  return (
    <Card
      title="Revenue by Promo Campaign"
      subtitle={state.data ? `${data.length} campaigns, highest revenue first` : 'Highest revenue first'}
      state={state}
      skeletonHeight={360}
    >
      {narrow ? (
        <CampaignList data={data} />
      ) : (
        <ResponsiveContainer width="100%" height={height}>
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 64, bottom: 0, left: 0 }} barCategoryGap={5}>
            <CartesianGrid horizontal={false} stroke="var(--grid)" />
            <XAxis type="number" ticks={ticks} domain={[0, ticks[ticks.length - 1]]} tickFormatter={moneyAxis} axisLine={false} tickLine={false} tick={{ fill: 'var(--ink-3)', fontSize: 12 }} orientation="top" />
            <YAxis
              type="category"
              dataKey="promoCampaignName"
              width={labelWidth}
              interval={0}
              axisLine={{ stroke: 'var(--axis)' }}
              tickLine={false}
              tick={{ fill: 'var(--ink-2)', fontSize: 12.5 }}
            />
            <Tooltip cursor={{ fill: 'var(--hover)' }} content={<ChartTooltip format={money} />} />
            <Bar dataKey="revenue" name="Revenue" fill={CAMPAIGN} radius={[0, 4, 4, 0]} isAnimationActive={false}>
              <LabelList dataKey="revenue" position="right" formatter={moneyWhole} className="bar-label" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}
