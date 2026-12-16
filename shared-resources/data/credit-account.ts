/** Illustrative credit account used by the prototype, not deposited funds. */
export const creditAccount = {
  id: '91420763',
  currency: 'USD' as const,
  limit: 10000,
  statementBalance: 1800,
  currencyCodes: ['GBP', 'EUR', 'USD', 'CAD'],
}

export const creditActivity = [
  { id: 'figma', name: 'Figma', detail: 'Software · David Lister', date: '10 Apr 2026', card: '•• 4829', amount: 144, pending: true },
  { id: 'uber', name: 'Uber', detail: 'Travel · David Lister', date: '10 Apr 2026', card: '•• 3012', amount: 42.80, pending: true },
  { id: 'aws', name: 'Amazon Web Services', detail: 'Software · David Lister', date: '9 Apr 2026', card: '•• 4829', amount: 1248.60, pending: false },
  { id: 'british-airways', name: 'British Airways', detail: 'Travel · David Lister', date: '9 Apr 2026', card: '•• 3012', amount: 486, pending: false },
  { id: 'notion', name: 'Notion', detail: 'Software · David Lister', date: '8 Apr 2026', card: '•• 4829', amount: 96, pending: false },
  { id: 'google', name: 'Google Workspace', detail: 'Software · David Lister', date: '8 Apr 2026', card: '•• 3012', amount: 172.80, pending: false },
  { id: 'staples', name: 'Staples', detail: 'Office supplies · David Lister', date: '7 Apr 2026', card: '•• 4829', amount: 316.80, pending: false },
]

export const creditOwed = creditActivity.reduce((sum, item) => sum + item.amount, 0)
export const creditPending = creditActivity.filter((item) => item.pending).reduce((sum, item) => sum + item.amount, 0)
export const creditAvailable = creditAccount.limit - creditOwed

export function formatCardMoney(value: number, currency = 'GBP', maximumFractionDigits = 2) {
  const symbol = currency === 'USD' ? '$' : '£'
  return `${symbol}${value.toLocaleString('en-GB', { maximumFractionDigits })}`
}
