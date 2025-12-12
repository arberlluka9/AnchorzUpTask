import { memo, useMemo, useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  createColumnHelper,
} from '@tanstack/react-table';
import { exportCSV, exportPDF } from '../../utils/exportUtils';
import WidgetShell from './WidgetShell.jsx';
import '../../App.css';

const columnHelper = createColumnHelper();

function statusBadge(status) {
  const map = {
    active: 'success',
    'at-risk': 'warning',
    churned: 'danger',
  };
  return <span className={`badge ${map[status]}`}>{status}</span>;
}

function TableWidget({ data }) {
  const [globalFilter, setGlobalFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const columns = useMemo(
    () => [
      columnHelper.accessor('name', {
        header: 'Customer',
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor('plan', {
        header: 'Plan',
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor('region', {
        header: 'Region',
      }),
      columnHelper.accessor('mrr', {
        header: 'MRR',
        cell: (info) => `$${info.getValue().toLocaleString()}`,
      }),
      columnHelper.accessor('status', {
        header: 'Status',
        cell: (info) => statusBadge(info.getValue()),
      }),
      columnHelper.accessor('lastActive', {
        header: 'Last active',
      }),
    ],
    []
  );

  // filter by status before passing to table (global filter handles text search)
  const filteredData = useMemo(() => {
    if (statusFilter === 'all') return data;
    return data.filter((row) => row.status === statusFilter);
  }, [data, statusFilter]);

  const table = useReactTable({
    data: filteredData,
    columns,
    state: {
      globalFilter,
    },
    globalFilterFn: 'includesString',
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const handleExport = () => {
    const rows = table.getRowModel().rows.map((row) => row.original);
    exportCSV('accounts', rows);
  };

  const handlePDF = () => {
    const rows = table.getRowModel().rows.map((row) => [
      row.original.name,
      row.original.plan,
      row.original.region,
      `$${row.original.mrr.toLocaleString()}`,
      row.original.status,
      row.original.lastActive,
    ]);
    exportPDF('accounts', ['Customer', 'Plan', 'Region', 'MRR', 'Status', 'Last active'], rows);
  };

  const actions = (
    <>
      <input
        className="input"
        placeholder="Search..."
        value={globalFilter ?? ''}
        onChange={(e) => setGlobalFilter(e.target.value)}
      />
      <select
        className="select"
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
      >
        <option value="all">All</option>
        <option value="active">Active</option>
        <option value="at-risk">At-risk</option>
        <option value="churned">Churned</option>
      </select>
      <button className="button secondary" onClick={handleExport}>
        Export CSV
      </button>
      <button className="button secondary" onClick={handlePDF}>
        Export PDF
      </button>
    </>
  );

  return (
    <WidgetShell title="Accounts Table" actions={actions}>
      <div style={{ overflow: 'auto' }}>
        <table className="table">
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((header) => (
                  <th
                    key={header.id}
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}{' '}
                    {{
                      asc: '▲',
                      desc: '▼',
                    }[header.column.getIsSorted()] ?? ''}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="pagination">
        <button
          className="button secondary"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Prev
        </button>
        <div>
          Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
        </div>
        <button
          className="button secondary"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Next
        </button>
      </div>
    </WidgetShell>
  );
}

export default memo(TableWidget);

