import { useMemo, useCallback, useEffect, useState } from 'react';
import { Responsive as ResponsiveGridLayout } from 'react-grid-layout';
import { formatISO, subDays, isAfter, isBefore } from 'date-fns';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import '../App.css';
import { timeSeries, tableRows, defaultLayout, widgetList } from '../data/mockData.js';
import GlobalFilters from './GlobalFilters.jsx';
import LayoutToolbar from './LayoutToolbar.jsx';
import StatCard from './widgets/StatCard.jsx';
import ChartWidget from './widgets/ChartWidget.jsx';
import TableWidget from './widgets/TableWidget.jsx';
import { useDashboardState } from '../context/DashboardState.jsx';

// make sure widgets don't go outside their min/max bounds
function normalizeWithDefaults(layout) {
  return layout.map((l) => {
    const def = defaultLayout.find((d) => d.i === l.i);
    if (!def) return l;

    const minW = def.minW ?? l.minW ?? 1;
    const maxW = def.maxW ?? l.maxW ?? 12;
    const minH = def.minH ?? l.minH ?? 1;

    // clamp width/height to keep things sane
    const width = Math.min(Math.max(l.w ?? def.w, minW), maxW);
    const height = Math.max(l.h ?? def.h, minH);

    return {
      ...l,
      w: width,
      h: height,
      minH,
      minW,
      maxW,
    };
  });
}

// fill in any missing widgets from the default layout (useful when loading saved layouts)
function fillWithDefaults(layout) {
  const incomingMap = new Map(layout.map((l) => [l.i, l]));
  return defaultLayout.map((def) => {
    const found = incomingMap.get(def.i);
    if (!found) return { ...def };
    return normalizeWithDefaults([{ ...def, ...found }])[0];
  });
}

