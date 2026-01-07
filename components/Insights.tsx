
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';

export const Insights: React.FC = () => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sources, setSources] = useState<any[]>([]);

  const runAnalysis = async () => {
    setLoading(true);
    setAnalysis(null);
    setSources([]);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: "Analyze current market trends for SaaS companies in 2024 and provide tax strategy insights for a company with $10M ARR.",
        config: {
          tools: [{ googleSearch: {} }]
        }
      });

      setAnalysis(response.text || "No insights found.");
      if (response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
          setSources(response.candidates[0].groundingMetadata.groundingChunks);
      }
    } catch (error) {
      setAnalysis("Error gathering intelligence.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-indigo-600 to-blue-700 p-8 rounded-3xl text-white shadow-xl flex justify-between items-center">
        <div className="max-w-xl">
          <h2 className="text-3xl font-bold mb-4">AI Strategic Intelligence</h2>
          <p className="text-blue-100 mb-6">Connect your financial data to Gemini 3 for real-time market grounding, anomaly detection, and growth predictions.</p>
          <button 
            onClick={runAnalysis}
            disabled={loading}
            className="bg-white text-blue-700 px-6 py-3 rounded-xl font-bold hover:bg-blue-50 transition-colors shadow-lg disabled:opacity-50"
          >
            {loading ? 'Processing Deep Search...' : 'Generate Market Analysis'}
          </button>
        </div>
        <div className="hidden lg:block">
            <svg className="w-48 h-48 opacity-20" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
           <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm min-h-[400px]">
             <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                Intelligence Report
             </h3>
             {analysis ? (
               <div className="prose prose-slate max-w-none text-slate-600 whitespace-pre-wrap">
                 {analysis}
               </div>
             ) : (
               <div className="flex items-center justify-center h-[300px] text-slate-400">
                 Run the analysis to see strategic insights
               </div>
             )}
           </div>
        </div>

        <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-4">Verification Sources</h3>
                {sources.length > 0 ? (
                    <div className="space-y-3">
                        {sources.map((s, idx) => (
                            s.web && (
                                <a key={idx} href={s.web.uri} target="_blank" rel="noopener noreferrer" className="block p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-blue-200 transition-colors">
                                    <p className="text-sm font-bold text-slate-800 truncate">{s.web.title}</p>
                                    <p className="text-xs text-blue-600 truncate">{s.web.uri}</p>
                                </a>
                            )
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-slate-400">Sources will appear after analysis.</p>
                )}
            </div>
            
            <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-2xl">
                <h4 className="font-bold text-emerald-800 mb-2">Anomaly Detection</h4>
                <div className="flex items-center gap-3 text-emerald-700">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    <span className="text-sm">No suspicious transactions detected in the last 24h.</span>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};
