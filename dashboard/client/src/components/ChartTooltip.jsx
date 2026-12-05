export default function ChartTooltip({ active, payload, label, format, showTotal }) {
  if (!active || !payload?.length) return null;
  const total = payload.reduce((sum, p) => sum + (p.value || 0), 0);
  return (
    <div className="tooltip">
      {label != null && <div className="tooltip-title">{label}</div>}
      {payload.map((p) => (
        <div className="tooltip-row" key={p.dataKey}>
          <span className="swatch" style={{ background: p.color || p.payload?.fill }} />
          <span className="tooltip-name">{p.name}</span>
          <span className="tooltip-value">{format(p.value, p)}</span>
        </div>
      ))}
      {showTotal && payload.length > 1 && (
        <div className="tooltip-row tooltip-total">
          <span className="tooltip-name">Total</span>
          <span className="tooltip-value">{format(total)}</span>
        </div>
      )}
    </div>
  );
}
