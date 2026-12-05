import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Card from './Card.jsx';
import ChartTooltip from './ChartTooltip.jsx';
import { FUNNEL_RAMP } from '../colors.js';
import { count, pct } from '../format.js';

const STAGES = [
  ['sent', 'Sent'],
  ['opened', 'Opened'],
  ['clicked', 'Clicked'],
  ['purchased', 'Purchased'],
];

export default function EmailFunnel({ state }) {
  const f = state.data;
  const data = f
    ? STAGES.map(([key, stage]) => ({ stage, customers: f[key], ofSent: f.sent ? f[key] / f.sent : 0 }))
    : [];

  return (
    <Card
      title="Email Funnel"
      subtitle="Unique customers at each stage · % of Sent"
      state={state}
      skeletonHeight={240}
    >
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 96, bottom: 4, left: 0 }} barCategoryGap={10}>
          <XAxis type="number" hide domain={[0, 'dataMax']} />
          <YAxis
            type="category"
            dataKey="stage"
            width={80}
            axisLine={false}
            tickLine={false}
            tick={{ fill: 'var(--ink-2)', fontSize: 13 }}
          />
          <Tooltip
            cursor={{ fill: 'var(--hover)' }}
            content={
              <ChartTooltip format={(v, p) => `${count(v)} customers · ${pct(p.payload.ofSent)} of Sent`} />
            }
          />
          <Bar dataKey="customers" name="Customers" radius={[0, 4, 4, 0]} isAnimationActive={false}>
            {data.map((d, i) => (
              <Cell key={d.stage} fill={FUNNEL_RAMP[i]} />
            ))}
            <LabelList
              dataKey="customers"
              position="right"
              content={({ x, y, width, height, index }) => (
                <text x={x + width + 8} y={y + height / 2} dominantBaseline="central" className="bar-label">
                  <tspan className="bar-label-strong">{count(data[index].customers)}</tspan>
                  <tspan dx="6">{pct(data[index].ofSent, 0)}</tspan>
                </text>
              )}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
