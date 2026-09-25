import { Invoice, Transaction, todayIso } from '../types';

/** ISO date for `day` of the month `monthsAgo` months before the current one. */
const monthDate = (monthsAgo: number, day: number): string => {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, Math.min(day, 28));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
};

/** ISO date `days` from today (negative => in the past). */
const dayOffset = (days: number): string => {
  const d = new Date(Date.now() + days * 86_400_000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
};

const isPast = (iso: string): boolean => iso <= todayIso();

let seq = 0;
const tx = (
  counterparty: string,
  amount: number,
  type: 'Income' | 'Expense',
  category: string,
  date: string,
  notes = '',
  activity?: string[]
): Transaction => ({
  id: `TX-${9100 + seq++}`,
  counterparty,
  amount,
  type,
  category,
  status: isPast(date) ? 'Completed' : 'Processing',
  date,
  notes,
  activity: activity ?? [`Entry created: ${date}`],
});

/** Recurring revenue amounts per month (oldest -> newest), includes current month. */
const RETAINER = [875_000, 950_000, 950_000, 1_050_000, 980_000, 1_050_000];
const MILESTONE = [520_000, 610_000, 845_000, 460_000, 790_000, 650_000];
const PAYOUT = [168_000, 184_500, 210_000, 196_400, 225_700, 181_200];
const ELECTRICITY = [41_200, 38_900, 47_600, 52_300, 58_900, 49_700];

export const buildSeedTransactions = (): Transaction[] => {
  const list: Transaction[] = [];

  for (let m = 5; m >= 0; m--) {
    list.push(
      tx('Tricon Technologies', RETAINER[5 - m], 'Income', 'Services', monthDate(m, 5),
        'Monthly software development retainer.',
        [`Invoice issued: ${monthDate(m, 1)}`, `Payment cleared: ${monthDate(m, 5)}`]),
      tx('Bazaar Technologies', MILESTONE[5 - m], 'Income', 'Sales', monthDate(m, 18),
        'Milestone payment — marketplace integration.'),
      tx('Daraz Seller Payout', PAYOUT[5 - m], 'Income', 'Settlement', monthDate(m, 22),
        'Bi-weekly marketplace settlement.'),
      tx('Google Workspace', -31_000, 'Expense', 'Software', monthDate(m, 1),
        'Business Starter — 14 seats.'),
      tx('Packages Mall — Office Rent', -185_000, 'Expense', 'Rent', monthDate(m, 2),
        'Suite 704, monthly rent.'),
      tx('Nayatel (Pvt) Ltd', -12_500, 'Expense', 'Utilities', monthDate(m, 8),
        'Corporate fibre — 100 Mbps.'),
      tx('TCS Logistics', -18_400, 'Expense', 'Logistics', monthDate(m, 12),
        'COD remittance & delivery charges.'),
      tx('LESCO', -ELECTRICITY[5 - m], 'Expense', 'Utilities', monthDate(m, 15),
        'Office electricity bill.'),
      tx('HBL Bank Charges', -3_500, 'Expense', 'Bank Charges', monthDate(m, 20),
        'Account maintenance & IBFT fees.'),
      tx('Payroll Disbursement', -720_000, 'Expense', 'Payroll', monthDate(m, 26),
        'Salaries — 9 employees.')
    );
  }

  // One-off entries
  list.push(
    tx('Facebook Ads (Meta)', -64_000, 'Expense', 'Marketing', monthDate(2, 10),
      'Eid campaign — Q3 lead generation.'),
    tx('Facebook Ads (Meta)', -58_500, 'Expense', 'Marketing', monthDate(0, 9),
      'September remarketing campaign.'),
    tx('Apple Store — MacBook Pro 14"', -685_000, 'Expense', 'Hardware', monthDate(1, 14),
      'M4 Pro for the design team.', ['Purchase order approved', 'Device received & enrolled in MDM']),
    tx('Refund — Retailo', -25_000, 'Expense', 'Refunds', monthDate(4, 9),
      'Partial refund on damaged shipment claim.'),
    tx('Careem for Business', -8_400, 'Expense', 'Travel', dayOffset(-6),
      'Client visit rides — Gulberg.'),
    tx('SadaPay Technologies', 350_000, 'Income', 'Services', dayOffset(-1),
      'Discovery-phase deposit — payments dashboard redesign.',
      ['Contract signed', 'Deposit requested', 'Awaiting clearance'])
  );

  return list.sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
};

export const buildSeedInvoices = (): Invoice[] => [
  {
    id: 'INV-2026-014',
    customer: 'Bykea Technologies',
    items: [
      { description: 'Fleet dashboard UI kit — design handoff', qty: 1, rate: 420_000 },
      { description: 'Design system documentation', qty: 12, rate: 9_500 },
    ],
    taxRate: 17,
    issueDate: todayIso(),
    dueDate: dayOffset(14),
    status: 'Draft',
  },
  {
    id: 'INV-2026-013',
    customer: 'SadaPay Technologies',
    items: [
      { description: 'Payments dashboard redesign — discovery phase', qty: 1, rate: 350_000 },
    ],
    taxRate: 17,
    issueDate: dayOffset(-2),
    dueDate: dayOffset(12),
    status: 'Pending',
  },
  {
    id: 'INV-2026-012',
    customer: 'Retailo Technologies',
    items: [
      { description: 'Warehouse PWA — sprint 8 & 9', qty: 2, rate: 275_000 },
      { description: 'On-call support retainer', qty: 1, rate: 60_000 },
    ],
    taxRate: 17,
    issueDate: dayOffset(-24),
    dueDate: dayOffset(-10),
    status: 'Pending',
  },
  {
    id: 'INV-2026-011',
    customer: 'Tricon Technologies',
    items: [{ description: 'Development retainer — August', qty: 1, rate: 950_000 }],
    taxRate: 17,
    issueDate: monthDate(1, 1),
    dueDate: monthDate(1, 15),
    status: 'Paid',
    paidDate: monthDate(1, 5),
  },
  {
    id: 'INV-2026-010',
    customer: 'Bazaar Technologies',
    items: [
      { description: 'Marketplace integration — milestone 3', qty: 1, rate: 610_000 },
      { description: 'QA automation suite', qty: 1, rate: 95_000 },
    ],
    taxRate: 17,
    issueDate: monthDate(2, 3),
    dueDate: monthDate(2, 20),
    status: 'Paid',
    paidDate: monthDate(2, 18),
  },
];
