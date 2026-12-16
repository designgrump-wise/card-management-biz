import type { CurrencyData } from './currencies';
import type { Transaction } from './transactions';

export type AccountType = 'personal' | 'business';

export type AccountStyle = {
  color: string;
  textColor: string;
  iconName: string;
};

export type AccountFeatures = {
  hasCards: boolean;
  hasAccountDetails: boolean;
  hasSend: boolean;
  hasRequest: boolean;
  hasPaymentLink: boolean;
  hasConvert: boolean;
  moveOnly: boolean;
  hideAddCurrency: boolean;
  singleCurrency: boolean;
  hasParticipants: boolean;
  participantStyle: 'sharing' | 'team' | null;
};

export type CardDefinition = {
  type: 'physical' | 'digital';
  lastFour: string;
  image: string;
  fundingType?: 'credit';
  currency?: 'USD';
};

export type HomeCardConfig = {
  cardTopImage?: string;
  cardBottomImage?: string;
  cardInfoLight: boolean;
};

export type Participant = {
  name: string;
  imgSrc: string;
};

export type AccountDefinition = {
  id: string;
  subPageType: string;
  nameKey: string;
  style: AccountStyle;
  visibleFor: AccountType[];
  features: AccountFeatures;
  getCards: (accountType: AccountType) => CardDefinition[];
  homeCard: HomeCardConfig;
  participants: Participant[];
  getCurrencies: () => CurrencyData[];
  getTransactions: () => Transaction[];
  menuItemKeys: string[];
};

import { currencies } from './currencies';
import { groupCurrencies, groupTransactions } from './group-data';
import { sharedSpendingCurrencies, sharedSpendingTransactions } from './shared-spending-data';
import { jointCurrencies, jointTransactions } from './joint-account-data';
import { youngExplorerCurrencies, youngExplorerTransactions } from './young-explorer-data';
import { GROUP_IDS, suppliesJar, departmentJars } from './jar-data';
import { businessDigitalCardStyles, type BusinessDigitalCardStyle } from './business-card-styles';
import { creditAccount } from './credit-account';

export { GROUP_IDS };

