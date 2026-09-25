# FinEdge Pro

A modern, **offline-first** accounting and finance dashboard for small and medium businesses.
Real-time ledger, smart invoicing, a local analytics engine — with optional **Gemini AI** for
deep analysis, chat, and a live voice assistant.

![Stack](https://img.shields.io/badge/React_19-Vite_6-61dafb) ![Styling](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8) ![Language](https://img.shields.io/badge/TypeScript-strict-blue)

## Features

| Module | What it does |
|---|---|
| **Dashboard** | Live KPIs (cash position, revenue, receivables, forecast), income-vs-expense chart, spend-by-category donut, smart insights |
| **Transactions** | Full ledger with search, type/category/status/date filters, pagination, manual entries, **working CSV export**, delete with confirmation |
| **Sales & Invoicing** | Create invoices with dynamic line items + sales tax, drafts, mark-as-paid (auto-posts a receipt to the ledger), overdue tracking, collection health |
| **AI Insights** | Rule-based local engine (MoM trends, spend concentration, aging receivables, 2σ anomaly detection) that always works, plus optional Gemini deep analysis grounded in your live numbers |
| **AI Assistant** | Floating chat that answers from your live data — via Gemini when a key is set, via the built-in local engine otherwise. Gemini Live voice mode optional |
| **Persistence** | All state lives in `localStorage` (versioned key) with a one-click "Reset demo data" |

## Quickstart

```bash
npm install
npm run dev        # http://localhost:3000
```

The app is fully functional out of the box with demo data for a Pakistani SME (amounts in PKR).

### Enable Gemini AI (optional)

AI features activate automatically when a key is present:

```bash
cp .env.example .env
# then set VITE_GEMINI_API_KEY in .env — get one at https://aistudio.google.com/apikey
```

Restart `npm run dev` after adding the key. Unlocks: assistant chat via Gemini,
voice assistant (Live API), and "Generate Deep Analysis" on the Insights page.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the dev server (port 3000) |
| `npm run typecheck` | TypeScript check (`tsc --noEmit`) |
| `npm run build` | Typecheck + production build to `dist/` |
| `npm run preview` | Serve the production build locally |

## Project structure

```
├── App.tsx                    # Shell: sidebar tabs + header
├── index.tsx / index.css      # Entry point, Tailwind v4 theme
├── context/FinanceContext.tsx # Single source of truth (reducer + localStorage)
├── data/                      # Seed dataset (SME demo) & category lists
├── services/
│   ├── aiClient.ts            # Gemini client factory (graceful no-key fallback)
│   ├── liveService.ts         # Gemini Live API audio session (voice assistant)
│   └── localAssistant.ts      # Offline Q&A over live data
├── utils/
│   ├── analytics.ts           # KPIs, monthly series, forecast, anomalies, insights
│   ├── csv.ts / format.ts     # CSV export, PKR currency & date formatting
└── components/                # Dashboard, Transactions, Invoicing, Insights, AIAssistant, …
```

## Notes

- Currency is **PKR** (`Intl.NumberFormat('en-PK')`); swap it in `utils/format.ts`.
- AI requests send only a small numeric snapshot of the ledger, never raw entry text beyond that summary.
- CI runs `npm ci`, typecheck, and build on every PR (`.github/workflows/ci.yml`).
