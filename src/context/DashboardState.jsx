import { createContext, useContext } from 'react';
import { formatISO, subDays } from 'date-fns';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { defaultLayout } from '../data/mockData.js';

const DashboardStateContext = createContext(null);

// central state for the whole dashboard - filters, layout, widget visibility, etc.
export function DashboardStateProvider({ children }) {
  const [filters, setFilters] = useLocalStorage('global-filters', {
    startDate: formatISO(subDays(new Date(), 30), { representation: 'date' }),
    endDate: formatISO(new Date(), { representation: 'date' }),
    region: 'All',
    preset: '30',
  });

  const [layout, setLayout] = useLocalStorage('layout', defaultLayout);
  const [hidden, setHidden] = useLocalStorage('hidden-widgets', []);
  const [chartTypes, setChartTypes] = useLocalStorage('chart-types', {
    sales: 'bar',
    engagement: 'line',
    activity: 'bar',
  });

  return (
    <DashboardStateContext.Provider
      value={{ filters, setFilters, layout, setLayout, hidden, setHidden, chartTypes, setChartTypes }}
    >
      {children}
    </DashboardStateContext.Provider>
  );
}

export function useDashboardState() {
  const ctx = useContext(DashboardStateContext);
  if (!ctx) {
    throw new Error('useDashboardState must be used within DashboardStateProvider');
  }
  return ctx;
}

