import type { Transaction } from './transactions';

export const spendCategories = [
  'Travel',
  'Office Supplies',
  'Software',
  'Marketing',
  'Meals',
  'Professional Services',
  'Taxes & Fees',
  'General',
] as const;

export type SpendCategory = (typeof spendCategories)[number];

export type CategoryBudget = {
  category: SpendCategory;
  monthlyLimit: number;
};

export const categoryBudgets: CategoryBudget[] = [
  { category: 'Travel', monthlyLimit: 1200 },
  { category: 'Office Supplies', monthlyLimit: 900 },
  { category: 'Software', monthlyLimit: 1400 },
  { category: 'Marketing', monthlyLimit: 4200 },
  { category: 'Meals', monthlyLimit: 800 },
  { category: 'Professional Services', monthlyLimit: 5500 },
  { category: 'Taxes & Fees', monthlyLimit: 6500 },
  { category: 'General', monthlyLimit: 2400 },
];

export const spendAccounts = [
  { value: 'all', label: 'All accounts' },
  { value: 'current', label: 'Current account' },
  { value: 'growth', label: 'Growth account' },
  { value: 'travel', label: 'Travel account' },
] as const;

export const spendGroups = [
  { value: 'all', label: 'All groups' },
  { value: 'Company', label: 'Company' },
  { value: 'Growth team', label: 'Growth team' },
  { value: 'Operations', label: 'Operations' },
  { value: 'Leadership', label: 'Leadership' },
] as const;

export function getSpendTransactions(transactions: Transaction[]): Transaction[] {
  return transactions.filter(
    (transaction) =>
      !transaction.isPositive &&
      !transaction.conversion &&
      transaction.spendAmountGbp !== undefined &&
      transaction.category !== undefined &&
      transaction.dateISO !== undefined,
  );
}

export function sumSpend(transactions: Transaction[]): number {
  return transactions.reduce((total, transaction) => total + (transaction.spendAmountGbp ?? 0), 0);
}

export function spendByCategory(transactions: Transaction[]) {
  return spendCategories
    .map((category) => ({
      category,
      amount: sumSpend(transactions.filter((transaction) => transaction.category === category)),
      limit: categoryBudgets.find((budget) => budget.category === category)?.monthlyLimit ?? 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function spendByDay(transactions: Transaction[]) {
  const totals = new Map<string, number>();
  transactions.forEach((transaction) => {
    if (!transaction.dateISO) return;
    totals.set(transaction.dateISO, (totals.get(transaction.dateISO) ?? 0) + (transaction.spendAmountGbp ?? 0));
  });
  return [...totals.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, amount]) => ({ date, amount }));
}
