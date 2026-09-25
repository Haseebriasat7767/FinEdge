import React, { useMemo, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { Invoice, invoiceSubtotal, invoiceTax, invoiceTotal, isInvoiceOverdue, todayIso } from '../types';
import { formatCurrency, formatDate, daysUntil } from '../utils/format';
import { summarize } from '../utils/analytics';

interface DraftItem {
  description: string;
  qty: string;
  rate: string;
}

const emptyItem: DraftItem = { description: '', qty: '1', rate: '' };

const statusStyles = (inv: Invoice): { label: string; classes: string } => {
  if (inv.status === 'Paid') return { label: 'Paid', classes: 'bg-emerald-100 text-emerald-700' };
  if (inv.status === 'Draft') return { label: 'Draft', classes: 'bg-slate-100 text-slate-600' };
  if (isInvoiceOverdue(inv)) return { label: 'Overdue', classes: 'bg-red-100 text-red-700' };
  return { label: 'Pending', classes: 'bg-amber-100 text-amber-700' };
};

export const Invoicing: React.FC = () => {
  const { invoices, transactions, addInvoice, markInvoicePaid, deleteInvoice } = useFinance();

  const [customer, setCustomer] = useState('');
  const [dueDate, setDueDate] = useState(todayIso());
  const [taxRate, setTaxRate] = useState('17');
  const [items, setItems] = useState<DraftItem[]>([{ ...emptyItem }]);
  const [feedback, setFeedback] = useState<string | null>(null);

  const kpi = useMemo(() => summarize(transactions, invoices), [transactions, invoices]);

  const parsedItems = items.map((it) => ({
    description: it.description.trim(),
    qty: parseFloat(it.qty) || 0,
    rate: parseFloat(it.rate) || 0,
  }));

  const subtotal = parsedItems.reduce((s, it) => s + it.qty * it.rate, 0);
  const tax = (subtotal * (parseFloat(taxRate) || 0)) / 100;
  const total = subtotal + tax;

  const isValid =
    customer.trim().length > 0 &&
    parsedItems.every((it) => it.description.length > 0 && it.qty > 0 && it.rate > 0);

  // Average days clients took to pay (from paid invoices)
  const avgDaysToPay = useMemo(() => {
    const paid = invoices.filter((i) => i.status === 'Paid' && i.paidDate);
    if (paid.length === 0) return null;
    const totalDays = paid.reduce((s, i) => {
      const issued = new Date(`${i.issueDate}T00:00:00`).getTime();
      const paidAt = new Date(`${i.paidDate}T00:00:00`).getTime();
      return s + Math.max(0, Math.round((paidAt - issued) / 86_400_000));
    }, 0);
    return Math.round(totalDays / paid.length);
  }, [invoices]);

  const updateItem = (idx: number, patch: Partial<DraftItem>) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  const handleCreate = (asDraft: boolean) => {
    if (!isValid) return;
    addInvoice({
      customer: customer.trim(),
      items: parsedItems,
      taxRate: parseFloat(taxRate) || 0,
      dueDate,
      asDraft,
    });
    setFeedback(`${asDraft ? 'Draft saved' : 'Invoice issued'} — ${formatCurrency(total)} for ${customer.trim()}.`);
    setCustomer('');
    setDueDate(todayIso());
    setTaxRate('17');
    setItems([{ ...emptyItem }]);
    window.setTimeout(() => setFeedback(null), 5000);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Create invoice */}
      <div className="md:col-span-2 space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-slate-800">New Invoice</h3>
            {feedback && (
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2 animate-fade-in">
                {feedback}
              </span>
            )}
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Customer</label>
                <input
                  type="text"
                  value={customer}
                  onChange={(e) => setCustomer(e.target.value)}
                  placeholder="e.g. Systems Limited"
                  className="w-full border border-slate-200 rounded-lg p-3 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-3 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="border rounded-xl border-slate-200 overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-500 text-xs font-bold">
                  <tr>
                    <th className="px-4 py-3">Description</th>
                    <th className="px-4 py-3 w-20">Qty</th>
                    <th className="px-4 py-3 w-32">Rate (PKR)</th>
                    <th className="px-4 py-3 w-32">Total</th>
                    <th className="w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-3">
                        <input
                          className="w-full bg-transparent focus:outline-none"
                          placeholder="Web development services"
                          value={item.description}
                          onChange={(e) => updateItem(idx, { description: e.target.value })}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min="1"
                          className="w-16 bg-transparent focus:outline-none"
                          value={item.qty}
                          onChange={(e) => updateItem(idx, { qty: e.target.value })}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min="0"
                          className="w-28 bg-transparent focus:outline-none"
                          placeholder="100,000"
                          value={item.rate}
                          onChange={(e) => updateItem(idx, { rate: e.target.value })}
                        />
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-700">
                        {formatCurrency(parsedItems[idx].qty * parsedItems[idx].rate)}
                      </td>
                      <td className="pr-3">
                        {items.length > 1 && (
                          <button
                            onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                            className="text-slate-300 hover:text-red-500 transition-colors"
                            title="Remove line"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <button
                onClick={() => setItems((prev) => [...prev, { ...emptyItem }])}
                className="w-full py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-50 transition-colors border-t border-slate-100"
              >
                + Add line item
              </button>
            </div>

            {/* Totals */}
            <div className="flex justify-end">
              <div className="w-64 space-y-2 text-sm">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-700">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between items-center text-slate-500">
                  <span className="flex items-center gap-2">
                    Sales tax
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={taxRate}
                      onChange={(e) => setTaxRate(e.target.value)}
                      className="w-14 border border-slate-200 rounded-lg px-2 py-1 text-xs bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    %
                  </span>
                  <span className="font-semibold text-slate-700">{formatCurrency(tax)}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-slate-800 border-t border-slate-200 pt-2">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => handleCreate(true)}
                disabled={!isValid}
                className="flex-1 px-4 py-3 border border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-slate-50 transition-colors disabled:opacity-40"
              >
                Save as Draft
              </button>
              <button
                onClick={() => handleCreate(false)}
                disabled={!isValid}
                className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100 disabled:opacity-40"
              >
                Issue Invoice
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right column */}
      <div className="space-y-6">
        <div className="bg-blue-900 text-white p-6 rounded-2xl shadow-xl">
          <h4 className="font-bold mb-4">Collection Health</h4>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-blue-200">Open receivables</span>
              <span className="font-bold">{formatCurrency(kpi.pendingReceivables)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-blue-200">Overdue</span>
              <span className={`font-bold ${kpi.overdueCount > 0 ? 'text-red-300' : 'text-emerald-300'}`}>
                {kpi.overdueCount > 0 ? formatCurrency(kpi.overdueReceivables) : 'None'}
              </span>
            </div>
            {avgDaysToPay !== null && (
              <div className="flex justify-between">
                <span className="text-blue-200">Avg. time to payment</span>
                <span className="font-bold">{avgDaysToPay} days</span>
              </div>
            )}
          </div>
          {kpi.overdueCount > 0 && (
            <p className="text-xs text-blue-200 mt-4 border-t border-white/10 pt-3">
              Tip: clients here pay in ~{avgDaysToPay ?? '?'} days on average. A polite reminder with the
              invoice PDF usually clears overdue balances within a week.
            </p>
          )}
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h4 className="font-bold text-slate-800 mb-4">Invoices ({invoices.length})</h4>
          <div className="space-y-3 max-h-[480px] overflow-y-auto slim-scroll pr-1">
            {invoices.map((inv) => {
              const style = statusStyles(inv);
              const dueIn = daysUntil(inv.dueDate);
              return (
                <div key={inv.id} className="p-4 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
                  <div className="flex justify-between items-start mb-1">
                    <div>
                      <p className="font-bold text-sm text-slate-800">{inv.id}</p>
                      <p className="text-xs text-slate-500">{inv.customer}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${style.classes}`}>
                      {style.label}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <p className="font-bold text-slate-800">{formatCurrency(invoiceTotal(inv))}</p>
                    <p className="text-[11px] text-slate-400">
                      {inv.status === 'Paid'
                        ? `Paid ${inv.paidDate ? formatDate(inv.paidDate) : ''}`
                        : dueIn < 0
                          ? `${Math.abs(dueIn)}d overdue`
                          : `Due in ${dueIn}d`}
                    </p>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    {invoiceSubtotal(inv).toLocaleString()} + {inv.taxRate}% tax · {inv.items.length} line{inv.items.length > 1 ? 's' : ''}
                  </div>
                  <div className="flex gap-2 mt-3">
                    {inv.status === 'Pending' && (
                      <button
                        onClick={() => markInvoicePaid(inv.id)}
                        className="flex-1 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg px-3 py-2 transition-colors"
                      >
                        Mark as Paid
                      </button>
                    )}
                    {inv.status === 'Draft' && (
                      <>
                        <button
                          onClick={() => markInvoicePaid(inv.id)}
                          className="flex-1 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg px-3 py-2 transition-colors"
                        >
                          Issue & Settle
                        </button>
                        <button
                          onClick={() => deleteInvoice(inv.id)}
                          className="text-xs font-bold text-red-500 hover:bg-red-50 rounded-lg px-3 py-2 transition-colors"
                        >
                          Discard
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
