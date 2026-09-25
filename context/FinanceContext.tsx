import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { Invoice, Transaction, invoiceTotal, todayIso } from '../types';
import { buildSeedInvoices, buildSeedTransactions } from '../data/seed';

interface FinanceState {
  transactions: Transaction[];
  invoices: Invoice[];
}

export interface NewTransactionInput {
  counterparty: string;
  amount: number;
  type: 'Income' | 'Expense';
  category: string;
  date: string;
  notes?: string;
}

export interface NewInvoiceInput {
  customer: string;
  items: { description: string; qty: number; rate: number }[];
  taxRate: number;
  dueDate: string;
  asDraft: boolean;
}

type Action =
  | { type: 'ADD_TRANSACTION'; payload: NewTransactionInput }
  | { type: 'DELETE_TRANSACTION'; id: string }
  | { type: 'ADD_INVOICE'; payload: NewInvoiceInput }
  | { type: 'MARK_INVOICE_PAID'; id: string }
  | { type: 'DELETE_INVOICE'; id: string }
  | { type: 'RESET_ALL' };

const STORAGE_KEY = 'finedge-state-v1';

const nextId = (prefix: string, existing: string[]): string => {
  const max = existing.reduce((acc, id) => {
    const n = parseInt(id.replace(/\D/g, ''), 10);
    return Number.isFinite(n) && n > acc ? n : acc;
  }, 0);
  return `${prefix}-${max + 1}`;
};

const financeReducer = (state: FinanceState, action: Action): FinanceState => {
  switch (action.type) {
    case 'ADD_TRANSACTION': {
      const input = action.payload;
      const signed = Math.abs(input.amount) * (input.type === 'Expense' ? -1 : 1);
      const entry: Transaction = {
        id: nextId('TX', state.transactions.map((t) => t.id)),
        counterparty: input.counterparty,
        amount: signed,
        type: input.type,
        category: input.category,
        status: 'Completed',
        date: input.date,
        notes: input.notes,
        activity: [`Manual entry created: ${todayIso()}`],
      };
      return { ...state, transactions: [entry, ...state.transactions] };
    }

    case 'DELETE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.filter((t) => t.id !== action.id),
      };

    case 'ADD_INVOICE': {
      const input = action.payload;
      const numeric = state.invoices
        .map((i) => parseInt(i.id.split('-').pop() ?? '0', 10))
        .filter(Number.isFinite);
      const nextNum = Math.max(13, ...numeric) + 1;
      const invoice: Invoice = {
        id: `INV-2026-${String(nextNum).padStart(3, '0')}`,
        customer: input.customer,
        items: input.items,
        taxRate: input.taxRate,
        issueDate: todayIso(),
        dueDate: input.dueDate,
        status: input.asDraft ? 'Draft' : 'Pending',
      };
      return { ...state, invoices: [invoice, ...state.invoices] };
    }

    case 'MARK_INVOICE_PAID': {
      const invoice = state.invoices.find((i) => i.id === action.id);
      if (!invoice || invoice.status === 'Paid') return state;

      const paidDate = todayIso();
      const invoices = state.invoices.map((i) =>
        i.id === action.id ? { ...i, status: 'Paid' as const, paidDate } : i
      );

      const payment: Transaction = {
        id: nextId('TX', state.transactions.map((t) => t.id)),
        counterparty: invoice.customer,
        amount: invoiceTotal(invoice),
        type: 'Income',
        category: 'Sales',
        status: 'Completed',
        date: paidDate,
        notes: `Payment received against ${invoice.id}.`,
        invoiceId: invoice.id,
        activity: [`Invoice ${invoice.id} issued: ${invoice.issueDate}`, `Payment received: ${paidDate}`],
      };
      return { invoices, transactions: [payment, ...state.transactions] };
    }

    case 'DELETE_INVOICE':
      return { ...state, invoices: state.invoices.filter((i) => i.id !== action.id) };

    case 'RESET_ALL':
      return { transactions: buildSeedTransactions(), invoices: buildSeedInvoices() };

    default:
      return state;
  }
};

const loadInitialState = (): FinanceState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as FinanceState;
      if (Array.isArray(parsed.transactions) && Array.isArray(parsed.invoices)) {
        return parsed;
      }
    }
  } catch {
    // Corrupt storage — fall through to seed data.
  }
  return { transactions: buildSeedTransactions(), invoices: buildSeedInvoices() };
};

interface FinanceContextValue extends FinanceState {
  addTransaction: (input: NewTransactionInput) => void;
  deleteTransaction: (id: string) => void;
  addInvoice: (input: NewInvoiceInput) => void;
  markInvoicePaid: (id: string) => void;
  deleteInvoice: (id: string) => void;
  resetAll: () => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(financeReducer, undefined, loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage full/unavailable — app keeps working in-memory.
    }
  }, [state]);

  const value = useMemo<FinanceContextValue>(
    () => ({
      ...state,
      addTransaction: (input) => dispatch({ type: 'ADD_TRANSACTION', payload: input }),
      deleteTransaction: (id) => dispatch({ type: 'DELETE_TRANSACTION', id }),
      addInvoice: (input) => dispatch({ type: 'ADD_INVOICE', payload: input }),
      markInvoicePaid: (id) => dispatch({ type: 'MARK_INVOICE_PAID', id }),
      deleteInvoice: (id) => dispatch({ type: 'DELETE_INVOICE', id }),
      resetAll: () => dispatch({ type: 'RESET_ALL' }),
    }),
    [state]
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
};

export const useFinance = (): FinanceContextValue => {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used inside <FinanceProvider>');
  return ctx;
};
