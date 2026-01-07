
import React, { useState, useMemo } from 'react';

const initialMockTransactions = [
  { id: 'TX-9021', client: 'Acme Corp', amount: 12500.00, status: 'Completed', date: '2023-10-24', type: 'Income', notes: 'Quarterly payment for licensing.', category: 'Sales', activity: ['Invoice sent: 2023-10-20', 'Payment received: 2023-10-24'] },
  { id: 'TX-9022', client: 'Cloud Servers LLC', amount: -450.25, status: 'Processing', date: '2023-10-24', type: 'Expense', notes: 'Monthly hosting fees.', category: 'Infrastructure', activity: ['Auto-bill triggered: 2023-10-24'] },
  { id: 'TX-9023', client: 'Stripe Payout', amount: 8900.00, status: 'Completed', date: '2023-10-23', type: 'Income', notes: 'Batch payout for Oct 20-22.', category: 'Settlement', activity: ['Stripe transfer initiated: 2023-10-22'] },
  { id: 'TX-9024', client: 'Apple Store', amount: -1299.00, status: 'Completed', date: '2023-10-23', type: 'Expense', notes: 'New MacBook for engineering team.', category: 'Hardware', activity: ['Store purchase: 2023-10-23'] },
  { id: 'TX-9025', client: 'Dribbble Pro', amount: -15.00, status: 'Completed', date: '2023-10-22', type: 'Expense', notes: 'Annual subscription renewal.', category: 'Subscriptions', activity: ['Renewal processed: 2023-10-22'] },
  { id: 'TX-9026', client: 'Netflix Business', amount: -19.99, status: 'Completed', date: '2023-09-15', type: 'Expense', notes: 'Office entertainment.', category: 'Subscriptions', activity: ['Monthly charge: 2023-09-15'] },
  { id: 'TX-9027', client: 'Consulting Fee', amount: 3500.00, status: 'Processing', date: '2023-10-25', type: 'Income', notes: 'Initial deposit for UI overhaul project.', category: 'Service', activity: ['Contract signed: 2023-10-24', 'Deposit requested: 2023-10-24'] },
];

