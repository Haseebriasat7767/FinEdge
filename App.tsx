import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { Invoicing } from './components/Invoicing';
import { Transactions } from './components/Transactions';
import { Insights } from './components/Insights';
import { AIAssistant } from './components/AIAssistant';
import { ArchitectureInfo } from './components/ArchitectureInfo';

const TITLES: Record<string, { title: string; subtitle: string }> = {
  dashboard: { title: 'Dashboard', subtitle: 'Your business at a glance' },
  transactions: { title: 'Transactions', subtitle: 'Complete ledger of money in and out' },
  invoices: { title: 'Sales & Invoicing', subtitle: 'Create, send and track receivables' },
  insights: { title: 'AI Insights', subtitle: 'Local analytics engine + Gemini deep analysis' },
  architecture: { title: 'Architecture', subtitle: 'How FinEdge Pro is put together' },
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { title, subtitle } = TITLES[activeTab] ?? TITLES.dashboard;

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'transactions': return <Transactions />;
      case 'invoices': return <Invoicing />;
      case 'insights': return <Insights />;
      case 'architecture': return <ArchitectureInfo />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 ml-64 p-8 relative">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{title}</h1>
            <p className="text-slate-500">{subtitle}</p>
          </div>
          <div className="flex items-center gap-4">
            <button
              className="p-2 text-slate-400 hover:text-slate-600"
              title="Notifications"
              aria-label="Notifications"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
            </button>
            <div
              className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold"
              title="Signed in as Admin"
            >
              JD
            </div>
          </div>
        </header>

        {renderContent()}

        {/* Persistent AI Float Button */}
        <AIAssistant />
      </main>
    </div>
  );
};

export default App;
