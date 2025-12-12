import { formatISO, subDays } from 'date-fns';
import '../App.css';

const regions = ['All', 'North', 'South', 'East', 'West'];

const quickOptions = [
  { label: 'Custom', value: 'custom', days: null },
  { label: 'Last 30 days', value: '30', days: 30 },
  { label: 'Last 90 days', value: '90', days: 90 },
  { label: 'Last 180 days', value: '180', days: 180 },
  { label: 'Last year', value: '365', days: 365 },
];

export default function GlobalFilters({ filters, onChange }) {
  const update = (next) => onChange({ ...filters, ...next });

  const handleQuickChange = (value) => {
    if (value === 'custom') return;
    const days = Number(value);
    update({
      preset: value,
      startDate: formatISO(subDays(new Date(), days), { representation: 'date' }),
      endDate: formatISO(new Date(), { representation: 'date' }),
    });
  };

  return (
    <div className="pill" style={{ gap: 12 }}>
      <div className="filter-group">
        <label>Preset</label>
        <select
          className="select"
          value={filters.preset ?? '30'}
          onChange={(e) => handleQuickChange(e.target.value)}
        >
          {quickOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <label>From</label>
        <input
          className="input"
          type="date"
          value={filters.startDate}
          onChange={(e) => update({ startDate: e.target.value, preset: 'custom' })}
        />
        <label>To</label>
        <input
          className="input"
          type="date"
          value={filters.endDate}
          onChange={(e) => update({ endDate: e.target.value, preset: 'custom' })}
        />
      </div>
      <div className="filter-group">
        <label>Region</label>
        <select
          className="select"
          value={filters.region}
          onChange={(e) => update({ region: e.target.value })}
        >
          {regions.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

