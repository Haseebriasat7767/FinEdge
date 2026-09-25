import React from 'react';

export const ArchitectureInfo: React.FC = () => {
  return (
    <div className="space-y-8 pb-12">
      {/* Current client architecture */}
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
        <h2 className="text-2xl font-bold mb-2 text-slate-800">Current Architecture — Offline-First Client</h2>
        <p className="text-sm text-slate-500 mb-6">
          The app you are running right now. No backend required: state lives in the browser and AI is optional.
        </p>

        <div className="relative p-10 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
          <div className="flex flex-col items-center gap-8">
            <div className="px-6 py-4 bg-blue-600 text-white rounded-xl shadow-lg font-bold text-center">
              React 19 SPA (Vite + Tailwind 4)
            </div>

            <div className="w-px h-8 bg-slate-300"></div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-3xl">
              <div className="px-4 py-3 bg-white border-2 border-blue-500 rounded-xl text-center">
                <p className="font-bold text-blue-600 text-sm">FinanceContext</p>
                <p className="text-[10px] text-slate-400">Reducer state + actions</p>
              </div>
              <div className="px-4 py-3 bg-white border-2 border-emerald-500 rounded-xl text-center">
                <p className="font-bold text-emerald-600 text-sm">localStorage</p>
                <p className="text-[10px] text-slate-400">Versioned persistence</p>
              </div>
              <div className="px-4 py-3 bg-white border-2 border-amber-500 rounded-xl text-center">
                <p className="font-bold text-amber-600 text-sm">Analytics Engine</p>
                <p className="text-[10px] text-slate-400">KPIs · forecast · anomalies</p>
              </div>
              <div className="px-4 py-3 bg-white border-2 border-indigo-500 rounded-xl text-center">
                <p className="font-bold text-indigo-600 text-sm">aiClient (optional)</p>
                <p className="text-[10px] text-slate-400">Gemini text + Live voice</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Target production architecture */}
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
        <h2 className="text-2xl font-bold mb-2 text-slate-800">Target Production Architecture</h2>
        <p className="text-sm text-slate-500 mb-6">The multi-tenant backend this client is designed to plug into.</p>

        <div className="relative p-10 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
           <div className="flex flex-col items-center gap-12">
              <div className="flex gap-12">
                <div className="px-6 py-4 bg-blue-600 text-white rounded-xl shadow-lg font-bold">Client Apps (Web/Mobile)</div>
                <div className="px-6 py-4 bg-slate-800 text-white rounded-xl shadow-lg font-bold">API Gateway</div>
              </div>

              <div className="w-px h-12 bg-slate-300"></div>

              <div className="grid grid-cols-4 gap-4">
                <div className="px-4 py-3 bg-white border-2 border-blue-500 rounded-xl text-center">
                    <p className="font-bold text-blue-600 text-sm">Auth Service</p>
                    <p className="text-[10px] text-slate-400">Identity / RBAC</p>
                </div>
                <div className="px-4 py-3 bg-white border-2 border-emerald-500 rounded-xl text-center">
                    <p className="font-bold text-emerald-600 text-sm">Ledger Service</p>
                    <p className="text-[10px] text-slate-400">High-Volume TPS</p>
                </div>
                <div className="px-4 py-3 bg-white border-2 border-amber-500 rounded-xl text-center">
                    <p className="font-bold text-amber-600 text-sm">Invoice Service</p>
                    <p className="text-[10px] text-slate-400">Event-Driven Billing</p>
                </div>
                <div className="px-4 py-3 bg-white border-2 border-indigo-500 rounded-xl text-center">
                    <p className="font-bold text-indigo-600 text-sm">AI Engine</p>
                    <p className="text-[10px] text-slate-400">Gemini Integration</p>
                </div>
              </div>

              <div className="w-full flex justify-center gap-4">
                <div className="flex-1 max-w-[200px] h-2 bg-slate-300 rounded-full flex items-center justify-center">
                    <span className="bg-slate-50 px-2 text-[10px] font-bold text-slate-500">EVENT BUS (KAFKA)</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-8">
                <div className="px-6 py-4 bg-slate-100 border border-slate-200 rounded-xl text-center">
                    <p className="font-bold text-slate-700 text-sm">Cloud Spanner</p>
                    <p className="text-[10px] text-slate-400">Transactional DB</p>
                </div>
                <div className="px-6 py-4 bg-slate-100 border border-slate-200 rounded-xl text-center">
                    <p className="font-bold text-slate-700 text-sm">BigQuery</p>
                    <p className="text-[10px] text-slate-400">Analytics Data Lake</p>
                </div>
                <div className="px-6 py-4 bg-slate-100 border border-slate-200 rounded-xl text-center">
                    <p className="font-bold text-slate-700 text-sm">GCS</p>
                    <p className="text-[10px] text-slate-400">Document Store</p>
                </div>
              </div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-xl font-bold mb-4">Tech Stack Recommendation</h3>
          <ul className="space-y-4">
            <li className="flex items-start gap-3">
              <div className="w-6 h-6 rounded bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">✓</div>
              <div>
                <p className="font-bold">Backend Framework: Go / Rust</p>
                <p className="text-sm text-slate-500">Optimized for low-latency transaction processing and memory safety.</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-6 h-6 rounded bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">✓</div>
              <div>
                <p className="font-bold">Database: Google Cloud Spanner</p>
                <p className="text-sm text-slate-500">Provides ACID consistency at global scale for financial audits.</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-6 h-6 rounded bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">✓</div>
              <div>
                <p className="font-bold">Intelligence: Gemini 2.5 Series</p>
                <p className="text-sm text-slate-500">Multimodal models for insights, OCR for receipts, and Live API voice commands.</p>
              </div>
            </li>
          </ul>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-xl font-bold mb-4">API Specification (Transaction)</h3>
          <div className="bg-slate-900 rounded-xl p-4 text-xs font-mono text-blue-300">
            <p className="text-emerald-400 mb-2">// POST /v1/ledger/process</p>
            <p>{"{"}</p>
            <p className="ml-4">"transaction_id": "uuid-v4-hash",</p>
            <p className="ml-4">"amount": 1250000,</p>
            <p className="ml-4">"currency": "PKR",</p>
            <p className="ml-4">"idempotency_key": "unique-client-key",</p>
            <p className="ml-4">"source_account": "ACC_8829",</p>
            <p className="ml-4">"dest_account": "ACC_1120",</p>
            <p className="ml-4">"metadata": {"{ \"category\": \"Services-Revenue\" }"}</p>
            <p>{"}"}</p>
          </div>
          <p className="mt-4 text-sm text-slate-500">Endpoints secured with mTLS and JWT-based RBAC, compliant with SOC 2 requirements.</p>
        </div>
      </div>
    </div>
  );
};