export const Transactions: React.FC = () => {
  const [transactions, setTransactions] = useState(initialMockTransactions);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedTx, setSelectedTx] = useState<any | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form State
  const [newTx, setNewTx] = useState({
    client: '',
    amount: '',
    type: 'Income',
    category: 'General',
    notes: '',
    date: new Date().toISOString().split('T')[0]
  });

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      const matchesSearch = tx.client.toLowerCase().includes(searchTerm.toLowerCase()) || tx.id.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'All' || tx.status === statusFilter;
      const matchesType = typeFilter === 'All' || tx.type === typeFilter;
      
      const txDate = new Date(tx.date);
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;
      
      const matchesDate = (!start || txDate >= start) && (!end || txDate <= end);

      return matchesSearch && matchesStatus && matchesType && matchesDate;
    });
  }, [transactions, searchTerm, statusFilter, typeFilter, startDate, endDate]);

  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `TX-${Math.floor(1000 + Math.random() * 9000)}`;
    const amountNum = parseFloat(newTx.amount) * (newTx.type === 'Expense' ? -1 : 1);
    
    const entry = {
      ...newTx,
      id,
      amount: amountNum,
      status: 'Completed',
      activity: [`Manual entry created: ${new Date().toLocaleString()}`]
    };

    setTransactions([entry, ...transactions]);
    setIsAddModalOpen(false);
    setNewTx({
      client: '',
      amount: '',
      type: 'Income',
      category: 'General',
      notes: '',
      date: new Date().toISOString().split('T')[0]
    });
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
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="md:col-span-1">
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Search</label>
          <input 
            type="text" 
            placeholder="Search transactions..."
            className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Status</label>
          <select 
            className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Completed">Completed</option>
            <option value="Processing">Processing</option>
          </select>
        </div>
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Type</label>
          <select 
            className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="All">All Types</option>
            <option value="Income">Income</option>
            <option value="Expense">Expense</option>
          </select>
        </div>
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">From Date</label>
          <input 
            type="date" 
            className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">To Date</label>
          <input 
            type="date" 
            className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="font-bold text-slate-800">
            {filteredTransactions.length} Transactions Found
          </h3>
          <div className="flex gap-2">
            {(searchTerm || statusFilter !== 'All' || typeFilter !== 'All' || startDate || endDate) && (
              <button 
                onClick={() => {
                  setSearchTerm(''); setStatusFilter('All'); setTypeFilter('All'); setStartDate(''); setEndDate('');
                }}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Clear Filters
              </button>
            )}
            <button className="text-sm font-semibold text-blue-600 hover:text-blue-700">Download CSV</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Transaction ID</th>
                <th className="px-6 py-4">Counterparty</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTransactions.length > 0 ? (
                filteredTransactions.map((tx) => (
                  <tr 
                    key={tx.id} 
                    onClick={() => setSelectedTx(tx)}
                    className="hover:bg-slate-50 transition-colors cursor-pointer group"
                  >
                    <td className="px-6 py-4 text-sm font-mono text-slate-500">{tx.id}</td>
                    <td className="px-6 py-4 font-medium text-slate-800">{tx.client}</td>
                    <td className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">{tx.type}</td>
                    <td className={`px-6 py-4 font-bold ${tx.amount > 0 ? 'text-emerald-600' : 'text-slate-800'}`}>
                      {tx.amount > 0 ? '+' : ''}{tx.amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                        tx.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {tx.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">{tx.date}</td>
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
      </div>

      {/* Manual Add Transaction Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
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
                    value={newTx.client}
                    onChange={e => setNewTx({...newTx, client: e.target.value})}
                    placeholder="e.g. Amazon Web Services"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Amount (USD)</label>
                  <input 
                    required
                    type="number" 
                    step="0.01"
                    className="w-full border border-slate-200 rounded-xl p-3 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    value={newTx.amount}
                    onChange={e => setNewTx({...newTx, amount: e.target.value})}
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Transaction Type</label>
                  <select 
                    className="w-full border border-slate-200 rounded-xl p-3 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    value={newTx.type}
                    onChange={e => setNewTx({...newTx, type: e.target.value})}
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
                    onChange={e => setNewTx({...newTx, date: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Category</label>
                  <select 
                    className="w-full border border-slate-200 rounded-xl p-3 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    value={newTx.category}
                    onChange={e => setNewTx({...newTx, category: e.target.value})}
                  >
                    <option value="General">General</option>
                    <option value="Sales">Sales</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Operations">Operations</option>
                    <option value="Hardware">Hardware</option>
                    <option value="Subscriptions">Subscriptions</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Internal Notes</label>
                  <textarea 
                    rows={3}
                    className="w-full border border-slate-200 rounded-xl p-3 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
                    value={newTx.notes}
                    onChange={e => setNewTx({...newTx, notes: e.target.value})}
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
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h3 className="text-xl font-bold text-slate-800">Transaction Details</h3>
                <p className="text-sm font-mono text-slate-400">{selectedTx.id}</p>
              </div>
              <button 
                onClick={() => setSelectedTx(null)}
                className="p-2 hover:bg-slate-200 rounded-full transition-colors"
              >
                <svg className="w-6 h-6 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto">
              {/* Summary Header */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Counterparty</p>
                  <p className="text-2xl font-bold text-slate-800">{selectedTx.client}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total Amount</p>
                  <p className={`text-3xl font-black ${selectedTx.amount > 0 ? 'text-emerald-600' : 'text-slate-900'}`}>
                    {selectedTx.amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Metadata</p>
                    <div className="bg-slate-50 p-4 rounded-xl space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-500">Status</span>
                        <span className={`text-sm font-bold ${selectedTx.status === 'Completed' ? 'text-emerald-600' : 'text-amber-600'}`}>{selectedTx.status}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-500">Type</span>
                        <span className="text-sm font-bold text-slate-800">{selectedTx.type}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-500">Category</span>
                        <span className="text-sm font-bold text-slate-800">{selectedTx.category}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-500">Date</span>
                        <span className="text-sm font-bold text-slate-800">{selectedTx.date}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Notes</p>
                    <p className="text-sm text-slate-600 bg-blue-50 border border-blue-100 p-4 rounded-xl italic">
                      "{selectedTx.notes || 'No notes provided.'}"
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Recent Activity</p>
                    <div className="relative border-l-2 border-slate-100 ml-2 space-y-6 py-2">
                      {selectedTx.activity.map((act: string, idx: number) => (
                        <div key={idx} className="relative pl-6">
                          <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-blue-500 border-4 border-white shadow-sm"></div>
                          <p className="text-sm text-slate-600">{act}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Attachments</p>
                    <div className="flex items-center gap-3 p-3 border border-dashed border-slate-300 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors group">
                      <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center group-hover:bg-white">
                        <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800">receipt_oct_2023.pdf</p>
                        <p className="text-[10px] text-slate-400">2.4 MB • PDF Document</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-lg transition-colors">Print Receipt</button>
              <button className="px-6 py-2 text-sm font-bold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">Edit Transaction</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
