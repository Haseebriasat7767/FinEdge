const currency = new Intl.NumberFormat('en-PK', {
  style: 'currency',
  currency: 'PKR',
  maximumFractionDigits: 0,
});

const compactCurrency = new Intl.NumberFormat('en-PK', {
  style: 'currency',
  currency: 'PKR',
  notation: 'compact',
  maximumFractionDigits: 1,
});

/** e.g. "PKR 1,250,000" */
export const formatCurrency = (value: number): string => currency.format(value);

/** Currency with leading sign for income, e.g. "+PKR 5,000". */
export const formatSignedCurrency = (value: number): string =>
  `${value > 0 ? '+' : ''}${formatCurrency(value)}`;

/** e.g. "PKR 1.3M" — used for chart axes. */
export const formatCompactCurrency = (value: number): string =>
  compactCurrency.format(value);

/** e.g. "24 Sep 2026" */
export const formatDate = (iso: string): string =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-PK', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

/** Whole days from `iso` until today (positive => in the past). */
export const daysSince = (iso: string): number =>
  Math.floor((Date.now() - new Date(`${iso}T00:00:00`).getTime()) / 86_400_000);

/** Whole days from today until `iso` (negative => overdue). */
export const daysUntil = (iso: string): number => -daysSince(iso);
