import { Invoice, Transaction, invoiceTotal, isInvoiceOverdue } from '../types';
import {
  buildLocalInsights,
  detectAnomalies,
  expenseBreakdown,
  summarize,
} from '../utils/analytics';
import { formatCurrency, formatDate } from '../utils/format';

/**
 * Offline fallback assistant. Answers common finance questions directly from
 * the app state so the chat stays useful without a Gemini API key.
 */
export const localAssistantReply = (
  question: string,
  txs: Transaction[],
  invoices: Invoice[]
): string => {
  const q = question.toLowerCase();
  const kpi = summarize(txs, invoices);

  const asks = (...words: string[]) => words.some((w) => q.includes(w));

  if (asks('balance', 'cash position', 'cash on hand', 'net position')) {
    return `Your net cash position is ${formatCurrency(
      kpi.netCashPosition
    )}. This month you earned ${formatCurrency(kpi.monthIncome)} and spent ${formatCurrency(
      kpi.monthExpense
    )}. Open receivables stand at ${formatCurrency(kpi.pendingReceivables)}.`;
  }

  if (asks('overdue', 'late invoice', 'unpaid', 'receivable', 'chase')) {
    const overdue = invoices.filter((i) => i.status === 'Pending' && isInvoiceOverdue(i));
    if (overdue.length === 0) {
      return `Good news — no overdue invoices. You have ${formatCurrency(
        kpi.pendingReceivables
      )} in open receivables, all within terms.`;
    }
    const lines = overdue.map(
      (i) =>
        `• ${i.id} — ${i.customer}: ${formatCurrency(invoiceTotal(i))}, due ${formatDate(i.dueDate)}`
    );
    return `You have ${overdue.length} overdue invoice${overdue.length > 1 ? 's' : ''} worth ${formatCurrency(
      kpi.overdueReceivables
    )}:\n${lines.join('\n')}\nSuggest sending a payment reminder today.`;
  }

  if (asks('expense', 'spend', 'spending', 'cost')) {
    const top = expenseBreakdown(txs).slice(0, 4);
    if (top.length === 0) return 'No expenses recorded yet.';
    const lines = top.map((b) => `• ${b.category}: ${formatCurrency(b.total)}`);
    return `Your top expense categories are:\n${lines.join('\n')}\nTotal expenses this month: ${formatCurrency(
      kpi.monthExpense
    )}.`;
  }

  if (asks('income', 'revenue', 'earn', 'sales')) {
    const delta =
      kpi.incomeDeltaPct === null
        ? ''
        : ` That is ${kpi.incomeDeltaPct >= 0 ? 'up' : 'down'} ${Math.abs(
            kpi.incomeDeltaPct
          ).toFixed(1)}% versus last month.`;
    return `Income this month is ${formatCurrency(kpi.monthIncome)}.${delta} Next-month net forecast: ${formatCurrency(
      kpi.forecastNet
    )}.`;
  }

  if (asks('forecast', 'predict', 'projection', 'next month')) {
    return `Based on your trailing 3-month average, next month's net is forecast at ${formatCurrency(
      kpi.forecastNet
    )}. Open invoices would add ${formatCurrency(kpi.pendingReceivables)} once collected.`;
  }

  if (asks('anomal', 'unusual', 'suspicious', 'fraud')) {
    const anomalies = detectAnomalies(txs);
    if (anomalies.length === 0) return 'No statistically unusual transactions detected. Books look clean.';
    const lines = anomalies.map(
      (t) => `• ${t.counterparty}: ${formatCurrency(-t.amount)} on ${formatDate(t.date)}`
    );
    return `I flagged ${anomalies.length} unusually large expense${anomalies.length > 1 ? 's' : ''}:\n${lines.join(
      '\n'
    )}\nVerify these are one-off purchases, not errors.`;
  }

  if (asks('insight', 'advice', 'tip', 'recommend')) {
    const insights = buildLocalInsights(txs, invoices).slice(0, 3);
    return insights.map((i) => `• ${i.title}: ${i.body}`).join('\n\n');
  }

  if (asks('invoice')) {
    const open = invoices.filter((i) => i.status !== 'Paid');
    if (open.length === 0) return 'All invoices are settled. Create a new one from the Sales & Invoicing tab.';
    const lines = open.map(
      (i) => `• ${i.id} — ${i.customer}: ${formatCurrency(invoiceTotal(i))} (${i.status}, due ${formatDate(i.dueDate)})`
    );
    return `Open invoices:\n${lines.join('\n')}`;
  }

  if (asks('hello', 'hi', 'salam', 'hey')) {
    return 'Hello! Ask me about your balance, revenue, expenses, overdue invoices, or forecast.';
  }

  if (asks('tax')) {
    return 'Invoices here apply sales tax automatically at the rate you choose (default 17%). For filings, export your ledger CSV from the Transactions tab and share it with your accountant.';
  }

  return `I can answer questions about your live data: "What is my balance?", "Any overdue invoices?", "Top expenses?", "Revenue this month?", "Forecast next month?", or "Any unusual transactions?"`;
};

export const ASSISTANT_SUGGESTIONS = [
  'What is my cash position?',
  'Any overdue invoices?',
  'Top expenses this quarter?',
  'Forecast next month',
  'Any unusual transactions?',
];
