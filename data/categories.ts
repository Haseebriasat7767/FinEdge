export const INCOME_CATEGORIES = [
  'Sales',
  'Services',
  'Settlement',
  'Refunds',
  'Other Income',
] as const;

export const EXPENSE_CATEGORIES = [
  'Payroll',
  'Rent',
  'Utilities',
  'Software',
  'Marketing',
  'Logistics',
  'Hardware',
  'Travel',
  'Bank Charges',
  'Other',
] as const;

export const categoriesForType = (type: 'Income' | 'Expense'): readonly string[] =>
  type === 'Income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
