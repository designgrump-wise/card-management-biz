import { Plus } from '@transferwise/icons';
import type { CurrencyData } from './currencies';
import type { Transaction } from './transactions';
import { computeCurrencyBalance } from './transactions';
import { engineeringData, financeData, hrData, productData } from './department-data';

// 8-digit numeric group IDs (matching production URL pattern)
export const GROUP_IDS = {
  currentAccount: '48291035',
  group: '73850214',
  savings: '61724089',
  supplies: '39058162',
  sharedSpending: '83267401',
  joint: '27461830',
  youngExplorer: '15824097',
  finance: '92417063',
  hr: '56382914',
  product: '70943628',
} as const;

export type JarDefinition = {
  id: string;
  nameKey: string;
  color: string;
  iconName: string;
  currencies: CurrencyData[];
  transactions: Transaction[];
};

const savingsTransactions: Transaction[] = [
  { name: 'From GBP', subtitle: 'Moved by you', amount: '+ 75.00 GBP', isPositive: true, icon: <Plus size={24} />, date: '6 April', currency: 'GBP' },
  { name: 'From GBP', subtitle: 'Moved by you', amount: '+ 100.00 GBP', isPositive: true, icon: <Plus size={24} />, date: '23 March', currency: 'GBP' },
  { name: 'From GBP', subtitle: 'Moved by you', amount: '+ 150.00 GBP', isPositive: true, icon: <Plus size={24} />, date: '9 March', currency: 'GBP' },
];

export const savingsJar: JarDefinition = {
  id: GROUP_IDS.savings,
  nameKey: 'home.savings',
  color: '#FFEB69',
  iconName: 'Savings',
  currencies: [
    {
      code: 'GBP',
      balanceId: '82047136',
      name: 'British pound',
      symbol: '£',
      balance: computeCurrencyBalance('GBP', savingsTransactions),
      hasInterest: true,
      interestRate: '3.26%',
      totalReturns: '+1.84 GBP',
    },
  ],
  transactions: savingsTransactions,
};

export const suppliesJar: JarDefinition = {
  id: GROUP_IDS.supplies,
  nameKey: 'home.supplies',
  color: '#A0E1E1',
  iconName: 'Suitcase',
  ...engineeringData,
};

// Retain the existing group IDs and jar lookup for bookmarked department pages.
export const departmentJars: JarDefinition[] = [
  { id: GROUP_IDS.finance, nameKey: 'home.finance', color: '#FFEB69', ...financeData },
  { id: GROUP_IDS.hr, nameKey: 'home.hr', color: '#FFD7EF', ...hrData },
  { id: GROUP_IDS.product, nameKey: 'home.product', color: '#C3FFE8', ...productData },
].map((department) => ({
  ...department,
  iconName: 'Savings',
}));

const extraJarResolvers: ((id: string) => JarDefinition | undefined)[] = [];

export function registerJarResolver(resolver: (id: string) => JarDefinition | undefined) {
  extraJarResolvers.push(resolver);
}

export function getJar(id: string): JarDefinition | undefined {
  if (id === GROUP_IDS.savings) return savingsJar;
  if (id === GROUP_IDS.supplies) return suppliesJar;
  const department = departmentJars.find((jar) => jar.id === id);
  if (department) return department;
  for (const resolve of extraJarResolvers) {
    const found = resolve(id);
    if (found) return found;
  }
  return undefined;
}
