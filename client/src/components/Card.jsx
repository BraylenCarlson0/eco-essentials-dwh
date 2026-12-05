export default function Card({ title, subtitle, eyebrow, state, children, className = '', skeletonHeight = 220, actions }) {
  const { loading, error, retry } = state;
  return (
    <section className={`card ${className}`} aria-busy={loading}>
      {(title || actions) && (
        <header className="card-head">
          <div>
            {title && <h2 className="card-title">{title}</h2>}
            {subtitle && <p className="card-subtitle">{subtitle}</p>}
          </div>
          {!loading && !error && actions}
        </header>
      )}
      {eyebrow}
      {loading ? (
        <div className="skeleton" style={{ height: skeletonHeight }} role="status">
          <span className="sr-only">Loading…</span>
        </div>
      ) : error ? (
        <div className="card-error" role="alert" style={{ minHeight: Math.min(skeletonHeight, 160) }}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M12 7v6M12 16.5v.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <p>{error}</p>
          <button type="button" className="btn" onClick={retry}>Retry</button>
        </div>
      ) : (
        children
      )}
    </section>
  );
}
