import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFinance } from '../context/FinanceContext';
import {
  buildLocalInsights,
  expenseBreakdown,
  monthlySeries,
  summarize,
} from '../utils/analytics';
import { formatCompactCurrency, formatCurrency, formatDate, formatSignedCurrency } from '../utils/format';

const PIE_COLORS = ['#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#64748b'];

const tooltipStyle = {
  borderRadius: '12px',
  border: '1px solid #e2e8f0',
  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
  fontSize: '13px',
};

export const Dashboard: React.FC = () => {
  const { transactions, invoices } = useFinance();

  const kpi = useMemo(() => summarize(transactions, invoices), [transactions, invoices]);
  const series = useMemo(() => monthlySeries(transactions, 6), [transactions]);
  const breakdown = useMemo(() => expenseBreakdown(transactions).slice(0, 6), [transactions]);
  const insights = useMemo(() => buildLocalInsights(transactions, invoices).slice(0, 2), [transactions, invoices]);
  const recent = transactions.slice(0, 6);

  const totalBreakdown = breakdown.reduce((s, b) => s + b.total, 0);

  return (
    <div className="space-y-6">
      {/* KPI row */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-sm font-medium text-slate-500 mb-1">Net Cash Position</p>
          <h3 className="text-2xl font-bold text-slate-800">{formatCompactCurrency(kpi.netCashPosition)}</h3>
          <span className={`text-xs font-bold ${kpi.monthIncome - kpi.monthExpense >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
            {formatSignedCurrency(kpi.monthIncome - kpi.monthExpense)} this month
          </span>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-sm font-medium text-slate-500 mb-1">Revenue (Month)</p>
          <h3 className="text-2xl font-bold text-slate-800">{formatCompactCurrency(kpi.monthIncome)}</h3>
          {kpi.incomeDeltaPct !== null ? (
            <span className={`text-xs font-bold ${kpi.incomeDeltaPct >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
              {kpi.incomeDeltaPct >= 0 ? '▲' : '▼'} {Math.abs(kpi.incomeDeltaPct).toFixed(1)}% vs last month
            </span>
          ) : (
            <span className="text-xs font-bold text-slate-400">First month on record</span>
          )}
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-sm font-medium text-slate-500 mb-1">Pending Receivables</p>
          <h3 className="text-2xl font-bold text-slate-800">{formatCompactCurrency(kpi.pendingReceivables)}</h3>
          <span className={`text-xs font-bold ${kpi.overdueCount > 0 ? 'text-amber-500' : 'text-emerald-500'}`}>
            {kpi.overdueCount > 0 ? `${kpi.overdueCount} overdue (${formatCompactCurrency(kpi.overdueReceivables)})` : 'All within terms'}
          </span>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-sm font-medium text-slate-500 mb-1">Next-Month Forecast</p>
          <h3 className="text-2xl font-bold text-slate-800">{formatCompactCurrency(kpi.forecastNet)}</h3>
          <span className="text-blue-500 text-xs font-bold">Trailing 3-month net average</span>
        </div>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h4 className="font-bold text-slate-800 mb-6">Income vs Expenses (6 months)</h4>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={(v: number) => formatCompactCurrency(v)} width={80} />
                <Tooltip contentStyle={tooltipStyle} formatter={(value: number | string | undefined) => formatCurrency(Number(value ?? 0))} />
                <Bar name="Income" dataKey="income" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={20} />
                <Bar name="Expense" dataKey="expense" fill="#cbd5e1" radius={[4, 4, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h4 className="font-bold text-slate-800 mb-6">Spend by Category</h4>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={breakdown}
                  dataKey="total"
                  nameKey="category"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                >
                  {breakdown.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} formatter={(value: number | string | undefined) => formatCurrency(Number(value ?? 0))} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-2">
            {breakdown.slice(0, 3).map((b, i) => (
              <div key={b.category} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}></span>
                  {b.category}
                </span>
                <span className="font-semibold text-slate-800">
                  {totalBreakdown > 0 ? `${((b.total / totalBreakdown) * 100).toFixed(0)}%` : '0%'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h4 className="font-bold text-slate-800 mb-4">Recent Transactions</h4>
          <div className="divide-y divide-slate-100">
            {recent.map((t) => (
              <div key={t.id} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${t.amount > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={t.amount > 0 ? 'M7 11l5-5m0 0l5 5m-5-5v12' : 'M17 13l-5 5m0 0l-5-5m5 5V6'} />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800 truncate">{t.counterparty}</p>
                    <p className="text-xs text-slate-400">{t.category} · {formatDate(t.date)}</p>
                  </div>
                </div>
                <p className={`font-bold shrink-0 ${t.amount > 0 ? 'text-emerald-600' : 'text-slate-800'}`}>
                  {formatSignedCurrency(t.amount)}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h4 className="font-bold text-slate-800 mb-4">Net Cash Flow Trend</h4>
            <div className="h-[140px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={series}>
                  <defs>
                    <linearGradient id="netGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(value: number | string | undefined) => formatCurrency(Number(value ?? 0))} />
                  <Area name="Net" type="monotone" dataKey="net" stroke="#10b981" strokeWidth={2.5} fill="url(#netGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-6 rounded-2xl text-white shadow-xl">
            <h4 className="font-bold mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              Smart Insights
            </h4>
            <div className="space-y-4">
              {insights.map((i, idx) => (
                <div key={idx} className="flex gap-3">
                  <span className={`mt-1 w-2 h-2 rounded-full shrink-0 ${i.tone === 'critical' ? 'bg-red-400' : i.tone === 'warning' ? 'bg-amber-400' : i.tone === 'positive' ? 'bg-emerald-400' : 'bg-blue-400'}`}></span>
                  <div>
                    <p className="text-sm font-semibold">{i.title}</p>
                    <p className="text-xs text-slate-300 leading-relaxed">{i.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
