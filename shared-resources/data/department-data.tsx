import { Receive } from '@transferwise/icons';
import type { CurrencyData } from './currencies';
import { computeCurrencyBalance, logoUrl, type Transaction } from './transactions';

type DepartmentCurrency = Pick<CurrencyData, 'code' | 'balanceId' | 'name' | 'symbol'> & {
  funding: string;
  purchases: { name: string; domain: string; amount: string }[];
};

function buildDepartmentData(seeds: DepartmentCurrency[]) {
  const transactions: Transaction[] = [
    ...seeds.map((currency): Transaction => ({
      name: 'From current account',
      subtitle: 'Moved by you',
      amount: `+ ${currency.funding} ${currency.code}`,
      isPositive: true,
      icon: <Receive size={24} />,
      date: '8 April',
      currency: currency.code,
    })),
    ...[0, 1].flatMap((index) => seeds.flatMap((currency): Transaction[] => {
      const purchase = currency.purchases[index];
      return purchase ? [{
        name: purchase.name,
        amount: `${purchase.amount} ${currency.code}`,
        isPositive: false,
        imgSrc: logoUrl(purchase.domain),
        date: index === 0 ? '7 April' : '6 April',
        currency: currency.code,
      }] : [];
    })),
  ];
  const currencies: CurrencyData[] = seeds.map(({ funding, purchases, ...currency }) => ({
    ...currency,
    balance: computeCurrencyBalance(currency.code, transactions),
  }));
  return { currencies, transactions };
}

export const engineeringData = buildDepartmentData([
  {
    code: 'GBP', balanceId: '59316028', name: 'British pound', symbol: '£',
    funding: '20,000.00',
    purchases: [
      { name: 'GitHub', domain: 'github.com', amount: '842.37' },
      { name: 'JetBrains', domain: 'jetbrains.com', amount: '665.00' },
    ],
  },
  {
    code: 'USD', balanceId: '41386527', name: 'US dollar', symbol: '$',
    funding: '4,000.00',
    purchases: [
      { name: 'Amazon Web Services', domain: 'aws.amazon.com', amount: '936.42' },
      { name: 'Vercel', domain: 'vercel.com', amount: '223.43' },
    ],
  },
  {
    code: 'EUR', balanceId: '86521439', name: 'Euro', symbol: '€',
    funding: '1,500.00',
    purchases: [{ name: 'Hetzner', domain: 'hetzner.com', amount: '239.22' }],
  },
]);

export const financeData = buildDepartmentData([
  {
    code: 'GBP', balanceId: '67249031', name: 'British pound', symbol: '£',
    funding: '28,000.00',
    purchases: [
      { name: 'Xero', domain: 'xero.com', amount: '249.58' },
      { name: 'Deloitte', domain: 'deloitte.com', amount: '1,400.00' },
    ],
  },
  {
    code: 'EUR', balanceId: '34871692', name: 'Euro', symbol: '€',
    funding: '4,500.00',
    purchases: [{ name: 'DATEV', domain: 'datev.com', amount: '374.30' }],
  },
]);

export const hrData = buildDepartmentData([
  {
    code: 'GBP', balanceId: '19583746', name: 'British pound', symbol: '£',
    funding: '10,000.00',
    purchases: [
      { name: 'Workable', domain: 'workable.com', amount: '649.32' },
      { name: 'Perkbox', domain: 'perkbox.com', amount: '600.00' },
    ],
  },
  {
    code: 'USD', balanceId: '72635184', name: 'US dollar', symbol: '$',
    funding: '1,000.00',
    purchases: [{ name: 'LinkedIn', domain: 'linkedin.com', amount: '364.76' }],
  },
]);

export const productData = buildDepartmentData([
  {
    code: 'GBP', balanceId: '48692715', name: 'British pound', symbol: '£',
    funding: '16,000.00',
    purchases: [
      { name: 'UserTesting', domain: 'usertesting.com', amount: '899.64' },
      { name: 'Maze', domain: 'maze.co', amount: '420.00' },
    ],
  },
  {
    code: 'USD', balanceId: '93516278', name: 'US dollar', symbol: '$',
    funding: '4,000.00',
    purchases: [
      { name: 'Figma', domain: 'figma.com', amount: '529.16' },
      { name: 'Linear', domain: 'linear.app', amount: '220.00' },
    ],
  },
  {
    code: 'EUR', balanceId: '25748369', name: 'Euro', symbol: '€',
    funding: '1,200.00',
    purchases: [{ name: 'Miro', domain: 'miro.com', amount: '259.44' }],
  },
]);
