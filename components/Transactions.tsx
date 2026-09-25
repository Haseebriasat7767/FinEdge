import React, { useMemo, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { categoriesForType } from '../data/categories';
import { Transaction } from '../types';
import { downloadCsv } from '../utils/csv';
import { formatCurrency, formatDate, formatSignedCurrency } from '../utils/format';
import { todayIso } from '../types';

const PAGE_SIZE = 12;

export const Transactions: React.FC = () => {
  const { transactions, addTransaction, deleteTransaction } = useFinance();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form state
  const [newTx, setNewTx] = useState({
    counterparty: '',
    amount: '',
    type: 'Income' as 'Income' | 'Expense',
    category: 'Sales',
    notes: '',
    date: todayIso(),
  });

  const allCategories = useMemo(
    () => [...new Set(transactions.map((t) => t.category))].sort(),
    [transactions]
  );

  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        tx.counterparty.toLowerCase().includes(q) || tx.id.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || tx.status === statusFilter;
      const matchesType = typeFilter === 'All' || tx.type === typeFilter;
      const matchesCategory = categoryFilter === 'All' || tx.category === categoryFilter;
      const matchesDate =
        (!startDate || tx.date >= startDate) && (!endDate || tx.date <= endDate);
      return matchesSearch && matchesStatus && matchesType && matchesCategory && matchesDate;
    });
  }, [transactions, searchTerm, statusFilter, typeFilter, categoryFilter, startDate, endDate]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const hasFilters =
    searchTerm || statusFilter !== 'All' || typeFilter !== 'All' || categoryFilter !== 'All' || startDate || endDate;

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('All');
    setTypeFilter('All');
    setCategoryFilter('All');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(newTx.amount);
    if (!Number.isFinite(amount) || amount <= 0) return;

    addTransaction({
      counterparty: newTx.counterparty.trim(),
      amount,
      type: newTx.type,
      category: newTx.category,
      date: newTx.date,
      notes: newTx.notes.trim() || undefined,
    });

    setIsAddModalOpen(false);
    setNewTx({ counterparty: '', amount: '', type: 'Income', category: 'Sales', notes: '', date: todayIso() });
  };

  const handleExport = () => {
    downloadCsv(`finedge-ledger-${todayIso()}.csv`, [
      ['ID', 'Date', 'Counterparty', 'Type', 'Category', 'Amount (PKR)', 'Status', 'Notes'],
      ...filtered.map((t) => [
        t.id,
        t.date,
        t.counterparty,
        t.type,
        t.category,
        t.amount,
        t.status,
        t.notes ?? '',
      ]),
    ]);
  };

  return (
    <div className="space-y-4">
      {/* Action Header */}
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-lg font-bold text-slate-700">Ledger Management</h2>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg shadow-blue-100 transition-all"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
          Add Transaction
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 grid grid-cols-2 md:grid-cols-6 gap-4">
        <div className="col-span-2">
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Search</label>
          <input
            type="text"
            placeholder="Counterparty or ID..."
            className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50"
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Type</label>
          <select
            className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50"
            value={typeFilter}
            onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
          >
            <option value="All">All Types</option>
            <option value="Income">Income</option>
            <option value="Expense">Expense</option>
          </select>
        </div>
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Category</label>
          <select
            className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50"
            value={categoryFilter}
            onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
          >
            <option value="All">All Categories</option>
            {allCategories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">From</label>
          <input
            type="date"
            className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50"
            value={startDate}
            onChange={(e) => { setStartDate(e.target.value); setPage(1); }}
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">To</label>
          <input
            type="date"
            className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50"
            value={endDate}
            onChange={(e) => { setEndDate(e.target.value); setPage(1); }}
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="font-bold text-slate-800">{filtered.length} Transactions Found</h3>
          <div className="flex items-center gap-4">
            {hasFilters && (
              <button onClick={clearFilters} className="text-xs font-semibold text-slate-500 hover:text-slate-800">
                Clear Filters
              </button>
            )}
            <button onClick={handleExport} className="text-sm font-semibold text-blue-600 hover:text-blue-700">
              Download CSV
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Transaction ID</th>
                <th className="px-6 py-4">Counterparty</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paged.length > 0 ? (
                paged.map((tx) => (
                  <tr
                    key={tx.id}
                    onClick={() => setSelectedTx(tx)}
                    className="hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <td className="px-6 py-4 text-sm font-mono text-slate-500">{tx.id}</td>
                    <td className="px-6 py-4 font-medium text-slate-800">{tx.counterparty}</td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded-md">{tx.category}</span>
                    </td>
                    <td className={`px-6 py-4 font-bold ${tx.amount > 0 ? 'text-emerald-600' : 'text-slate-800'}`}>
                      {formatSignedCurrency(tx.amount)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                        tx.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {tx.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">{formatDate(tx.date)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400 italic">
                    No transactions match your current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pageCount > 1 && (
          <div className="p-4 border-t border-slate-100 flex items-center justify-between text-sm">
            <span className="text-slate-500">Page {currentPage} of {pageCount}</span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 rounded-lg border border-slate-200 font-semibold text-slate-600 disabled:opacity-40 hover:bg-slate-50"
              >
                Previous
              </button>
              <button
                onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                disabled={currentPage === pageCount}
                className="px-3 py-1.5 rounded-lg border border-slate-200 font-semibold text-slate-600 disabled:opacity-40 hover:bg-slate-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add Transaction Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-pop-in">
            <div className="p-6 bg-slate-900 text-white flex justify-between items-center">
              <h3 className="text-lg font-bold">Add Manual Transaction</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="hover:text-slate-400">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={handleAddTransaction} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Counterparty / Client</label>
                  <input
                    required
                    type="text"
                    className="w-full border border-slate-200 rounded-xl p-3 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    value={newTx.counterparty}
                    onChange={(e) => setNewTx({ ...newTx, counterparty: e.target.value })}
                    placeholder="e.g. Jazz Business"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Amount (PKR)</label>
                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    className="w-full border border-slate-200 rounded-xl p-3 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    value={newTx.amount}
                    onChange={(e) => setNewTx({ ...newTx, amount: e.target.value })}
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Type</label>
                  <select
                    className="w-full border border-slate-200 rounded-xl p-3 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    value={newTx.type}
                    onChange={(e) => {
                      const type = e.target.value as 'Income' | 'Expense';
                      setNewTx({ ...newTx, type, category: categoriesForType(type)[0] });
                    }}
                  >
                    <option value="Income">Income</option>
                    <option value="Expense">Expense</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Date</label>
                  <input
                    required
                    type="date"
                    className="w-full border border-slate-200 rounded-xl p-3 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    value={newTx.date}
                    onChange={(e) => setNewTx({ ...newTx, date: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Category</label>
                  <select
                    className="w-full border border-slate-200 rounded-xl p-3 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    value={newTx.category}
                    onChange={(e) => setNewTx({ ...newTx, category: e.target.value })}
                  >
                    {categoriesForType(newTx.type).map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Internal Notes</label>
                  <textarea
                    rows={3}
                    className="w-full border border-slate-200 rounded-xl p-3 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
                    value={newTx.notes}
                    onChange={(e) => setNewTx({ ...newTx, notes: e.target.value })}
                    placeholder="Enter any private details..."
                  ></textarea>
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 px-4 py-3 border border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100"
                >
                  Confirm Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Transaction Detail Modal */}
      {selectedTx && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-pop-in">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h3 className="text-xl font-bold text-slate-800">Transaction Details</h3>
                <p className="text-sm font-mono text-slate-400">{selectedTx.id}</p>
              </div>
              <button onClick={() => setSelectedTx(null)} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                <svg className="w-6 h-6 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto slim-scroll">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Counterparty</p>
                  <p className="text-2xl font-bold text-slate-800">{selectedTx.counterparty}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total Amount</p>
                  <p className={`text-3xl font-black ${selectedTx.amount > 0 ? 'text-emerald-600' : 'text-slate-900'}`}>
                    {formatSignedCurrency(selectedTx.amount)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Metadata</p>
                    <div className="bg-slate-50 p-4 rounded-xl space-y-3">
                      <div className="flex justify-between"><span className="text-sm text-slate-500">Status</span><span className={`text-sm font-bold ${selectedTx.status === 'Completed' ? 'text-emerald-600' : 'text-amber-600'}`}>{selectedTx.status}</span></div>
                      <div className="flex justify-between"><span className="text-sm text-slate-500">Type</span><span className="text-sm font-bold text-slate-800">{selectedTx.type}</span></div>
                      <div className="flex justify-between"><span className="text-sm text-slate-500">Category</span><span className="text-sm font-bold text-slate-800">{selectedTx.category}</span></div>
                      <div className="flex justify-between"><span className="text-sm text-slate-500">Date</span><span className="text-sm font-bold text-slate-800">{formatDate(selectedTx.date)}</span></div>
                      {selectedTx.invoiceId && (
                        <div className="flex justify-between"><span className="text-sm text-slate-500">Invoice</span><span className="text-sm font-bold text-blue-600">{selectedTx.invoiceId}</span></div>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Notes</p>
                    <p className="text-sm text-slate-600 bg-blue-50 border border-blue-100 p-4 rounded-xl italic">
                      "{selectedTx.notes || 'No notes provided.'}"
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Activity Trail</p>
                  <div className="relative border-l-2 border-slate-100 ml-2 space-y-6 py-2">
                    {selectedTx.activity.map((act, idx) => (
                      <div key={idx} className="relative pl-6">
                        <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-blue-500 border-4 border-white shadow-sm"></div>
                        <p className="text-sm text-slate-600">{act}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-between gap-3">
              <button
                onClick={() => {
                  if (window.confirm(`Delete ${selectedTx.id}? This cannot be undone.`)) {
                    deleteTransaction(selectedTx.id);
                    setSelectedTx(null);
                  }
                }}
                className="px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                Delete Entry
              </button>
              <button
                onClick={() => setSelectedTx(null)}
                className="px-6 py-2 text-sm font-bold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
