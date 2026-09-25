import {
  Invoice,
  Transaction,
  invoiceTotal,
  isInvoiceOverdue,
  todayIso,
} from '../types';
import { formatCurrency } from './format';

export interface MonthPoint {
  name: string;
  income: number;
  expense: number;
  net: number;
}

export interface KpiSummary {
  monthIncome: number;
  monthExpense: number;
  prevMonthIncome: number;
  incomeDeltaPct: number | null;
  netCashPosition: number;
  pendingReceivables: number;
  overdueReceivables: number;
  overdueCount: number;
  forecastNet: number;
}

const monthKey = (iso: string) => iso.slice(0, 7);

const currentMonthKey = () => todayIso().slice(0, 7);

const prevMonthKey = () => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth() - 1, 1).toISOString().slice(0, 7);
};

const completed = (txs: Transaction[]) => txs.filter((t) => t.status === 'Completed');

export const summarize = (txs: Transaction[], invoices: Invoice[]): KpiSummary => {
  const done = completed(txs);
  const curKey = currentMonthKey();
  const prevKey = prevMonthKey();

  const sumFor = (key: string, dir: 'in' | 'out') =>
    done
      .filter((t) => monthKey(t.date) === key && (dir === 'in' ? t.amount > 0 : t.amount < 0))
      .reduce((s, t) => s + Math.abs(t.amount), 0);

  const monthIncome = sumFor(curKey, 'in');
  const monthExpense = sumFor(curKey, 'out');
  const prevMonthIncome = sumFor(prevKey, 'in');

  const open = invoices.filter((i) => i.status === 'Pending');
  const pendingReceivables = open.reduce((s, i) => s + invoiceTotal(i), 0);
  const overdueInvoices = open.filter(isInvoiceOverdue);
  const overdueReceivables = overdueInvoices.reduce((s, i) => s + invoiceTotal(i), 0);

  return {
    monthIncome,
    monthExpense,
    prevMonthIncome,
    incomeDeltaPct:
      prevMonthIncome > 0 ? ((monthIncome - prevMonthIncome) / prevMonthIncome) * 100 : null,
    netCashPosition: done.reduce((s, t) => s + t.amount, 0),
    pendingReceivables,
    overdueReceivables,
    overdueCount: overdueInvoices.length,
    forecastNet: forecastNextMonth(txs),
  };
};

/** Per-month income/expense/net for the previous `count` months (oldest first). */
export const monthlySeries = (txs: Transaction[], count = 6): MonthPoint[] => {
  const done = completed(txs);
  const now = new Date();
  const points: MonthPoint[] = [];

  for (let m = count - 1; m >= 0; m--) {
    const ref = new Date(now.getFullYear(), now.getMonth() - m, 1);
    const key = ref.toISOString().slice(0, 7);
    const name = ref.toLocaleDateString('en-PK', { month: 'short' });
    const rows = done.filter((t) => monthKey(t.date) === key);
    const income = rows.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
    const expense = rows.filter((t) => t.amount < 0).reduce((s, t) => s - t.amount, 0);
    points.push({ name, income, expense, net: income - expense });
  }
  return points;
};

export interface CategorySlice {
  category: string;
  total: number;
}

/** Expense totals per category, descending. */
export const expenseBreakdown = (txs: Transaction[]): CategorySlice[] => {
  const map = new Map<string, number>();
  for (const t of completed(txs)) {
    if (t.amount < 0) map.set(t.category, (map.get(t.category) ?? 0) + -t.amount);
  }
  return [...map.entries()]
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total);
};

/** Average monthly net across the last 3 *completed* months, plus open receivables. */
export const forecastNextMonth = (txs: Transaction[]): number => {
  const series = monthlySeries(txs, 4).slice(0, 3); // last 3 full months
  if (series.length === 0) return 0;
  const avgNet = series.reduce((s, p) => s + p.net, 0) / series.length;
  return Math.round(avgNet);
};

/** Expense transactions whose magnitude is > mean + 2σ of all expenses. */
export const detectAnomalies = (txs: Transaction[]): Transaction[] => {
  const expenses = completed(txs).filter((t) => t.amount < 0).map((t) => ({ tx: t, v: -t.amount }));
  if (expenses.length < 5) return [];
  const mean = expenses.reduce((s, e) => s + e.v, 0) / expenses.length;
  const variance = expenses.reduce((s, e) => s + (e.v - mean) ** 2, 0) / expenses.length;
  const threshold = mean + 2 * Math.sqrt(variance);
  return expenses.filter((e) => e.v > threshold).map((e) => e.tx);
};

export type InsightTone = 'positive' | 'warning' | 'info' | 'critical';

