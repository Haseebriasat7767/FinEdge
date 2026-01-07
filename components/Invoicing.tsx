
import React from 'react';

export const Invoicing: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="md:col-span-2 space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold">New Invoice</h3>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold">Send Invoice</button>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Customer</label>
                <select className="w-full border border-slate-200 rounded-lg p-3 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                  <option>Select Customer</option>
                  <option>Apple Inc.</option>
                  <option>Microsoft</option>
                  <option>Stripe</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Due Date</label>
                <input type="date" className="w-full border border-slate-200 rounded-lg p-3 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
              </div>
            </div>
            <div className="border rounded-xl border-slate-200 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 text-slate-500 text-xs font-bold">
                        <tr>
                            <th className="px-4 py-3">Description</th>
                            <th className="px-4 py-3">Qty</th>
                            <th className="px-4 py-3">Rate</th>
                            <th className="px-4 py-3">Total</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        <tr>
                            <td className="px-4 py-4"><input className="w-full bg-transparent focus:outline-none" placeholder="Web Design Services" /></td>
                            <td className="px-4 py-4"><input className="w-12 bg-transparent focus:outline-none" placeholder="1" /></td>
                            <td className="px-4 py-4"><input className="w-24 bg-transparent focus:outline-none" placeholder="5,000" /></td>
                            <td className="px-4 py-4 font-bold">$5,000.00</td>
                        </tr>
                    </tbody>
                </table>
            </div>
          </div>
        </div>
      </div>
      <div className="space-y-6">
        <div className="bg-blue-900 text-white p-6 rounded-2xl shadow-xl">
          <h4 className="font-bold mb-4">AI Invoice Review</h4>
          <p className="text-sm text-blue-200 mb-4">Our AI detected that this customer typically pays 3 days early. We suggest offering a 2% discount for Net-10.</p>
          <button className="w-full bg-white/10 hover:bg-white/20 text-white py-2 rounded-lg text-sm font-bold border border-white/20 transition-colors">
            Apply Recommendation
          </button>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h4 className="font-bold text-slate-800 mb-4">Recent Invoices</h4>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex justify-between items-center pb-4 border-b last:border-0">
                <div>
                  <p className="font-bold text-sm">INV-2023-00{i}</p>
                  <p className="text-xs text-slate-500">Google Workspace</p>
                </div>
                <p className="font-bold text-sm text-emerald-600">$1,200.00</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