export const accountRegistry: AccountDefinition[] = [
  {
    id: GROUP_IDS.currentAccount,
    subPageType: 'account',
    nameKey: 'home.currentAccount',
    style: { color: '#9FE870', textColor: '#163300', iconName: 'WiseLogo' },
    visibleFor: ['personal', 'business'],
    features: {
      hasCards: true,
      hasAccountDetails: true,
      hasSend: true,
      hasRequest: true,
      hasPaymentLink: true,
      hasConvert: true,
      moveOnly: false,
      hideAddCurrency: false,
      singleCurrency: false,
      hasParticipants: false,
      participantStyle: null,
    },
    getCards: (accountType) => accountType === 'business'
      ? [
          { type: 'physical', lastFour: '5271', image: '/assets/embedded/ecf0bae6de2346a5.webp' },
          { type: 'digital', lastFour: '9034', image: '/assets/embedded/5fecaeea3a05cda9.webp' },
        ]
      : [
          { type: 'physical', lastFour: '8130', image: '/assets/embedded/a28a3e0c946e4d05.webp' },
          { type: 'digital', lastFour: '6663', image: '/assets/embedded/1bf96e6cf8093f06.webp' },
        ],
    homeCard: { cardInfoLight: false },
    participants: [],
    getCurrencies: () => currencies,
    getTransactions: () => [],
    menuItemKeys: ['currentAccount.editCurrentAccount', 'common.statementsAndReports'],
  },
  {
    id: creditAccount.id,
    subPageType: 'credit-account',
    nameKey: 'home.businessCredit',
    style: { color: '#163300', textColor: '#9FE870', iconName: 'WiseLogo' },
    visibleFor: ['business'],
    features: {
      hasCards: true,
      hasAccountDetails: true,
      hasSend: false,
      hasRequest: false,
      hasPaymentLink: false,
      hasConvert: false,
      moveOnly: false,
      hideAddCurrency: true,
      singleCurrency: false,
      hasParticipants: false,
      participantStyle: null,
    },
    getCards: () => [
      { type: 'physical', lastFour: '4829', image: accountRegistry[0].getCards('business')[0].image, fundingType: 'credit', currency: 'USD' },
      { type: 'digital', lastFour: '3012', image: businessDigitalCardStyles.green.image, fundingType: 'credit', currency: 'USD' },
    ],
    homeCard: { cardInfoLight: true },
    participants: [],
    // A credit facility is not cash and must not increase the total balance.
    getCurrencies: () => [],
    getTransactions: () => [],
    menuItemKeys: [],
  },
  {
    id: GROUP_IDS.group,
    subPageType: 'group-account',
    nameKey: 'home.taxes',
    style: { color: '#FFEB69', textColor: '#3a341c', iconName: 'Money' },
    visibleFor: ['business'],
    features: {
      hasCards: true,
      hasAccountDetails: false,
      hasSend: true,
      hasRequest: false,
      hasPaymentLink: false,
      hasConvert: true,
      moveOnly: false,
      hideAddCurrency: false,
      singleCurrency: false,
      hasParticipants: true,
      participantStyle: 'team',
    },
    getCards: () => [
      { type: 'digital', lastFour: '6841', image: '/assets/embedded/5fecaeea3a05cda9.webp' },
      { type: 'digital', lastFour: '2907', image: '/assets/embedded/e5d7ae0abc0cde4c.webp' },
    ],
    homeCard: { cardTopImage: '/assets/embedded/27616f994c83f7aa.jpg', cardBottomImage: '/assets/embedded/18377cfa5264974e.jpg', cardInfoLight: true },
    participants: [
      { name: 'Jamie Reynolds', imgSrc: 'https://www.tapback.co/api/avatar/jamie-reynolds.webp' },
    ],
    getCurrencies: () => groupCurrencies,
    getTransactions: () => groupTransactions,
    menuItemKeys: ['currentAccount.editGroup', 'common.statementsAndReports', 'currentAccount.closeGroup'],
  },
  {
    id: GROUP_IDS.sharedSpending,
    subPageType: 'shared-spending-account',
    nameKey: 'home.sharedSpending',
    style: { color: '#a0e1e1', textColor: '#21231d', iconName: 'People' },
    visibleFor: ['personal'],
    features: {
      hasCards: true,
      hasAccountDetails: false,
      hasSend: true,
      hasRequest: false,
      hasPaymentLink: false,
      hasConvert: true,
      moveOnly: false,
      hideAddCurrency: false,
      singleCurrency: false,
      hasParticipants: true,
      participantStyle: 'sharing',
    },
    getCards: () => [
      { type: 'digital', lastFour: '3491', image: '/assets/embedded/4217195cf8f77669.webp' },
    ],
    homeCard: { cardBottomImage: '/assets/embedded/dc453d4dec943eef.jpg', cardInfoLight: true },
    participants: [
      { name: 'Jamie Reynolds', imgSrc: 'https://www.tapback.co/api/avatar/jamie-reynolds.webp' },
    ],
    getCurrencies: () => sharedSpendingCurrencies,
    getTransactions: () => sharedSpendingTransactions,
    menuItemKeys: ['currentAccount.editSharedSpending', 'common.statementsAndReports', 'currentAccount.closeSharedSpending'],
  },
  {
    id: GROUP_IDS.joint,
    subPageType: 'joint-account',
    nameKey: 'home.jointAccount',
    style: { color: '#FFD7EF', textColor: '#320707', iconName: 'Heart' },
    visibleFor: ['personal'],
    features: {
      hasCards: true,
      hasAccountDetails: true,
      hasSend: true,
      hasRequest: false,
      hasPaymentLink: false,
      hasConvert: true,
      moveOnly: false,
      hideAddCurrency: false,
      singleCurrency: false,
      hasParticipants: true,
      participantStyle: 'sharing',
    },
    getCards: () => [
      { type: 'digital', lastFour: '7215', image: '/assets/embedded/ec8d688401d63923.webp' },
    ],
    homeCard: { cardBottomImage: '/assets/embedded/a311be084024644a.jpg', cardInfoLight: true },
    participants: [
      { name: 'Sarah Chen', imgSrc: 'https://www.tapback.co/api/avatar/sarah-chen.webp' },
    ],
    getCurrencies: () => jointCurrencies,
    getTransactions: () => jointTransactions,
    menuItemKeys: ['currentAccount.editJointAccount', 'common.statementsAndReports'],
  },
  {
    id: GROUP_IDS.youngExplorer,
    subPageType: 'young-explorer-account',
    nameKey: 'home.youngExplorer',
    style: { color: '#FFC091', textColor: '#260A2F', iconName: 'Backpack' },
    visibleFor: ['personal'],
    features: {
      hasCards: true,
      hasAccountDetails: false,
      hasSend: false,
      hasRequest: false,
      hasPaymentLink: false,
      hasConvert: true,
      moveOnly: false,
      hideAddCurrency: false,
      singleCurrency: false,
      hasParticipants: true,
      participantStyle: 'sharing',
    },
    getCards: () => [
      { type: 'physical', lastFour: '5820', image: '/assets/embedded/a28a3e0c946e4d05.webp' },
    ],
    homeCard: { cardInfoLight: false },
    participants: [
      { name: 'Max Berry', imgSrc: 'https://www.tapback.co/api/avatar/max-berry.webp' },
    ],
    getCurrencies: () => youngExplorerCurrencies,
    getTransactions: () => youngExplorerTransactions,
    menuItemKeys: ['currentAccount.editYoungExplorer', 'common.statementsAndReports', 'currentAccount.closeYoungExplorer'],
  },
];

type DepartmentCard = Pick<CardDefinition, 'type' | 'lastFour'> & {
  digitalStyle?: BusinessDigitalCardStyle;
};

