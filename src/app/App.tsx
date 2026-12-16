import { useState, useCallback, useEffect, useRef } from 'react';
import { Container, SnackbarProvider } from '@transferwise/components';
import { ScreenGallery, GALLERY_CSS } from '../components/ScreenGallery';
import { LanguageProvider, useLanguage } from '../context/Language';
import { DatasetProvider, useDataset } from '../context/Dataset';
import { PrototypeNamesProvider, usePrototypeNames } from '../context/PrototypeNames';
import { LiveRatesProvider } from '../context/LiveRates';
import { ShimmerProvider } from '../context/Shimmer';
import { LoadingSkeleton, ScreenSkeleton } from '../components/LoadingSkeleton';
import { TransactionActivityProvider, useTransactionActivity } from '../context/TransactionActivity';
import { SideNav } from '../components/SideNav';
import { TopBar } from '../components/TopBar';
import { AccountIdentity } from '../components/AccountIdentity';
import { SidebarToggleBackdrop } from '../components/SidebarToggleBackdrop';
import { scrollAppToTop } from '../utils/appScroll';
import { MobileNav } from '../components/MobileNav';
import { PrototypeSettings, type CardWidth } from '../components/PrototypeSettings';
import { Home } from '../screens/Home';
import { Cards } from '../screens/Cards';
import { SubscriptionCards } from '../screens/SubscriptionCards';
import { CardRequests } from '../screens/CardRequests';
import { CardsWorkspace } from '../screens/CardsWorkspace';
import { CardSpendingLinks } from '../components/CardSpendingLinks';
import { sampleCardBudgets, type SpendingSelection } from '../data/card-spending';
import { CardDetails } from '../screens/CardDetails';
import { getCardDetails, type CardDetail } from '@shared/data/card-details';
import { Transactions } from '../screens/Transactions';
import { TransactionDetails } from '../screens/TransactionDetails';
import { Payments } from '../screens/Payments';
import { Recipients } from '../screens/Recipients';
import { Insights } from '../screens/Insights';
import { Account } from '../screens/Account';
import { AccountPage } from '../screens/AccountPage';
import { CurrencyPage } from '../screens/CurrencyPage';
import { AccountDetailsList } from '../screens/AccountDetailsList';
import { AccountDetailsPage } from '../screens/AccountDetailsPage';
import { Team } from '../screens/Team';
import { OpenPlus } from '../screens/OpenPlus';
import { TravelHub } from '../screens/TravelHub';
import { Budgets } from '../screens/Budgets';
import { Policies } from '../screens/Policies';
import { Expenses } from '../screens/Expenses';
import { ChartOfAccounts } from '../screens/ChartOfAccounts';
import { Credit } from '../screens/Credit';
import { Integrations } from '../screens/Integrations';
import { AddMoneyFlow } from '../flows/AddMoneyFlow';
import { ConvertFlow } from '../flows/ConvertFlow';
import { SendFlow } from '../flows/SendFlow';
import { RequestFlow } from '../flows/RequestFlow';
import { PaymentLinkFlow } from '../flows/PaymentLinkFlow';
import { OrderCardFlow } from '../flows/OrderCardFlow';
import { personalNav, businessNav } from '../data/nav';
import { useActiveCurrencies, useActiveJars } from '../hooks/useDatasetData';
import { useAllCards, useVisibleAccounts } from '../hooks/useAccountRegistry';
import { useCardholders } from '../hooks/useCardholders';
import { accountRegistry, getAccountById, getAccountBySubPageType, buildBalanceOwnerMap, type AccountStyle } from '@shared/data/account-registry';
import { getJar, GROUP_IDS } from '@shared/data/jar-data';
const shellCorpAvatar = '/legacy/src/imports/Shell_Corp.png';
import { davidListerAvatar } from '@shared/data/user-avatars';
import type { SpendCategory } from '@shared/data/budgets-data';

export type AccountType = 'personal' | 'business';

type SubPage =
  | { type: 'account' }
  | { type: 'group-account' }
  | { type: 'shared-spending-account' }
  | { type: 'joint-account' }
  | { type: 'young-explorer-account' }
  | { type: 'credit-account' }
  | { type: 'jar-account'; jarId: string }
  | { type: 'currency'; code: string; from?: 'account' | 'home' | 'group-account' | 'jar-account' | 'shared-spending-account' | 'joint-account' | 'young-explorer-account'; group?: string; jarId?: string; joint?: boolean; youngExplorer?: boolean }
  | { type: 'account-details-list'; from: string; accountScope?: string }
  | { type: 'account-details'; code: string; from: 'currency' | 'account-details-list' | 'payments'; group?: string; listFrom?: string; joint?: boolean; youngExplorer?: boolean }
  | { type: 'travel-hub' }
  | { type: 'card-details'; cardId: string; from?: 'Home' | 'Cards' }
  | null;

function getInitials(name: string): string {
  return name.split(/\s+/).map((w) => w[0] || '').join('').toUpperCase();
}

type SendRecipient = {
  name: string;
  subtitle: string;
  avatarUrl?: string;
  initials?: string;
  hasFastFlag: boolean;
  badgeFlagCode?: string;
};

type ActiveFlow =
  | { type: 'add-money'; defaultCurrency: string; accountLabel: string; accountStyle: AccountStyle }
  | { type: 'convert'; fromCurrency: string; toCurrency: string; accountLabel: string; toAccountLabel?: string; group?: string; jarId?: string; accountStyle: AccountStyle; toAccountStyle?: AccountStyle }
  | { type: 'send'; defaultCurrency: string; accountLabel: string; group?: string; accountStyle: AccountStyle; recipient?: SendRecipient; prefillAmount?: number; prefillReceiveAmount?: number; startStep?: 'recipient' | 'amount'; forcedReceiveCurrency?: string; step?: string; forceClose?: boolean }
  | { type: 'request'; defaultCurrency: string; accountLabel: string; group?: string; accountStyle?: AccountStyle; step?: string; startStep?: 'recipient' | 'request'; recipient?: SendRecipient }
  | { type: 'payment-link'; defaultCurrency: string; accountLabel: string; group?: string; accountStyle?: AccountStyle }
  | { type: 'order-card' }
  | { type: 'open-plus' }
  | null;

function flowToPath(flow: ActiveFlow): string | null {
  if (!flow) return null;
  switch (flow.type) {
    case 'send': return `/send/${flow.step ?? 'recipient'}`;
    case 'request': return `/request/${flow.step ?? 'recipient'}`;
    case 'convert': return '/convert';
    case 'add-money': return '/add';
    case 'payment-link': return '/request';
    case 'order-card': return '/cards/order';
    case 'open-plus': return '/open';
  }
}

// ── URL ↔ State routing helpers ──────────────────────────────────────────────

import { currencies } from '@shared/data/currencies';
import { businessCurrencies } from '@shared/data/business-currencies';
import { commonCurrencies, commonBusinessCurrencies } from '@shared/data/common-currencies';
import { savingsJar, suppliesJar, departmentJars } from '@shared/data/jar-data';

const balanceOwnerMap = buildBalanceOwnerMap();
for (const c of [...currencies, ...businessCurrencies, ...commonCurrencies, ...commonBusinessCurrencies]) {
  balanceOwnerMap.set(c.balanceId, { code: c.code, from: 'home' });
}
for (const jar of [savingsJar, suppliesJar, ...departmentJars]) {
  for (const c of jar.currencies) balanceOwnerMap.set(c.balanceId, { code: c.code, from: 'jar-account', jarId: jar.id });
}

