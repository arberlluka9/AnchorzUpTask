import { memo, useCallback, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { exportCSV } from '../../utils/exportUtils';
import WidgetShell from './WidgetShell.jsx';

const chartTypes = ['bar', 'line', 'pie'];

function ChartWidget({ title, data, series, xKey, type = 'bar', onTypeChange }) {
  const [drillKey, setDrillKey] = useState(null);

  const handleExport = useCallback(() => {
    exportCSV(title.replace(/\s+/g, '-').toLowerCase(), data);
  }, [data, title]);

  const handleType = useCallback(
    (next) => {
      onTypeChange?.(next);
    },
    [onTypeChange]
  );

  // handle click on bars/lines to drill down into that specific value
  const onDrill = useCallback(
    (entry) => {
      if (!entry) return;
      // try different ways to get the key depending on chart type
      const candidate =
        entry?.name ??
        entry?.payload?.[xKey] ??
        entry?.payload?.region ??
        null;
      if (candidate) {
        setDrillKey(candidate.toString());
      }
    },
    [setDrillKey, xKey]
  );

  const drilledData = useMemo(() => {
    if (!drillKey) return data;
    if (xKey === 'region') {
      return data.filter((d) => d.region === drillKey);
    }
    return data.filter((d) => (d?.[xKey]?.toString?.() ?? '') === drillKey);
  }, [data, drillKey, xKey]);

  // pie charts need aggregated data, otherwise too many slices
  const pieData = useMemo(() => {
    if (type !== 'pie') return drilledData;
    
    const dataKey = series[0].dataKey;
    
    // dates get grouped by month (can't show every single day)
    if (xKey === 'date') {
      const monthMap = new Map();
      drilledData.forEach((d) => {
        const date = new Date(d.date);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        const monthLabel = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        if (!monthMap.has(monthKey)) {
          monthMap.set(monthKey, { name: monthLabel, value: 0 });
        }
        monthMap.get(monthKey).value += d[dataKey] || 0;
      });
      return Array.from(monthMap.values());
    }
    
    // for region or other categories, just aggregate by that key
    const keyMap = new Map();
    drilledData.forEach((d) => {
      const key = d[xKey];
      if (!keyMap.has(key)) {
        keyMap.set(key, { name: key, value: 0 });
      }
      keyMap.get(key).value += d[dataKey] || 0;
    });
    
    // top 8 only, rest goes into "Other" to keep it readable
    const sorted = Array.from(keyMap.values()).sort((a, b) => b.value - a.value);
    if (sorted.length > 8) {
      const top = sorted.slice(0, 8);
      const other = sorted.slice(8).reduce((sum, item) => sum + item.value, 0);
      return [...top, { name: 'Other', value: other }];
    }
    return sorted;
  }, [type, drilledData, series, xKey]);

  const resetDrill = useCallback(() => setDrillKey(null), []);

  const actions = (
    <>
      {chartTypes.map((t) => (
        <button
          key={t}
          className="button secondary"
          onClick={() => handleType(t)}
          style={{ opacity: type === t ? 1 : 0.6 }}
        >
          {t.toUpperCase()}
        </button>
      ))}
      <button className="button secondary" onClick={handleExport}>
        Export CSV
      </button>
      {drillKey ? (
        <button className="button secondary" onClick={resetDrill}>
          Clear drill
        </button>
      ) : null}
    </>
  );

  const renderChart = () => {
    if (type === 'pie') {
      return (
        <PieChart>
          <Tooltip />
          <Legend 
            wrapperStyle={{ paddingTop: '20px' }}
            formatter={(value, entry) => entry.payload.name}
          />
          <Pie
            data={pieData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={80}
            fill={series[0].color}
            label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
            onClick={(entry) => {
              // clicking a pie slice drills into that category
              if (entry.name && entry.name !== 'Other') {
                setDrillKey(entry.name);
              }
            }}
          />
        </PieChart>
      );
    }

    if (type === 'line') {
      return (
        <LineChart data={drilledData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey={xKey} />
          <YAxis />
          <Tooltip />
          <Legend />
          {series.map((s) => (
            <Line
              key={s.dataKey}
              type="monotone"
              dataKey={s.dataKey}
              stroke={s.color}
              activeDot={{ r: 6 }}
              onClick={(payload) => onDrill(payload)}
            />
          ))}
        </LineChart>
      );
    }

    return (
      <BarChart data={drilledData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey={xKey} />
        <YAxis />
        <Tooltip />
        <Legend />
        {series.map((s) => (
          <Bar
            key={s.dataKey}
            dataKey={s.dataKey}
            fill={s.color}
            stackId={s.stackId}
            onClick={onDrill}
          />
        ))}
      </BarChart>
    );
  };

  return (
    <WidgetShell title={title} actions={actions}>
      <div style={{ height: '100%', minHeight: 280 }}>
        <ResponsiveContainer width="100%" height="100%">
          {renderChart()}
        </ResponsiveContainer>
      </div>
      {drillKey ? (
        <div style={{ marginTop: 8 }} className="tag">
          Drilled into: {drillKey}
        </div>
      ) : null}
    </WidgetShell>
  );
}

export default memo(ChartWidget);