const departmentCards: Record<string, DepartmentCard[]> = {
  [GROUP_IDS.supplies]: [
    { type: 'physical', lastFour: '7724' },
    { type: 'digital', lastFour: '4418', digitalStyle: 'aqua' },
    { type: 'digital', lastFour: '2483', digitalStyle: 'green' },
    { type: 'digital', lastFour: '6082', digitalStyle: 'yellow' },
  ],
  [GROUP_IDS.finance]: [
    { type: 'digital', lastFour: '4306', digitalStyle: 'yellow' },
  ],
  [GROUP_IDS.hr]: [],
  [GROUP_IDS.product]: [
    { type: 'digital', lastFour: '8264', digitalStyle: 'aqua' },
    { type: 'digital', lastFour: '3059', digitalStyle: 'green' },
    { type: 'digital', lastFour: '9573', digitalStyle: 'yellow' },
  ],
};

function departmentHomeCard(cards: DepartmentCard[]): HomeCardConfig {
  const front = cards[0]?.digitalStyle;
  const rear = cards[1]?.digitalStyle;
  return {
    cardBottomImage: front ? businessDigitalCardStyles[front].walletBackground : undefined,
    cardTopImage: rear ? businessDigitalCardStyles[rear].walletBackground : undefined,
    cardInfoLight: !!front,
  };
}

// Departments are spending accounts, not savings jars: expose their real cards,
// currencies and transactions through the same registry as the other accounts.
accountRegistry.push(...[suppliesJar, ...departmentJars].map((department): AccountDefinition => ({
  id: department.id,
  subPageType: `department-${department.id}`,
  nameKey: department.nameKey,
  style: { color: department.color, textColor: '#121511', iconName: department.iconName },
  visibleFor: ['business'],
  features: {
    hasCards: true,
    hasAccountDetails: false,
    hasSend: true,
    hasRequest: false,
    hasPaymentLink: false,
    hasConvert: true,
    moveOnly: false,
    hideAddCurrency: false,
    singleCurrency: false,
    hasParticipants: true,
    participantStyle: 'team',
  },
  getCards: () => {
    const physicalCard = accountRegistry[0].getCards('business')[0];
    return departmentCards[department.id].map(({ type, lastFour, digitalStyle }) => ({
      type,
      lastFour,
      image: digitalStyle ? businessDigitalCardStyles[digitalStyle].image : physicalCard.image,
    }));
  },
  homeCard: departmentHomeCard(departmentCards[department.id]),
  participants: [],
  getCurrencies: () => department.currencies,
  getTransactions: () => department.transactions,
  menuItemKeys: ['currentAccount.editGroup', 'common.statementsAndReports', 'currentAccount.closeGroup'],
})));

// --- Lookup helpers ---

export function getAccountBySubPageType(type: string): AccountDefinition | undefined {
  return accountRegistry.find((a) => a.subPageType === type);
}

export function getAccountById(groupId: string): AccountDefinition | undefined {
  return accountRegistry.find((a) => a.id === groupId);
}

export function getAccountByBalanceId(balanceId: string): { account: AccountDefinition; currencyCode: string } | undefined {
  for (const account of accountRegistry) {
    const currency = account.getCurrencies().find((c) => c.balanceId === balanceId);
    if (currency) return { account, currencyCode: currency.code };
  }
  return undefined;
}

export function getVisibleAccounts(accountType: AccountType): AccountDefinition[] {
  return accountRegistry.filter((a) => a.visibleFor.includes(accountType));
}

export function getAllTransactions(accountType: AccountType): Transaction[] {
  return getVisibleAccounts(accountType)
    .flatMap((a) => a.getTransactions());
}

export function getAllCurrencies(accountType: AccountType): CurrencyData[] {
  return getVisibleAccounts(accountType)
    .flatMap((a) => a.getCurrencies());
}

export function getAllCards(accountType: AccountType): (CardDefinition & { accountNameKey: string })[] {
  return getVisibleAccounts(accountType).flatMap((a) => {
    if (!a.features.hasCards) return [];
    return a.getCards(accountType).map((c) => ({ ...c, accountNameKey: a.nameKey }));
  });
}

export type BalanceOwnerFrom = 'home' | 'account' | 'group-account' | 'jar-account' | 'shared-spending-account' | 'joint-account' | 'young-explorer-account';

type BalanceOwnerEntry = {
  code: string;
  from: BalanceOwnerFrom;
  group?: string;
  jarId?: string;
  joint?: boolean;
  youngExplorer?: boolean;
};

export function buildBalanceOwnerMap(): Map<string, BalanceOwnerEntry> {
  const map = new Map<string, BalanceOwnerEntry>();
  for (const account of accountRegistry) {
    const from: BalanceOwnerFrom = account.subPageType === 'account' ? 'home' : account.subPageType as BalanceOwnerFrom;
    const group = account.subPageType === 'group-account' ? 'group'
      : account.subPageType === 'shared-spending-account' ? 'shared-spending'
      : undefined;
    const joint = account.subPageType === 'joint-account' || undefined;
    const youngExplorer = account.subPageType === 'young-explorer-account' || undefined;

    for (const c of account.getCurrencies()) {
      map.set(c.balanceId, { code: c.code, from, group, joint, youngExplorer });
    }
  }
  return map;
}