function parseUrl(pathname: string): { navItem: string; subPage: SubPage } {
  const cardMatch = pathname.match(/^\/cards\/(\d{8})$/);
  if (cardMatch) {
    return { navItem: 'Cards', subPage: { type: 'card-details', cardId: cardMatch[1] } };
  }
  // /groups/:id (8-digit numeric IDs)
  const groupMatch = pathname.match(/^\/groups\/(\d+)$/);
  if (groupMatch) {
    const id = groupMatch[1];
    if (getJar(id)) {
      return { navItem: 'Home', subPage: { type: 'jar-account', jarId: id } };
    }
    const registryAccount = getAccountById(id);
    if (registryAccount) {
      return { navItem: 'Home', subPage: { type: registryAccount.subPageType } as SubPage };
    }
    return { navItem: 'Home', subPage: { type: 'jar-account', jarId: id } };
  }

  // /balances/:balanceId — group context derived from the balanceId itself
  const balanceMatch = pathname.match(/^\/balances\/(\d+)$/);
  if (balanceMatch) {
    const owner = balanceOwnerMap.get(balanceMatch[1]);
    if (owner) {
      return { navItem: 'Home', subPage: { type: 'currency', code: owner.code, from: owner.from as any, group: owner.group, jarId: owner.jarId, joint: owner.from === 'joint-account' || undefined, youngExplorer: owner.from === 'young-explorer-account' || undefined } };
    }
  }

  // /account-details/:id — if id matches a group ID → list, otherwise → individual balance detail
  const detailsMatch = pathname.match(/^\/account-details\/(\d+)$/);
  if (detailsMatch) {
    const id = detailsMatch[1];
    // Known group ID → account details list for that group
    const allGroupIds = new Set<string>(Object.values(GROUP_IDS));
    if (allGroupIds.has(id)) {
      return { navItem: 'Home', subPage: { type: 'account-details-list', from: 'account' } };
    }
    // Balance ID → individual account details page
    const owner = balanceOwnerMap.get(id);
    if (owner) {
      return { navItem: 'Home', subPage: { type: 'account-details', code: owner.code, from: 'account-details-list', group: owner.group } };
    }
  }

  // Flow paths — can't reconstruct flow state from URL, so fall through to Home
  if (pathname.startsWith('/send/') || pathname === '/convert' || pathname === '/add' || pathname.startsWith('/request/') || pathname === '/payment-link' || pathname === '/cards/order' || pathname === '/open') {
    return { navItem: 'Home', subPage: null };
  }

  // Top-level nav pages
  switch (pathname) {
    case '/your-account': return { navItem: 'Account', subPage: null };
    case '/cards': return { navItem: 'Cards', subPage: null };
    case '/cards/subscriptions': return { navItem: 'Subscription cards', subPage: null };
    case '/cards/requests': return { navItem: 'Card requests', subPage: null };
    case '/cards/credit': return { navItem: 'Home', subPage: { type: 'credit-account' } };
    case '/expenses': return { navItem: 'Expenses', subPage: null };
    case '/accounting/chart-of-accounts': return { navItem: 'Chart of accounts', subPage: null };
    case '/accounting/integrations': return { navItem: 'Integrations', subPage: null };
    case '/cards/budgets':
    case '/budgets': return { navItem: 'Budgets', subPage: null };
    case '/cards/policies':
    case '/policies': return { navItem: 'Policies', subPage: null };
    case '/cards/travel-hub': return { navItem: 'Cards', subPage: { type: 'travel-hub' } };
    case '/all-transactions': return { navItem: 'Transactions', subPage: null };
    case '/payments': return { navItem: 'Payments', subPage: null };
    case '/recipients': return { navItem: 'Recipients', subPage: null };
    case '/account-summary': return { navItem: 'Insights', subPage: null };
    case '/team': return { navItem: 'Team', subPage: null };
    default: return { navItem: 'Home', subPage: null };
  }
}

function stateToPath(navItem: string, subPage: SubPage, accountType: AccountType, datasetCurrencies?: import('@shared/data/currencies').CurrencyData[]): string {
  const mainCurrencies = datasetCurrencies ?? (accountType === 'business' ? businessCurrencies : currencies);
  const resolveCurrencyList = (sp: { group?: string; joint?: boolean; youngExplorer?: boolean; jarId?: string }) => {
    if (sp.jarId) { const j = getJar(sp.jarId); return j ? j.currencies : mainCurrencies; }
    const subPageType = sp.group === 'shared-spending' ? 'shared-spending-account' : sp.group ? 'group-account' : sp.joint ? 'joint-account' : sp.youngExplorer ? 'young-explorer-account' : undefined;
    if (subPageType) { const acct = getAccountBySubPageType(subPageType); return acct ? acct.getCurrencies() : mainCurrencies; }
    return mainCurrencies;
  };
  if (subPage) {
    switch (subPage.type) {
      case 'account':
      case 'group-account':
      case 'shared-spending-account':
      case 'joint-account':
      case 'young-explorer-account': {
        const acct = accountRegistry.find((a) => a.subPageType === subPage.type);
        return `/groups/${acct?.id ?? GROUP_IDS.currentAccount}`;
      }
      case 'credit-account': return `/groups/${getAccountBySubPageType('credit-account')!.id}`;
      case 'jar-account': return `/groups/${subPage.jarId}`;
      case 'currency': {
        const currencyList = resolveCurrencyList(subPage);
        const currencyData = currencyList.find((c) => c.code === subPage.code);
        return `/balances/${currencyData?.balanceId ?? subPage.code}`;
      }
      case 'account-details-list': {
        // Use accountScope (account ID) if available, otherwise default to current account
        const targetAccountId = subPage.accountScope || GROUP_IDS.currentAccount;
        return `/account-details/${targetAccountId}`;
      }
      case 'account-details': {
        const currencyList = resolveCurrencyList(subPage);
        const currencyData = currencyList.find((c) => c.code === subPage.code);
        return `/account-details/${currencyData?.balanceId ?? subPage.code}`;
      }
      case 'travel-hub': return '/cards/travel-hub';
      case 'card-details': return `/cards/${subPage.cardId}`;
    }
  }
  switch (navItem) {
    case 'Account': return '/your-account';
    case 'Cards': return '/cards';
    case 'Subscription cards': return '/cards/subscriptions';
    case 'Card requests': return '/cards/requests';
    case 'Expenses': return '/expenses';
    case 'Chart of accounts': return '/accounting/chart-of-accounts';
    case 'Integrations': return '/accounting/integrations';
    case 'Budgets': return accountType === 'business' ? '/cards/budgets' : '/budgets';
    case 'Policies': return accountType === 'business' ? '/cards/policies' : '/policies';
    case 'Pay someone': return '/payments';
    case 'Get paid': return '/recipients';
    case 'Accounting': return '/account-summary';
    case 'Transactions': return '/all-transactions';
    case 'Payments': return '/payments';
    case 'Recipients': return '/recipients';
    case 'Insights': return '/account-summary';
    case 'Team': return '/team';
    default: return '/home';
  }
}

// ── App ─────────────────────────────────────────────────────────────────────

// Detect gallery iframe mode (loaded by ScreenGallery)
const isGalleryMode = new URLSearchParams(window.location.search).has('gallery');

