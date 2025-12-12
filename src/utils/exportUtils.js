import Papa from 'papaparse';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// simple CSV export using papaparse
export function exportCSV(filename, rows) {
  const csv = Papa.unparse(rows);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

// PDF export for tables using jsPDF + autotable
export function exportPDF(filename, columns, rows) {
  const doc = new jsPDF();
  doc.text(filename, 14, 14);
  autoTable(doc, {
    startY: 20,
    head: [columns],
    body: rows,
  });
  doc.save(`${filename}.pdf`);
}

