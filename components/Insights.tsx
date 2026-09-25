import React, { useMemo, useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { GEMINI_TEXT_MODEL, getGemini, hasGeminiKey } from '../services/aiClient';
import { Insight, buildFinancialSnapshot, buildLocalInsights, detectAnomalies } from '../utils/analytics';
import { formatCurrency, formatDate } from '../utils/format';

const toneStyles: Record<Insight['tone'], { dot: string; ring: string; label: string }> = {
  positive: { dot: 'bg-emerald-500', ring: 'border-emerald-100 bg-emerald-50/40', label: 'Opportunity' },
  warning: { dot: 'bg-amber-500', ring: 'border-amber-100 bg-amber-50/40', label: 'Watch out' },
  critical: { dot: 'bg-red-500', ring: 'border-red-100 bg-red-50/40', label: 'Action needed' },
  info: { dot: 'bg-blue-500', ring: 'border-blue-100 bg-blue-50/40', label: 'FYI' },
};

export const Insights: React.FC = () => {
  const { transactions, invoices } = useFinance();

  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const localInsights = useMemo(() => buildLocalInsights(transactions, invoices), [transactions, invoices]);
  const anomalies = useMemo(() => detectAnomalies(transactions), [transactions]);

  const runAnalysis = async () => {
    const ai = getGemini();
    if (!ai) return;

    setLoading(true);
    setAnalysis(null);
    setError(null);

    try {
      const response = await ai.models.generateContent({
        model: GEMINI_TEXT_MODEL,
        contents: `You are the CFO-grade analyst inside FinEdge Pro, an accounting app for a software services SME in Pakistan (currency: PKR).
Here is the company's current financial snapshot:

${buildFinancialSnapshot(transactions, invoices)}

Write a concise strategic report (max 250 words) with:
1. **Health check** — one paragraph verdict on the books.
2. **Three priorities** — numbered, concrete, referencing the actual numbers above.
3. **One risk** — the single biggest thing to fix this week.
Use PKR figures. No fluff.`,
      });
      setAnalysis(response.text || 'No insights generated.');
    } catch (e) {
      console.error(e);
      setError('Failed to reach the Gemini API. Check your VITE_GEMINI_API_KEY and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="bg-gradient-to-br from-indigo-600 to-blue-700 p-8 rounded-3xl text-white shadow-xl flex justify-between items-center">
        <div className="max-w-xl">
          <h2 className="text-3xl font-bold mb-3">AI Strategic Intelligence</h2>
          <p className="text-blue-100 mb-6">
            Your live ledger feeds a local analytics engine for instant insights — and Gemini can produce a
            deep strategic report grounded in your actual numbers.
          </p>
          {hasGeminiKey ? (
            <button
              onClick={runAnalysis}
              disabled={loading}
              className="bg-white text-blue-700 px-6 py-3 rounded-xl font-bold hover:bg-blue-50 transition-colors shadow-lg disabled:opacity-50"
            >
              {loading ? 'Analysing your books…' : 'Generate Deep Analysis'}
            </button>
          ) : (
            <div className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-sm text-blue-100">
              Local insights are active below. Add <code className="font-mono font-bold text-white">VITE_GEMINI_API_KEY</code> to
              your <code className="font-mono font-bold text-white">.env</code> to unlock Gemini deep analysis.
            </div>
          )}
        </div>
        <div className="hidden lg:block">
          <svg className="w-48 h-48 opacity-20" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* AI report / insight feed */}
        <div className="lg:col-span-2 space-y-6">
          {(analysis || loading || error) && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm animate-slide-up">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                Gemini Deep Analysis
              </h3>
              {loading && (
                <div className="space-y-3 animate-pulse py-4">
                  <div className="h-3 bg-slate-100 rounded w-11/12"></div>
                  <div className="h-3 bg-slate-100 rounded w-full"></div>
                  <div className="h-3 bg-slate-100 rounded w-9/12"></div>
                  <div className="h-3 bg-slate-100 rounded w-10/12"></div>
                </div>
              )}
              {error && <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl p-4">{error}</p>}
              {analysis && (
                <div className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">{analysis}</div>
              )}
            </div>
          )}

          <div>
            <h3 className="font-bold text-slate-700 mb-4">Live Insight Feed — computed from your data</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {localInsights.map((insight, idx) => {
                const style = toneStyles[insight.tone];
                return (
                  <div key={idx} className={`p-5 rounded-2xl border ${style.ring}`}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`w-2 h-2 rounded-full ${style.dot}`}></span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{style.label}</span>
                    </div>
                    <p className="font-bold text-slate-800 text-sm mb-1">{insight.title}</p>
                    <p className="text-xs text-slate-500 leading-relaxed">{insight.body}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Side column */}
        <div className="space-y-6">
          <div className={`border p-6 rounded-2xl ${anomalies.length > 0 ? 'bg-amber-50 border-amber-100' : 'bg-emerald-50 border-emerald-100'}`}>
            <h4 className={`font-bold mb-2 ${anomalies.length > 0 ? 'text-amber-800' : 'text-emerald-800'}`}>
              Anomaly Detection
            </h4>
            {anomalies.length > 0 ? (
              <div className="space-y-3">
                <p className="text-sm text-amber-700">{anomalies.length} unusually large expense{anomalies.length > 1 ? 's' : ''} flagged:</p>
                {anomalies.map((t) => (
                  <div key={t.id} className="bg-white/70 rounded-xl p-3 text-sm">
                    <p className="font-bold text-slate-800">{t.counterparty}</p>
                    <p className="text-xs text-slate-500">{formatCurrency(-t.amount)} · {formatDate(t.date)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-3 text-emerald-700">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                <span className="text-sm">No suspicious transactions detected.</span>
              </div>
            )}
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h4 className="font-bold text-slate-800 mb-3">How the engine works</h4>
            <ul className="space-y-3 text-sm text-slate-500">
              <li className="flex gap-3"><span className="text-blue-500 font-bold">1</span>Every change to the ledger re-computes KPIs instantly — no server needed.</li>
              <li className="flex gap-3"><span className="text-blue-500 font-bold">2</span>Rules check receivables aging, spend concentration, MoM trends and 2σ anomalies.</li>
              <li className="flex gap-3"><span className="text-blue-500 font-bold">3</span>With a Gemini key, the same snapshot is sent for a strategic deep-dive.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
