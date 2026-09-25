export type TransactionType = 'Income' | 'Expense';
export type TransactionStatus = 'Completed' | 'Processing';

export interface Transaction {
  id: string;
  counterparty: string;
  /** Positive for income, negative for expense. */
  amount: number;
  type: TransactionType;
  category: string;
  status: TransactionStatus;
  /** ISO date string (yyyy-mm-dd). */
  date: string;
  notes?: string;
  /** Set when the transaction was auto-created from a paid invoice. */
  invoiceId?: string;
  activity: string[];
}

export type InvoiceStatus = 'Draft' | 'Pending' | 'Paid';

export interface InvoiceItem {
  description: string;
  qty: number;
  rate: number;
}

export interface Invoice {
  id: string;
  customer: string;
  items: InvoiceItem[];
  /** Sales tax percentage, e.g. 17 for 17%. */
  taxRate: number;
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  paidDate?: string;
}

export const invoiceSubtotal = (inv: Invoice): number =>
  inv.items.reduce((sum, item) => sum + item.qty * item.rate, 0);

export const invoiceTax = (inv: Invoice): number =>
  (invoiceSubtotal(inv) * inv.taxRate) / 100;

export const invoiceTotal = (inv: Invoice): number =>
  invoiceSubtotal(inv) + invoiceTax(inv);

export const isInvoiceOverdue = (inv: Invoice): boolean =>
  inv.status === 'Pending' && inv.dueDate < todayIso();

export const todayIso = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
};