export interface Insight {
  title: string;
  body: string;
  tone: InsightTone;
}

/** Deterministic, rule-based insights computed from live app data. */
export const buildLocalInsights = (txs: Transaction[], invoices: Invoice[]): Insight[] => {
  const insights: Insight[] = [];
  const kpi = summarize(txs, invoices);

  // 1. Overdue receivables
  if (kpi.overdueCount > 0) {
    insights.push({
      tone: 'critical',
      title: `${kpi.overdueCount} overdue invoice${kpi.overdueCount > 1 ? 's' : ''}`,
      body: `${formatCurrency(kpi.overdueReceivables)} is past due. Send reminders and consider a late-fee clause for repeat offenders.`,
    });
  } else if (kpi.pendingReceivables > 0) {
    insights.push({
      tone: 'info',
      title: 'Receivables on track',
      body: `${formatCurrency(kpi.pendingReceivables)} awaiting collection, none past due.`,
    });
  }

  // 2. Income trend
  if (kpi.incomeDeltaPct !== null) {
    const up = kpi.incomeDeltaPct >= 0;
    insights.push({
      tone: up ? 'positive' : 'warning',
      title: `Revenue ${up ? 'up' : 'down'} ${Math.abs(kpi.incomeDeltaPct).toFixed(1)}% MoM`,
      body: up
        ? `This month has outpaced last month's ${formatCurrency(kpi.prevMonthIncome)}. Keep pipeline momentum by invoicing milestones early.`
        : `Income is trailing last month's ${formatCurrency(kpi.prevMonthIncome)}. Check unsettled marketplace payouts and pending milestones.`,
    });
  }

  // 3. Concentration of spend
  const breakdown = expenseBreakdown(txs);
  const totalExpense = breakdown.reduce((s, b) => s + b.total, 0);
  if (breakdown.length > 0 && totalExpense > 0) {
    const top = breakdown[0];
    const share = (top.total / totalExpense) * 100;
    insights.push({
      tone: share > 60 ? 'warning' : 'info',
      title: `${top.category} is ${share.toFixed(0)}% of all spend`,
      body:
        share > 60
          ? 'Heavy concentration in one cost category increases risk. Review contracts and renegotiate where possible.'
          : `Your largest cost centre is ${top.category} at ${formatCurrency(top.total)}. Spend looks reasonably diversified.`,
    });
  }

  // 4. Anomalies
  const anomalies = detectAnomalies(txs);
  if (anomalies.length > 0) {
    const a = anomalies[0];
    insights.push({
      tone: 'warning',
      title: 'Unusual transaction detected',
      body: `${a.counterparty} (${formatCurrency(-a.amount)} on ${a.date}) is statistically larger than your typical expense. Verify it is a one-off capital purchase.`,
    });
  }

  // 5. Forecast
  insights.push({
    tone: kpi.forecastNet >= 0 ? 'positive' : 'critical',
    title: `Next month forecast: ${formatCurrency(kpi.forecastNet)} net`,
    body:
      kpi.forecastNet >= 0
        ? 'Based on your trailing 3-month average, cash flow should stay positive. A good window to build a reserve or prepay annual software plans.'
        : 'Trailing averages point to a cash outflow. Accelerate collections and defer discretionary spend.',
  });

  return insights;
};

/** Plain-text snapshot of the books, fed to Gemini as grounding context. */
export const buildFinancialSnapshot = (txs: Transaction[], invoices: Invoice[]): string => {
  const kpi = summarize(txs, invoices);
  const breakdown = expenseBreakdown(txs).slice(0, 5);
  const openInvoices = invoices.filter((i) => i.status !== 'Paid');

  return [
    `Net cash position: PKR ${kpi.netCashPosition.toLocaleString()}`,
    `This month: income PKR ${kpi.monthIncome.toLocaleString()}, expenses PKR ${kpi.monthExpense.toLocaleString()}`,
    `Last month income: PKR ${kpi.prevMonthIncome.toLocaleString()}`,
    `Open receivables: PKR ${kpi.pendingReceivables.toLocaleString()} (${kpi.overdueCount} overdue, PKR ${kpi.overdueReceivables.toLocaleString()})`,
    `Forecast next-month net: PKR ${kpi.forecastNet.toLocaleString()}`,
    `Top expense categories: ${breakdown.map((b) => `${b.category} PKR ${b.total.toLocaleString()}`).join('; ')}`,
    `Open invoices: ${openInvoices
      .map((i) => `${i.id} ${i.customer} PKR ${invoiceTotal(i).toLocaleString()} due ${i.dueDate} (${i.status})`)
      .join('; ') || 'none'}`,
    `Total transactions on ledger: ${txs.length}`,
  ].join('\n');
};