function AppInner() {
  const { selectedTransaction, closeTransaction } = useTransactionActivity();
  const [budgetCategory, setBudgetCategory] = useState<SpendCategory | 'all'>('all');
  const [spendingSelection, setSpendingSelection] = useState<SpendingSelection>(null);
  const [policyEditorBack, setPolicyEditorBack] = useState<(() => void) | null>(null);
  const handlePolicyEditorBackChange = useCallback((onBack: (() => void) | null) => {
    setPolicyEditorBack(() => onBack);
    if (onBack) scrollAppToTop();
  }, []);
  const [cardBudgets, setCardBudgets] = useState(sampleCardBudgets);
  const { consumerName, businessName, consumerHomeCurrency, businessHomeCurrency } = usePrototypeNames();
  const { t } = useLanguage();
  const { dataset } = useDataset();

  // Initialise state from the current URL
  const initial = parseUrl(window.location.pathname === '/' ? '/cards' : window.location.pathname);
  const params = new URLSearchParams(window.location.search);
  const [activeNavItem, setActiveNavItem] = useState(initial.navItem);
  const [previousNavItem, setPreviousNavItem] = useState('Home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [subPage, setSubPage] = useState<SubPage>(initial.subPage);
  const [accountType, setAccountType] = useState<AccountType>(() => params.get('account') === 'personal' ? 'personal' : 'business');
  const [activeFlow, setActiveFlow] = useState<ActiveFlow>(null);
  const [balanceHidden, setBalanceHidden] = useState(false);
  const [cardWidth, setCardWidth] = useState<CardWidth>('standard');
  const [cardChanges, setCardChanges] = useState<Record<string, Partial<CardDetail>>>({});
  const directory = useCardholders(accountType === 'business');
  const allCards = useAllCards(accountType);
  const cardDetails = getCardDetails(allCards, {
    accountType, holder: consumerName, changes: cardChanges,
    cardholders: accountType === 'business' ? directory.cardholders : undefined,
  });
  const updateCard = (cardId: string, changes: Partial<CardDetail>) => setCardChanges((previous) => ({
    ...previous,
    [cardId]: { ...previous[cardId], ...changes },
  }));

  const activeCurrencies = useActiveCurrencies(accountType);

  // The off-canvas rail only exists between 840 and 1160px. Resizing across
  // either edge changes its transform, which would animate it out — so flag
  // the body while resizing (global.css kills the transition) and drop the
  // open state on the way out, so it can't come back already open.
  useEffect(() => {
    let settle: number | undefined;
    const handleResize = () => {
      document.body.classList.add('app-resizing');
      window.clearTimeout(settle);
      settle = window.setTimeout(() => document.body.classList.remove('app-resizing'), 150);
      const width = window.innerWidth;
      if (width >= 1160 || width < 840) setIsMobileMenuOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.clearTimeout(settle);
      document.body.classList.remove('app-resizing');
    };
  }, []);

  // Auto-open flow when loaded with ?flow= (gallery preview)
  useEffect(() => {
    if (!isGalleryMode) return;
    const flowParam = params.get('flow');
    if (!flowParam) return;
    const stepParam = params.get('step');
    const homeCurrency = accountType === 'business' ? businessHomeCurrency : consumerHomeCurrency;
    const regCA = getAccountBySubPageType('account')!;
    const style: AccountStyle = accountType === 'business'
      ? { color: regCA.style.textColor, textColor: regCA.style.color, iconName: 'Wise' }
      : { color: 'var(--color-interactive-accent)', textColor: 'var(--color-interactive-control)', iconName: 'Wise' };
    switch (flowParam) {
      case 'send': {
        const previewRecipient = stepParam === 'amount'
          ? accountType === 'business'
            ? { name: 'Acme Corp', subtitle: 'Barclays Bank ending ·· 7821', initials: 'AC', hasFastFlag: false, badgeFlagCode: 'GBP' }
            : { name: 'Christie Davis', subtitle: '@christied25', initials: 'CD', hasFastFlag: true, badgeFlagCode: 'GBP' }
          : undefined;
        setActiveFlow({ type: 'send', defaultCurrency: homeCurrency, accountLabel: 'Current account', accountStyle: style, startStep: (stepParam as 'recipient' | 'amount') ?? 'recipient', recipient: previewRecipient });
        break;
      }
      case 'request': {
        const previewRecipient = stepParam === 'request'
          ? { name: 'Christie Davis', subtitle: '@christied25', initials: 'CD', hasFastFlag: true, badgeFlagCode: 'GBP' }
          : undefined;
        setActiveFlow({ type: 'request', defaultCurrency: homeCurrency, accountLabel: 'Current account', group: undefined, step: stepParam ?? 'recipient', startStep: (stepParam as 'recipient' | 'request') ?? 'recipient', recipient: previewRecipient });
        break;
      }
      case 'convert': setActiveFlow({ type: 'convert', fromCurrency: homeCurrency, toCurrency: 'EUR', accountLabel: 'Current account', accountStyle: style }); break;
      case 'add-money': setActiveFlow({ type: 'add-money', defaultCurrency: homeCurrency, accountLabel: 'Current account', accountStyle: style }); break;
      case 'payment-link': setActiveFlow({ type: 'payment-link', defaultCurrency: homeCurrency, accountLabel: 'Current account' }); break;
      case 'order-card': setActiveFlow({ type: 'order-card' }); break;
      case 'open-plus': setActiveFlow({ type: 'open-plus' }); break;
    }
  }, []);

  // Sync URL when state changes (skip when handling popstate, skip in gallery mode)
  const isPopstateRef = useRef(false);
  useEffect(() => {
    if (isGalleryMode) return;
    if (isPopstateRef.current) { isPopstateRef.current = false; return; }
    const target = activeFlow ? flowToPath(activeFlow) : stateToPath(activeNavItem, subPage, accountType, activeCurrencies);
    if (!target) return;
    const current = window.location.pathname + window.location.search;
    if (current !== target) {
      window.history.pushState(null, '', target);
    }
  }, [activeNavItem, subPage, activeFlow, accountType]);

  // Handle browser back/forward
  useEffect(() => {
    const handler = () => {
      isPopstateRef.current = true;
      closeTransaction();
      const state = parseUrl(window.location.pathname);
      setSpendingSelection(null);
      setActiveNavItem(state.navItem);
      setSubPage(state.subPage);
      setActiveFlow(null);
    };
    window.addEventListener('popstate', handler);
    return () => window.removeEventListener('popstate', handler);
  }, []);

  // Handle navigate messages from ScreenGallery (works in Make where pushState is neutralised)
  useEffect(() => {
    const handler = (e: MessageEvent) => {
      if (e.data?.type !== 'navigate' || !e.data.path) return;
      const url = new URL(e.data.path, window.location.origin);
      const flowParam = url.searchParams.get('flow');
      const stepParam = url.searchParams.get('step');
      const homeCurrency = accountType === 'business' ? businessHomeCurrency : consumerHomeCurrency;
      const regCA2 = getAccountBySubPageType('account')!;
      const style: AccountStyle = accountType === 'business'
        ? { color: regCA2.style.textColor, textColor: regCA2.style.color, iconName: 'Wise' }
        : { color: 'var(--color-interactive-accent)', textColor: 'var(--color-interactive-control)', iconName: 'Wise' };

      if (flowParam) {
        switch (flowParam) {
          case 'send': {
            const previewRecipient = stepParam === 'amount'
              ? accountType === 'business'
                ? { name: 'Acme Corp', subtitle: 'Barclays Bank ending ·· 7821', initials: 'AC', hasFastFlag: false, badgeFlagCode: 'GBP' }
                : { name: 'Christie Davis', subtitle: '@christied25', initials: 'CD', hasFastFlag: true, badgeFlagCode: 'GBP' }
              : undefined;
            setActiveFlow({ type: 'send', defaultCurrency: homeCurrency, accountLabel: 'Current account', accountStyle: style, startStep: (stepParam as 'recipient' | 'amount') ?? 'recipient', recipient: previewRecipient });
            break;
          }
          case 'request': {
            const previewRecipient = stepParam === 'request'
              ? { name: 'Christie Davis', subtitle: '@christied25', initials: 'CD', hasFastFlag: true, badgeFlagCode: 'GBP' }
              : undefined;
            setActiveFlow({ type: 'request', defaultCurrency: homeCurrency, accountLabel: 'Current account', group: undefined, step: stepParam ?? 'recipient', startStep: (stepParam as 'recipient' | 'request') ?? 'recipient', recipient: previewRecipient });
            break;
          }
          case 'convert': setActiveFlow({ type: 'convert', fromCurrency: homeCurrency, toCurrency: 'EUR', accountLabel: 'Current account', accountStyle: style }); break;
          case 'add-money': setActiveFlow({ type: 'add-money', defaultCurrency: homeCurrency, accountLabel: 'Current account', accountStyle: style }); break;
          case 'payment-link': setActiveFlow({ type: 'payment-link', defaultCurrency: homeCurrency, accountLabel: 'Current account' }); break;
          case 'order-card': setActiveFlow({ type: 'order-card' }); break;
          case 'open-plus': setActiveFlow({ type: 'open-plus' }); break;
        }
      } else {
        const state = parseUrl(url.pathname);
        setActiveNavItem(state.navItem);
        setSubPage(state.subPage);
        setActiveFlow(null);
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [accountType, businessHomeCurrency, consumerHomeCurrency]);

  const activeName = accountType === 'business' ? businessName : consumerName;
  const activeInitials = getInitials(activeName);
  const personalAvatarUrl = davidListerAvatar;
  const avatarUrl = accountType === 'business' ? shellCorpAvatar : personalAvatarUrl;

  // Account avatar styles — derived from registry (inverted for avatar: bg=textColor, fg=color)
  const registryCurrentAccount = getAccountBySubPageType('account')!;
  const currentAccountStyle: AccountStyle = accountType === 'business'
    ? { color: registryCurrentAccount.style.textColor, textColor: registryCurrentAccount.style.color, iconName: 'Wise' }
    : { color: 'var(--color-interactive-accent)', textColor: 'var(--color-interactive-control)', iconName: 'Wise' };
  const getStyleForSubPage = (subPageType: string): AccountStyle => {
    const def = getAccountBySubPageType(subPageType);
    return def ? def.style : currentAccountStyle;
  };
  function jarStyle(jar: { color: string; iconName: string }): AccountStyle {
    return { color: jar.color, textColor: '#121511', iconName: jar.iconName };
  }

  const handleOpenAddMoney = useCallback((defaultCurrency: string, accountLabel?: string, accountStyle?: AccountStyle) => {
    setActiveFlow({ type: 'add-money', defaultCurrency, accountLabel: accountLabel ?? t('home.currentAccount'), accountStyle: accountStyle ?? currentAccountStyle });
  }, [t, currentAccountStyle]);

  const handleOpenConvert = useCallback((fromCurrency: string, toCurrency: string, accountLabel?: string, group?: string, toAccountLabel?: string, accountStyle?: AccountStyle, toAccountStyle?: AccountStyle, jarId?: string) => {
    setActiveFlow({ type: 'convert', fromCurrency, toCurrency, accountLabel: accountLabel ?? t('home.currentAccount'), toAccountLabel, group, accountStyle: accountStyle ?? currentAccountStyle, toAccountStyle, jarId });
  }, [t, currentAccountStyle]);

  const handleOpenSend = useCallback((defaultCurrency: string, accountLabel?: string, group?: string, recipient?: SendRecipient, prefillAmount?: number, forceClose?: boolean, accountStyle?: AccountStyle) => {
    setActiveFlow({
      type: 'send',
      defaultCurrency,
      accountLabel: accountLabel ?? t('home.currentAccount'),
      group,
      accountStyle: accountStyle ?? currentAccountStyle,
      recipient,
      prefillAmount,
      startStep: recipient ? 'amount' : 'recipient',
      forceClose,
    });
  }, [t, currentAccountStyle]);

  const handleOpenRequest = useCallback((defaultCurrency: string, accountLabel?: string, group?: string, accountStyle?: AccountStyle) => {
    setActiveFlow({ type: 'request', defaultCurrency, accountLabel: accountLabel ?? t('home.currentAccount'), group, accountStyle: accountStyle ?? currentAccountStyle });
  }, [t, currentAccountStyle]);

  const handleOpenPaymentLink = useCallback((defaultCurrency: string, accountLabel?: string, group?: string, accountStyle?: AccountStyle) => {
    setActiveFlow({ type: 'payment-link', defaultCurrency, accountLabel: accountLabel ?? t('home.currentAccount'), group, accountStyle: accountStyle ?? currentAccountStyle });
  }, [t, currentAccountStyle]);

  const handleCloseFlow = useCallback(() => {
    setActiveFlow(null);
  }, []);

  const handleSwitchAccount = useCallback((type: AccountType) => {
    closeTransaction();
    setAccountType(type);
    setActiveNavItem('Home');
    setPreviousNavItem('Home');
    setSubPage(null);
    scrollAppToTop();
  }, [closeTransaction]);

  const handleNavigate = useCallback((label: string) => {
    closeTransaction();
    setSpendingSelection(null);
    setBudgetCategory('all');
    setPreviousNavItem(activeNavItem);
    setActiveNavItem(label);
    setSubPage(null);
    scrollAppToTop();
  }, [activeNavItem, closeTransaction]);

  const handleNavigateCard = useCallback((cardId: string) => {
    closeTransaction();
    setSubPage({ type: 'card-details', cardId, from: ['Cards', 'Subscription cards', 'Card requests', 'Budgets', 'Policies'].includes(activeNavItem) ? 'Cards' : 'Home' });
    scrollAppToTop();
  }, [activeNavItem, closeTransaction]);

  const handleAccountClick = () => {
    closeTransaction();
    setPreviousNavItem(activeNavItem);
    setActiveNavItem('Account');
    setSubPage(null);
    scrollAppToTop();
  };

  const handleAccountBack = () => {
    setActiveNavItem(previousNavItem);
    setSubPage(null);
  };

  const handleNavigateSubAccount = useCallback(() => {
    setSubPage({ type: 'account' });
    scrollAppToTop();
  }, []);

  const handleNavigateCurrencyFromAccount = useCallback((code: string) => {
    setSubPage({ type: 'currency', code, from: 'account' });
    scrollAppToTop();
  }, []);

  const handleNavigateGroupAccount = useCallback(() => {
    setSubPage({ type: 'group-account' });
    scrollAppToTop();
  }, []);

  const handleNavigateSubAccountByType = useCallback((subPageType: string) => {
    const account = getAccountBySubPageType(subPageType);
    setSubPage(account && getJar(account.id)
      ? { type: 'jar-account', jarId: account.id }
      : { type: subPageType as any });
    scrollAppToTop();
  }, []);

  const handleNavigateSubAccountCurrency = useCallback((subPageType: string, code: string) => {
    const group = ['group-account', 'shared-spending-account'].includes(subPageType)
      ? subPageType.replace('-account', '')
      : undefined;
    const joint = subPageType === 'joint-account' || undefined;
    const youngExplorer = subPageType === 'young-explorer-account' || undefined;
    setSubPage({ type: 'currency', code, from: subPageType as any, group, joint, youngExplorer });
    scrollAppToTop();
  }, []);

  const handleNavigateGenericCurrencyFromHome = useCallback((subPageType: string, code: string) => {
    const account = getAccountBySubPageType(subPageType);
    if (account && getJar(account.id)) {
      setSubPage({ type: 'currency', code, from: 'home', jarId: account.id });
      scrollAppToTop();
      return;
    }
    const group = ['group-account', 'shared-spending-account'].includes(subPageType)
      ? subPageType.replace('-account', '')
      : undefined;
    const joint = subPageType === 'joint-account' || undefined;
    const youngExplorer = subPageType === 'young-explorer-account' || undefined;
    setSubPage({ type: 'currency', code, from: 'home', group, joint, youngExplorer });
    scrollAppToTop();
  }, []);

  const handleNavigateGenericCurrencyFromAccount = useCallback((subPageType: string, code: string) => {
    const group = ['group-account', 'shared-spending-account'].includes(subPageType)
      ? subPageType.replace('-account', '')
      : undefined;
    const joint = subPageType === 'joint-account' || undefined;
    const youngExplorer = subPageType === 'young-explorer-account' || undefined;
    setSubPage({ type: 'currency', code, from: subPageType as any, group, joint, youngExplorer });
    scrollAppToTop();
  }, []);

  const handleNavigateCurrencyFromGroup = useCallback((code: string) => {
    setSubPage({ type: 'currency', code, from: 'group-account', group: 'group' });
    scrollAppToTop();
  }, []);

  const handleNavigateJarAccount = useCallback((jarId: string) => {
    setSubPage({ type: 'jar-account', jarId });
    scrollAppToTop();
  }, []);

  const handleNavigateCurrencyFromJar = useCallback((jarId: string, code: string) => {
    setSubPage({ type: 'currency', code, from: 'jar-account', jarId });
    scrollAppToTop();
  }, []);

  const handleNavigateJarCurrencyFromHome = useCallback((jarId: string, code: string) => {
    setSubPage({ type: 'currency', code, from: 'home', jarId });
    scrollAppToTop();
  }, []);

  const handleNavigateCurrencyFromHome = useCallback((code: string) => {
    setSubPage({ type: 'currency', code, from: 'home' });
    scrollAppToTop();
  }, []);

  const handleNavigateAccountDetailsList = useCallback((from: string, accountScope?: string) => {
    setSubPage({ type: 'account-details-list', from, accountScope });
    scrollAppToTop();
  }, []);

  const handleNavigateAccountDetails = useCallback((code: string, from: 'currency' | 'account-details-list' | 'payments', group?: string, listFrom?: string, joint?: boolean, youngExplorer?: boolean) => {
    setSubPage({ type: 'account-details', code, from, group, listFrom, joint, youngExplorer });
    scrollAppToTop();
  }, []);

  const handleSubPageBack = useCallback(() => {
    if (subPage?.type === 'account-details') {
      if (subPage.from === 'currency') {
        const currencyFrom = subPage.listFrom === 'home' ? 'home' : (subPage.listFrom || 'account');
        setSubPage({ type: 'currency', code: subPage.code, from: currencyFrom as any, group: subPage.group, joint: subPage.joint, youngExplorer: subPage.youngExplorer });
      } else if (subPage.from === 'account-details-list') {
        setSubPage({ type: 'account-details-list', from: subPage.listFrom ?? 'account' });
      } else {
        setSubPage(null);
      }
    } else if (subPage?.type === 'account-details-list') {
      if (subPage.from === 'payments' || subPage.from === 'home') {
        setSubPage(null);
      } else if (subPage.from === 'jar-account' && subPage.accountScope) {
        // jar-account requires jarId param
        setSubPage({ type: 'jar-account', jarId: subPage.accountScope });
      } else {
        // Check if from is a valid account type in the registry
        const account = getAccountBySubPageType(subPage.from);
        if (account) {
          setSubPage({ type: subPage.from } as SubPage);
        } else {
          setSubPage(null);
        }
      }
    } else if (subPage?.type === 'jar-account') {
      setSubPage(null);
    } else if (subPage?.type === 'currency') {
      if (subPage.from === 'home' || !subPage.from) {
        setSubPage(null);
      } else if (subPage.from === 'jar-account' && subPage.jarId) {
        setSubPage({ type: 'jar-account', jarId: subPage.jarId });
      } else {
        setSubPage({ type: subPage.from } as SubPage);
      }
    } else {
      setSubPage(null);
    }
    scrollAppToTop();
  }, [subPage]);

  const editingPolicy = activeNavItem === 'Policies' && policyEditorBack !== null;
  const isBusinessCardPage = accountType === 'business' && !selectedTransaction && (
    subPage ? subPage.type === 'card-details' : activeNavItem === 'Cards' || activeNavItem === 'Subscription cards'
  );
  const isFluidLayout = !subPage && (
    activeNavItem === 'Card requests' ||
    activeNavItem === 'Expenses' ||
    (accountType === 'business' && activeNavItem === 'Budgets') ||
    (accountType !== 'business' && activeNavItem === 'Cards')
  );
  const contentWidth = isBusinessCardPage ? cardWidth : isFluidLayout ? 'fluid' : 'standard';
  const showBack = editingPolicy || selectedTransaction !== null || ['Account', 'Transactions', 'Insights'].includes(activeNavItem) || subPage !== null;
  const showBackClass = (editingPolicy || selectedTransaction !== null || activeNavItem === 'Account' || subPage !== null) ? ' topbar-wrapper--show-back' : '';
  // Transactions and Insights are reached from the sidebar above 840px, so they
  // need no back button there — but neither is in the mobile tab bar, so below
  // 840px they still do.
  const mobileBackClass = !selectedTransaction && ['Transactions', 'Insights'].includes(activeNavItem) && !subPage ? ' topbar-wrapper--mobile-back' : '';

  const handleBack = () => {
    if (selectedTransaction) {
      closeTransaction();
      scrollAppToTop();
    } else if (editingPolicy) {
      policyEditorBack?.();
    } else if (subPage !== null) {
      handleSubPageBack();
    } else if (activeNavItem === 'Account') {
      handleAccountBack();
    } else {
      handleNavigate('Home');
    }
  };

  const accountIdentity = (
    <AccountIdentity
      name={accountType === 'business' && businessName === 'Shell Corp' ? 'Shell corp' : activeName}
      subtitle={accountType === 'business' ? consumerName : undefined}
      avatarUrl={accountType === 'business' ? '/assets/88b0a.png' : personalAvatarUrl}
      business={accountType === 'business'}
      onClick={() => {
        handleAccountClick();
        setIsMobileMenuOpen(false);
      }}
    />
  );

  const sideNavContent = (
    <>
      <div className="nav-sidebar__top">
        <div className="nav-sidebar-brand pr-6">
          {accountIdentity}
        </div>
      </div>
      <div className={`nav-sidebar__body${accountType === 'business' ? ' nav-sidebar__body--business' : ''}`}>
        <SideNav variant={accountType} items={accountType === 'business' ? businessNav : personalNav} activeItem={selectedTransaction ? '' : subPage?.type === 'card-details' ? 'Cards' : subPage ? '' : activeNavItem} onSelect={(label) => { handleNavigate(label); setIsMobileMenuOpen(false); }} />
      </div>
    </>
  );

  const renderContent = () => {
    if (selectedTransaction) {
      return <TransactionDetails transaction={selectedTransaction} onViewBudget={(category) => {
        handleNavigate('Budgets');
        setBudgetCategory(category);
      }} />;
    }
    if (subPage) {
      if (subPage.type === 'credit-account') {
        return <Credit onManageCards={() => handleNavigate('Cards')} />;
      }
      if (subPage.type === 'card-details') {
        const card = cardDetails.find((item) => item.id === subPage.cardId);
        if (!card) return <div>Card not found.</div>;
        return (
          <CardDetails
            key={card.id}
            card={card}
            onUpdate={changes => updateCard(card.id, changes)}
            onOpenTransactions={() => handleNavigate('Transactions')}
            spendingLinks={accountType === 'business' ? (
              <CardSpendingLinks
                card={card}
                budgets={cardBudgets}
                onOpen={selection => {
                  handleNavigate(selection?.type === 'budget' ? 'Budgets' : 'Policies');
                  setSpendingSelection(selection);
                }}
              />
            ) : undefined}
          />
        );
      }
      if (subPage.type === 'jar-account') {
        const jar = getJar(subPage.jarId);
        if (!jar) return <div>Jar not found.</div>;
        const jarName = t(jar.nameKey as any);
        const department = getAccountById(jar.id);
        return <AccountPage onNavigateCurrency={(code) => handleNavigateCurrencyFromJar(subPage.jarId, code)} onNavigateCards={department?.features.hasCards ? () => handleNavigate('Cards') : undefined} accountType={accountType} jarConfig={department ? undefined : jar} accountDefinition={department} personalAvatarUrl={personalAvatarUrl} onAdd={() => handleOpenAddMoney(jar.currencies[0]?.code ?? 'GBP', jarName, jarStyle(jar))} onConvert={() => handleOpenConvert(jar.currencies[0]?.code ?? 'GBP', 'EUR', jarName, undefined, t('home.currentAccount'), jarStyle(jar), currentAccountStyle, jar.id)} onSend={() => handleOpenSend(jar.currencies[0]?.code ?? 'GBP', jarName, undefined, undefined, undefined, undefined, jarStyle(jar))} />;
      }
      {
        const accountDef = getAccountBySubPageType(subPage.type);
        if (accountDef) {
          const acctCurrencies = accountDef.getCurrencies();
          const defaultCode = acctCurrencies[0]?.code ?? 'GBP';
          const secondCode = acctCurrencies[1]?.code ?? acctCurrencies[0]?.code ?? 'GBP';
          const acctLabel = t(accountDef.nameKey as any);
          const isCurrentAccount = accountDef.subPageType === 'account';
          const acctStyle = isCurrentAccount ? currentAccountStyle : accountDef.style;
          const group = ['group-account', 'shared-spending-account'].includes(accountDef.subPageType) ? accountDef.subPageType.replace('-account', '') : undefined;
          const features = accountDef.features;
          return (
            <AccountPage
              onNavigateCurrency={(code) => handleNavigateGenericCurrencyFromAccount(accountDef.subPageType, code)}
              onNavigateCards={features.hasCards ? () => handleNavigate('Cards') : undefined}
              onAccountDetails={features.hasAccountDetails ? () => handleNavigateAccountDetailsList(accountDef.subPageType, accountDef.id) : undefined}
              accountType={accountType}
              group={group}
              joint={accountDef.subPageType === 'joint-account' || undefined}
              youngExplorer={accountDef.subPageType === 'young-explorer-account' || undefined}
              personalAvatarUrl={personalAvatarUrl}
              onAdd={() => handleOpenAddMoney(defaultCode, acctLabel, acctStyle)}
              onConvert={features.hasConvert !== false ? () => handleOpenConvert(defaultCode, secondCode, acctLabel, group, isCurrentAccount ? undefined : t('home.currentAccount'), acctStyle, isCurrentAccount ? undefined : currentAccountStyle) : undefined}
              onSend={features.hasSend ? () => handleOpenSend(defaultCode, acctLabel, group, undefined, undefined, undefined, acctStyle) : undefined}
              onRequest={features.hasRequest ? () => handleOpenRequest(defaultCode, acctLabel, group, acctStyle) : undefined}
              onPaymentLink={features.hasPaymentLink ? () => handleOpenPaymentLink(defaultCode, acctLabel, group, acctStyle) : undefined}
            />
          );
        }
      }
      if (subPage.type === 'account-details-list') {
        return <AccountDetailsList accountType={accountType} from={subPage.accountScope || subPage.from} onSelectCurrency={(code) => handleNavigateAccountDetails(code, 'account-details-list', undefined, subPage.accountScope || subPage.from)} />;
      }
      if (subPage.type === 'account-details') {
        return <AccountDetailsPage code={subPage.code} accountType={accountType} subPageType={subPage.listFrom} />;
      }
      if (subPage.type === 'travel-hub') {
        return <TravelHub accountType={accountType} />;
      }
      if (subPage.type === 'currency') {
        const jarDef = subPage.jarId ? getJar(subPage.jarId) : undefined;
        const currencySubPageType = subPage.group === 'shared-spending' ? 'shared-spending-account' : subPage.group ? 'group-account' : subPage.joint ? 'joint-account' : subPage.youngExplorer ? 'young-explorer-account' : 'account';
        const currencyAccountDef = getAccountBySubPageType(currencySubPageType);
        const currencyList = jarDef ? jarDef.currencies : currencyAccountDef?.getCurrencies() ?? activeCurrencies;
        const mainCurrencies = activeCurrencies;
        const sameScopeCurrency = currencyList.find((c) => c.code !== subPage.code)?.code;
        const crossAccountCurrency = mainCurrencies.find((c) => c.code !== subPage.code)?.code;
        const secondCurrency = sameScopeCurrency ?? crossAccountCurrency ?? subPage.code;
        const isCrossAccount = !sameScopeCurrency && !!crossAccountCurrency;
        const isJar = !!jarDef;
        const isCurrentAccount = currencySubPageType === 'account';
        const jarLabel = jarDef ? t(jarDef.nameKey as any) : !isCurrentAccount && currencyAccountDef ? t(currencyAccountDef.nameKey as any) : undefined;
        const convertToLabel = isCrossAccount ? t('home.currentAccount') : undefined;
        const currencyAccountStyle = jarDef ? jarStyle(jarDef) : !isCurrentAccount && currencyAccountDef ? currencyAccountDef.style : undefined;
        const currencyFeatures = currencyAccountDef?.features;
        const onNavigateAccountForCurrency = isJar
          ? () => handleNavigateJarAccount(subPage.jarId!)
          : isCurrentAccount
            ? (subPage.from === 'home' ? () => { setSubPage(null); } : handleNavigateSubAccount)
            : () => handleNavigateSubAccountByType(currencySubPageType);
        const onAccountDetailsForCurrency = isJar || !currencyFeatures?.hasAccountDetails
          ? undefined
          : () => handleNavigateAccountDetails(subPage.code, 'currency', subPage.group, subPage.from === 'home' ? 'home' : currencySubPageType, subPage.joint, subPage.youngExplorer);
        return (
          <CurrencyPage
            code={subPage.code}
            onNavigateAccount={onNavigateAccountForCurrency}
            onAccountDetails={onAccountDetailsForCurrency}
            accountType={accountType}
            group={subPage.group}
            joint={subPage.joint}
            youngExplorer={subPage.youngExplorer}
            jarConfig={jarDef}
            onAdd={() => handleOpenAddMoney(subPage.code, jarLabel, currencyAccountStyle)}
            onConvert={currencyFeatures?.hasConvert !== false ? () => handleOpenConvert(subPage.code, secondCurrency, jarLabel, subPage.group, convertToLabel, currencyAccountStyle, isCrossAccount ? currentAccountStyle : undefined, jarDef?.id) : undefined}
            onSend={currencyFeatures?.hasSend ? () => handleOpenSend(subPage.code, jarLabel, undefined, undefined, undefined, undefined, currencyAccountStyle) : undefined}
            onRequest={currencyFeatures?.hasRequest && !isJar ? () => handleOpenRequest(subPage.code, jarLabel, subPage.group, currencyAccountStyle) : undefined}
            onPaymentLink={currencyFeatures?.hasPaymentLink && !isJar ? () => handleOpenPaymentLink(subPage.code, jarLabel, subPage.group, currencyAccountStyle) : undefined}
          />
        );
      }
    }

    if (accountType === 'business' && ['Cards', 'Subscription cards', 'Card requests', 'Budgets', 'Policies'].includes(activeNavItem)) {
      return <CardsWorkspace activeView={activeNavItem} onNavigate={handleNavigate} cards={cardDetails} onOrderCard={() => setActiveFlow({ type: 'order-card' })} onOpenCard={handleNavigateCard} selection={spendingSelection} onSelect={setSpendingSelection} budgets={cardBudgets} onBudgetsChange={setCardBudgets} subscriptionCardsContent={<SubscriptionCards cards={cardDetails} onNavigateCard={handleNavigateCard} onAddMoney={() => handleOpenAddMoney('GBP', 'Design Ops')} />} budgetsContent={<Budgets initialCategory={budgetCategory} />} policiesContent={<Policies onEditorBackChange={handlePolicyEditorBackChange} />} policyRules={<Policies cardOnly onEditorBackChange={handlePolicyEditorBackChange} />} editingPolicy={editingPolicy}>
        <LoadingSkeleton name="business-cards-content" loading={directory.loading} label="Loading cards…">
        {directory.error ? <div role="alert"><p>We couldn’t load your cardholders.</p><button type="button" onClick={directory.retry}>Try again</button></div>
            : <Cards embedded accountType="business" cards={cardDetails} onUpdateCard={updateCard} onNavigateCard={handleNavigateCard} onAddMoney={() => handleOpenAddMoney('GBP', 'Design Ops')} renderSpendingLinks={card => <CardSpendingLinks card={card} budgets={cardBudgets} onOpen={selection => {
              handleNavigate(selection?.type === 'budget' ? 'Budgets' : 'Policies');
              setSpendingSelection(selection);
            }} />} />}
        </LoadingSkeleton>
      </CardsWorkspace>;
    }

    switch (activeNavItem) {
      case 'Account': return <Account onBack={handleAccountBack} accountType={accountType} onSwitchAccount={handleSwitchAccount} avatarUrl={personalAvatarUrl} businessAvatarUrl={shellCorpAvatar} />;
      case 'Cards': return <LoadingSkeleton name={`${accountType}-cards-content`} loading={accountType === 'business' && directory.loading} label="Loading cards…">
        {accountType === 'business' && directory.error
          ? <div role="alert"><p>We couldn’t load your cardholders.</p><button type="button" onClick={directory.retry}>Try again</button></div>
          : <Cards accountType={accountType} cards={cardDetails} onUpdateCard={updateCard} onNavigateCard={handleNavigateCard} onAddMoney={() => handleOpenAddMoney('GBP', 'Design Ops')} onOrderCard={accountType === 'business' ? () => setActiveFlow({ type: 'order-card' }) : undefined} />}
        </LoadingSkeleton>;
      case 'Card requests': return <CardRequests />;
      case 'Expenses': return <Expenses onSettings={() => handleNavigate('Policies')} />;
      case 'Chart of accounts': return <ChartOfAccounts />;
      case 'Integrations': return <Integrations />;
      case 'Budgets': return <Budgets initialCategory={budgetCategory} />;
      case 'Policies': return <Policies onEditorBackChange={handlePolicyEditorBackChange} />;
      case 'Transactions': return <Transactions accountType={accountType} />;
      case 'Payments':
      case 'Pay someone': return <Payments accountType={accountType} personalAvatarUrl={personalAvatarUrl} businessAvatarUrl={shellCorpAvatar} onSend={() => handleOpenSend(accountType === 'business' ? businessHomeCurrency : consumerHomeCurrency)} onRequest={() => handleOpenRequest(accountType === 'business' ? businessHomeCurrency : consumerHomeCurrency)} onPaymentLink={() => handleOpenPaymentLink(accountType === 'business' ? businessHomeCurrency : consumerHomeCurrency)} onAccountDetails={(code: string) => handleNavigateAccountDetails(code, 'payments')} onAccountDetailsList={(accountId: string) => handleNavigateAccountDetailsList('payments', accountId)} />;
      case 'Recipients':
      case 'Get paid': return <Recipients accountType={accountType} personalAvatarUrl={personalAvatarUrl} businessAvatarUrl={shellCorpAvatar} />;
      case 'Insights':
      case 'Accounting': return <Insights accountType={accountType} />;
      case 'Team': return <Team personalAvatarUrl={personalAvatarUrl} />;
      default: return (
        <Home
          onNavigate={handleNavigate}
          onNavigateCard={handleNavigateCard}
          onOrderCard={accountType === 'business' ? () => setActiveFlow({ type: 'order-card' }) : undefined}
          cardDetails={cardDetails}
          onNavigateAccount={handleNavigateSubAccount}
          onNavigateCurrency={handleNavigateCurrencyFromHome}
          onNavigateSubAccount={handleNavigateSubAccountByType}
          onNavigateSubAccountCurrency={handleNavigateGenericCurrencyFromHome}
          onNavigateJarAccount={handleNavigateJarAccount}
          onNavigateJarCurrency={(jarId: string, code: string) => handleNavigateJarCurrencyFromHome(jarId, code)}
          accountType={accountType}
          personalAvatarUrl={personalAvatarUrl}
          balanceHidden={balanceHidden}
          onToggleBalance={() => setBalanceHidden((h) => !h)}
          onAddMoney={() => handleOpenAddMoney(accountType === 'business' ? businessHomeCurrency : consumerHomeCurrency)}
          onSend={() => handleOpenSend(accountType === 'business' ? businessHomeCurrency : consumerHomeCurrency)}
          onSendWithCurrency={(sourceCurrency: string, targetCurrency: string, sourceAmount?: string, targetAmount?: string) => {
            const parseSendAmt = (s?: string) => s ? parseFloat(s.replace(/,/g, '')) || undefined : undefined;
            setActiveFlow({
              type: 'send',
              defaultCurrency: sourceCurrency,
              accountLabel: t('home.currentAccount'),
              accountStyle: currentAccountStyle,
              forcedReceiveCurrency: targetCurrency,
              prefillAmount: parseSendAmt(sourceAmount),
              prefillReceiveAmount: parseSendAmt(targetAmount),
              startStep: 'recipient',
            });
          }}
          onSendAgain={(recipient, amountStr) => {
            const homeCurrency = accountType === 'business' ? businessHomeCurrency : consumerHomeCurrency;
            const parsedCurrency = amountStr ? amountStr.split(' ').pop() ?? homeCurrency : (recipient.badgeFlagCode ?? homeCurrency);
            const parsedAmount = amountStr ? parseFloat(amountStr.replace(/,/g, '')) || undefined : undefined;
            handleOpenSend(parsedCurrency, undefined, undefined, recipient, parsedAmount, true);
          }}
          onRequest={() => handleOpenRequest(accountType === 'business' ? businessHomeCurrency : consumerHomeCurrency)}
          onPaymentLink={() => handleOpenPaymentLink(accountType === 'business' ? businessHomeCurrency : consumerHomeCurrency)}
          onAccountDetails={(subPageType?: string) => handleNavigateAccountDetailsList('home', subPageType)}
          onOpen={() => setActiveFlow({ type: 'open-plus' })}
        />
      );
    }
  };

  if (activeFlow) {
    return (
      <SnackbarProvider>
        <div className="page-layout page-layout--flow">
        {activeFlow.type === 'add-money' && (
          <AddMoneyFlow
            defaultCurrency={activeFlow.defaultCurrency}
            accountLabel={activeFlow.accountLabel}
            accountStyle={activeFlow.accountStyle}
            onClose={handleCloseFlow}
            accountType={accountType}
            avatarUrl={avatarUrl}
            initials={activeInitials}
          />
        )}
        {activeFlow.type === 'convert' && (
          <ConvertFlow
            fromCurrency={activeFlow.fromCurrency}
            toCurrency={activeFlow.toCurrency}
            accountLabel={activeFlow.accountLabel}
            toAccountLabel={activeFlow.toAccountLabel}
            group={activeFlow.group}
            accountStyle={activeFlow.accountStyle}
            toAccountStyle={activeFlow.toAccountStyle}
            jarId={activeFlow.jarId}
            onClose={handleCloseFlow}
            accountType={accountType}
            avatarUrl={avatarUrl}
            initials={activeInitials}
          />
        )}
        {activeFlow.type === 'send' && (
          <SendFlow
            defaultCurrency={activeFlow.defaultCurrency}
            accountLabel={activeFlow.accountLabel}
            group={activeFlow.group}
            accountStyle={activeFlow.accountStyle}
            onClose={handleCloseFlow}
            onStepChange={(step) => setActiveFlow((prev) => prev?.type === 'send' ? { ...prev, step } : prev)}
            accountType={accountType}
            avatarUrl={avatarUrl}
            initials={activeInitials}
            recipient={activeFlow.recipient}
            prefillAmount={activeFlow.prefillAmount}
            prefillReceiveAmount={activeFlow.prefillReceiveAmount}
            startStep={activeFlow.startStep}
            forcedReceiveCurrency={activeFlow.forcedReceiveCurrency}
            forceClose={activeFlow.forceClose}
          />
        )}
        {activeFlow.type === 'request' && (
          <RequestFlow
            defaultCurrency={activeFlow.defaultCurrency}
            accountLabel={activeFlow.accountLabel}
            group={activeFlow.group}
            accountStyle={activeFlow.accountStyle}
            onClose={handleCloseFlow}
            onStepChange={(step) => setActiveFlow((prev) => prev?.type === 'request' ? { ...prev, step } : prev)}
            accountType={accountType}
            avatarUrl={avatarUrl}
            initials={activeInitials}
            startStep={activeFlow.startStep}
            recipient={activeFlow.recipient}
          />
        )}
        {activeFlow.type === 'payment-link' && (
          <PaymentLinkFlow
            defaultCurrency={activeFlow.defaultCurrency}
            accountLabel={activeFlow.accountLabel}
            group={activeFlow.group}
            accountStyle={activeFlow.accountStyle}
            onClose={handleCloseFlow}
            accountType={accountType}
            avatarUrl={avatarUrl}
            initials={activeInitials}
          />
        )}
        {activeFlow.type === 'order-card' && (
          <OrderCardFlow
            onClose={handleCloseFlow}
            avatarUrl={avatarUrl}
            initials={activeInitials}
            personalAvatarUrl={personalAvatarUrl}
          />
        )}
        {activeFlow.type === 'open-plus' && (
          <OpenPlus
            accountType={accountType}
            onClose={handleCloseFlow}
            avatarUrl={avatarUrl}
            initials={activeInitials}
          />
        )}
        <PrototypeSettings />
        </div>
        {!isGalleryMode && <ScreenGallery accountType={accountType} activeFlowType={(activeFlow as any)?.type} activeFlowStep={activeFlow && 'step' in activeFlow ? (activeFlow as any).step : undefined} />}
      </SnackbarProvider>
    );
  }

  return (
    <SnackbarProvider>
    {!isGalleryMode && <ScreenGallery accountType={accountType} activeFlowType={(activeFlow as any)?.type} activeFlowStep={activeFlow && 'step' in activeFlow ? (activeFlow as any).step : undefined} />}
    <div className="composable-layout-shell">
      <div className="composable-layout">
        <MobileNav activeItem={accountType === 'business' && ['Subscription cards', 'Card requests', 'Budgets', 'Policies'].includes(activeNavItem) ? 'Cards' : activeNavItem} onSelect={handleNavigate} />

        {/* One sidebar only — below 1160px it slides in as an off-canvas panel */}
        <div className={`sidebar-container${isMobileMenuOpen ? ' open' : ''}`}>
          <div className="nav-sidebar">
            {sideNavContent}
          </div>
        </div>

        <SidebarToggleBackdrop
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
          closeLabel={t('topBar.closeMenu')}
        />

        <div className={`composable-layout__topbar-wrapper${showBackClass}${mobileBackClass}`}>
          <TopBar accountIdentity={accountIdentity} onMenuToggle={() => setIsMobileMenuOpen(true)} showBack={showBack} onBack={handleBack} />
        </div>

        <div className="column-layout-main">
          <Container as="main" size={contentWidth} className="container-content" id="main">
            <ScreenSkeleton name={`screen-${accountType}-${selectedTransaction ? 'transaction-details' : subPage ? `detail-${subPage.type}` : activeNavItem.toLowerCase().replaceAll(' ', '-')}`}>
              {renderContent()}
            </ScreenSkeleton>
          </Container>
        </div>
      </div>

      <PrototypeSettings cardWidth={isBusinessCardPage ? cardWidth : undefined} onCardWidthChange={setCardWidth} />
    </div>
    </SnackbarProvider>
  );
}

function AppContent() {
  return (
    <>
    <style dangerouslySetInnerHTML={{ __html: GALLERY_CSS }} />
    <LanguageProvider>
      <DatasetProvider>
        <PrototypeNamesProvider>
          <LiveRatesProvider>
            <ShimmerProvider>
              <TransactionActivityProvider>
                <AppInner />
              </TransactionActivityProvider>
            </ShimmerProvider>
          </LiveRatesProvider>
        </PrototypeNamesProvider>
      </DatasetProvider>
    </LanguageProvider>
    </>
  );
}
export default AppContent;