export default function Dashboard() {
  const [width, setWidth] = useState(
    typeof window !== 'undefined' ? document.documentElement.clientWidth : 1200
  );
  const {
    filters,
    setFilters,
    layout,
    setLayout,
    hidden,
    setHidden,
    chartTypes,
    setChartTypes,
  } = useDashboardState();
  const [breakpoint, setBreakpoint] = useState('lg');
  const [remountKey, setRemountKey] = useState(0); // only changes on explicit reset/load
  // normalize layout to respect min/max constraints
  const normalizedLayout = useMemo(() => normalizeWithDefaults(layout), [layout]);

  useEffect(() => {
    const handler = () => setWidth(document.documentElement.clientWidth);
    window.addEventListener('resize', handler);
    handler();
    return () => window.removeEventListener('resize', handler);
  }, []);

  // adjust layouts for different screen sizes
  const renderLayouts = useMemo(() => {
    const clampLayout = (srcLayout, cols) =>
      srcLayout.map((l) => {
        // keep widgets within column bounds
        const w = Math.min(Math.max(l.w, l.minW ?? 1), Math.min(cols, l.maxW ?? cols));
        return {
          ...l,
          w,
          x: Math.min(l.x ?? 0, Math.max(0, cols - w)),
        };
      });

    const base = clampLayout(normalizedLayout, 12);
    return {
      lg: base,
      md: clampLayout(base, 12),
      sm: clampLayout(base, 8),
      // mobile: force single column layout
      xs: clampLayout(base, 6).map((l) => ({ ...l, x: 0 })),
      xxs: clampLayout(base, 4).map((l) => ({ ...l, x: 0, w: Math.min(l.w, 4) })),
    };
  }, [normalizedLayout]);

  const filteredSeries = useMemo(() => {
    return timeSeries.filter((item) => {
      const inDateRange =
        (!filters.startDate || !isBefore(new Date(item.date), new Date(filters.startDate))) &&
        (!filters.endDate || !isAfter(new Date(item.date), new Date(filters.endDate)));
      const inRegion = filters.region === 'All' || item.region === filters.region;
      return inDateRange && inRegion;
    });
  }, [filters]);

  const filteredTable = useMemo(() => {
    return tableRows.filter((row) => filters.region === 'All' || row.region === filters.region);
  }, [filters]);

  const totals = useMemo(() => {
    const sales = filteredSeries.reduce((acc, curr) => acc + curr.sales, 0);
    const users = filteredSeries.reduce((acc, curr) => acc + curr.users, 0);
    const engagement =
      filteredSeries.reduce((acc, curr) => acc + curr.engagement, 0) /
      Math.max(filteredSeries.length, 1);
    return {
      sales,
      users,
      engagement: Math.round(engagement),
    };
  }, [filteredSeries]);

  const handleLayoutChange = useCallback(
    (_current, allLayouts) => {
      // only save from desktop/tablet - don't let mobile mess up the desktop layout
      if (!['lg', 'md', 'sm'].includes(breakpoint)) return;

      const source =
        allLayouts?.lg ||
        allLayouts?.md ||
        allLayouts?.sm ||
        defaultLayout;

      setLayout((prev) => {
        const prevMap = Object.fromEntries(prev.map((l) => [l.i, l]));
        const nextMap = Object.fromEntries(source.map((l) => [l.i, l]));
        const merged = normalizeWithDefaults(source).map((l) => ({
          ...l,
          w: Math.min(Math.max(l.w, l.minW ?? 1), l.maxW ?? 12),
        }));

        // hidden widgets keep their old positions
        hidden.forEach((id) => {
          if (!nextMap[id] && prevMap[id]) {
            merged.push(prevMap[id]);
          }
        });

        // make sure we have all widgets from defaults
        defaultLayout.forEach((d) => {
          if (!merged.find((l) => l.i === d.i)) merged.push({ ...d });
        });

        return merged.map(({ i, x, y, w, h, minH }) => ({ i, x, y, w, h, minH }));
      });
    },
    [breakpoint, hidden, setLayout]
  );

  const toggleWidget = useCallback(
    (id) => {
      setHidden((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    },
    [setHidden]
  );

  const handleChartType = useCallback(
    (id, type) => {
      setChartTypes((prev) => ({ ...prev, [id]: type }));
    },
    [setChartTypes]
  );

  const resetLayout = useCallback(() => {
    setLayout(defaultLayout);
    setHidden([]);
    setChartTypes({
      sales: 'bar',
      engagement: 'line',
      activity: 'bar',
    });
    setRemountKey((prev) => prev + 1); // force remount on reset
  }, [setLayout, setHidden, setChartTypes]);

  const [status, setStatus] = useState('');

  const savePreferredLayout = useCallback(() => {
    try {
      const payload = {
        layout: fillWithDefaults(normalizedLayout),
        hidden,
        chartTypes,
      };
      window.localStorage.setItem('preferred-layout', JSON.stringify(payload));
      setStatus('Layout saved');
      setTimeout(() => setStatus(''), 2000);
    } catch {
      /* ignore */
    }
  }, [normalizedLayout, hidden, chartTypes]);

  const loadPreferredLayout = useCallback(() => {
    try {
      const stored = window.localStorage.getItem('preferred-layout');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.layout) {
          setLayout(fillWithDefaults(parsed.layout));
        }
        if (Array.isArray(parsed.hidden)) {
          setHidden(parsed.hidden);
        }
        if (parsed.chartTypes) {
          setChartTypes(parsed.chartTypes);
        }
        setRemountKey((prev) => prev + 1); // force remount on load
        setStatus('Layout loaded');
        setTimeout(() => setStatus(''), 2000);
        return;
      }
      setStatus('No saved layout');
      setTimeout(() => setStatus(''), 2000);
    } catch {
      /* ignore */
    }
  }, [setLayout, setHidden, setChartTypes]);

  return (
    <div className="app-main">
      <div className="toolbar">
        <div className="toolbar-right">
          <GlobalFilters filters={filters} onChange={setFilters} />
        </div>
      </div>

      <div className="toolbar" style={{ marginBottom: 20 }}>
        <LayoutToolbar
          widgets={widgetList}
          hidden={hidden}
          onToggle={toggleWidget}
          onResetLayout={resetLayout}
          onSavePreferred={savePreferredLayout}
          onLoadPreferred={loadPreferredLayout}
          message={status}
          compact={width < 720}
        />
      </div>

      <ResponsiveGridLayout
        key={remountKey}
        width={width}
        className="grid-layout"
        layouts={renderLayouts}
        breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 520, xxs: 0 }}
        cols={{ lg: 12, md: 12, sm: 8, xs: 6, xxs: 4 }}
        rowHeight={56}
        margin={[12, 12]}
        onLayoutChange={handleLayoutChange}
        onBreakpointChange={(bp) => setBreakpoint(bp)}
        isResizable
        isDraggable
        compactType={null}
        preventCollision={false}
        isBounded
        autoSize
      >
        {!hidden.includes('stat-cards') && (
          <div key="stat-cards">
            <div className="widget">
              <div className="widget-body">
                <div className="stat-grid">
                  <StatCard
                    label="Total sales"
                    value={`$${totals.sales.toLocaleString()}`}
                    delta={12}
                    caption="vs last period"
                  />
                  <StatCard
                    label="Active users"
                    value={totals.users.toLocaleString()}
                    delta={8}
                    caption="vs last period"
                  />
                  <StatCard
                    label="Avg engagement"
                    value={`${totals.engagement}%`}
                    delta={3}
                    caption="vs last period"
                  />
                  <StatCard
                    label="Regions"
                    value={filters.region === 'All' ? 'All regions' : filters.region}
                    delta={0}
                    caption="filtered"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {!hidden.includes('sales') && (
          <div key="sales">
            <ChartWidget
              title="Sales Performance"
              data={filteredSeries}
              xKey="date"
              series={[
                { dataKey: 'sales', color: '#2563eb' },
                { dataKey: 'users', color: '#22c55e', stackId: 'users' },
              ]}
              type={chartTypes.sales}
              onTypeChange={(next) => handleChartType('sales', next)}
            />
          </div>
        )}

        {!hidden.includes('engagement') && (
          <div key="engagement">
            <ChartWidget
              title="Engagement Trend"
              data={filteredSeries}
              xKey="date"
              series={[{ dataKey: 'engagement', color: '#a855f7' }]}
              type={chartTypes.engagement}
              onTypeChange={(next) => handleChartType('engagement', next)}
            />
          </div>
        )}

        {!hidden.includes('activity') && (
          <div key="activity">
            <ChartWidget
              title="User Activity by Region"
              data={filteredSeries.map((d) => ({ ...d, value: d.users }))}
              xKey="region"
              series={[{ dataKey: 'value', color: '#f59e0b' }]}
              type={chartTypes.activity}
              onTypeChange={(next) => handleChartType('activity', next)}
            />
          </div>
        )}

        {!hidden.includes('table') && (
          <div key="table">
            <TableWidget data={filteredTable} />
          </div>
        )}
      </ResponsiveGridLayout>
    </div>
  );
}

