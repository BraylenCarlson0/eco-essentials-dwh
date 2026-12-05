import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Card from './Card.jsx';
import ChartTooltip from './ChartTooltip.jsx';
import { CAMPAIGN, ORGANIC } from '../colors.js';
import { money, moneyAxis, niceTicks } from '../format.js';

export default function MonthlyRevenue({ state }) {
  const [showTable, setShowTable] = useState(false);
  const data = state.data ?? [];
  const ticks = niceTicks(Math.max(0, ...data.map((m) => m.organicRevenue + m.campaignRevenue)));

  const toggle = (
    <button type="button" className="btn btn-ghost" onClick={() => setShowTable((s) => !s)} aria-pressed={showTable}>
      {showTable ? 'Show chart' : 'Show table'}
    </button>
  );

  return (
    <Card
      title="Monthly Revenue: Organic vs Campaign"
      subtitle="Revenue after discounts, stacked by source"
      state={state}
      skeletonHeight={300}
      actions={toggle}
    >
      {showTable ? (
        <table className="data-table">
          <thead>
            <tr><th>Month</th><th>Organic</th><th>Campaign</th><th>Total</th></tr>
          </thead>
          <tbody>
            {data.map((m) => (
              <tr key={m.monthNumber}>
                <td>{m.monthName}</td>
                <td>{money(m.organicRevenue)}</td>
                <td>{money(m.campaignRevenue)}</td>
                <td>{money(m.organicRevenue + m.campaignRevenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barCategoryGap="28%">
            <CartesianGrid vertical={false} stroke="var(--grid)" />
            <XAxis dataKey="monthName" axisLine={{ stroke: 'var(--axis)' }} tickLine={false} tick={{ fill: 'var(--ink-2)', fontSize: 13 }} />
            <YAxis ticks={ticks} domain={[0, ticks[ticks.length - 1]]} tickFormatter={moneyAxis} axisLine={false} tickLine={false} width={56} tick={{ fill: 'var(--ink-3)', fontSize: 12 }} />
            <Tooltip cursor={{ fill: 'var(--hover)' }} content={<ChartTooltip format={money} showTotal />} />
            <Legend
              verticalAlign="top"
              align="left"
              height={32}
              iconType="square"
              iconSize={12}
              itemSorter={(item) => (item.dataKey === 'organicRevenue' ? 0 : 1)}
              formatter={(value) => <span className="legend-text">{value}</span>}
            />
            {/* Stroke in the surface color gives the 2px gap between stacked segments. */}
            <Bar dataKey="organicRevenue" name="Organic" stackId="rev" fill={ORGANIC} stroke="var(--surface)" strokeWidth={2} isAnimationActive={false} />
            <Bar dataKey="campaignRevenue" name="Campaign" stackId="rev" fill={CAMPAIGN} stroke="var(--surface)" strokeWidth={2} radius={[4, 4, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}
