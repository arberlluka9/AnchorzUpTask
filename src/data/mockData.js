import { addDays, subDays, formatISO } from 'date-fns';

const regions = ['North', 'South', 'East', 'West'];
const categories = ['SaaS', 'Services', 'Hardware'];

const today = new Date();

const makeSeries = (daysBack = 60) =>
  Array.from({ length: daysBack }).map((_, idx) => {
    const date = subDays(today, daysBack - idx);
    return {
      date: formatISO(date, { representation: 'date' }),
      region: regions[(idx + 1) % regions.length],
      category: categories[idx % categories.length],
      sales: Math.round(5000 + Math.random() * 8000),
      users: Math.round(200 + Math.random() * 600),
      engagement: Math.round(40 + Math.random() * 55),
    };
  });

export const timeSeries = makeSeries();

export const tableRows = Array.from({ length: 120 }).map((_, idx) => ({
  id: idx + 1,
  name: `Customer ${idx + 1}`,
  plan: categories[idx % categories.length],
  region: regions[idx % regions.length],
  mrr: Math.round(300 + Math.random() * 1200),
  status: ['active', 'at-risk', 'churned'][idx % 3],
  lastActive: formatISO(addDays(today, -idx % 45), { representation: 'date' }),
}));

export const defaultLayout = [
  { i: 'stat-cards', x: 0, y: 0, w: 12, h: 3, minH: 2, minW: 12, maxW: 12 },
  { i: 'sales', x: 0, y: 3, w: 6, h: 6, minH: 4, minW: 4, maxW: 6 },
  { i: 'engagement', x: 6, y: 3, w: 6, h: 6, minH: 4, minW: 4, maxW: 6 },
  { i: 'activity', x: 0, y: 9, w: 6, h: 6, minH: 4, minW: 4, maxW: 6 },
  { i: 'table', x: 6, y: 9, w: 6, h: 7, minH: 5, minW: 4, maxW: 6 },
];

export const widgetList = [
  { id: 'stat-cards', title: 'KPI Overview' },
  { id: 'sales', title: 'Sales Performance' },
  { id: 'engagement', title: 'Engagement' },
  { id: 'activity', title: 'User Activity' },
  { id: 'table', title: 'Accounts Table' },
];

