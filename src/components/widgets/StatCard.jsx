import '../../App.css';

function trendColor(delta) {
  if (delta > 0) return '#16a34a';
  if (delta < 0) return '#b91c1c';
  return '#475569';
}

function StatCard({ label, value, delta, caption }) {
  return (
    <div className="stat-card">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-trend" style={{ color: trendColor(delta) }}>
        {delta >= 0 ? '+' : ''}
        {delta}% {caption}
      </div>
    </div>
  );
}

export default StatCard;

