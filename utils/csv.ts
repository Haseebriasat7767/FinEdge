/** Quote a single CSV cell. */
const cell = (value: string | number): string => {
  const s = String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** Build CSV text from rows. */
export const toCsv = (rows: (string | number)[][]): string =>
  rows.map((r) => r.map(cell).join(',')).join('\r\n');

/** Trigger a browser download of generated CSV text. */
export const downloadCsv = (filename: string, rows: (string | number)[][]): void => {
  const blob = new Blob(['﻿' + toCsv(rows)], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
