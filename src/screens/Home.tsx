import { useState, useCallback, useRef } from 'react';
import { Plus, RequestReceive, Send, Savings, Suitcase, Calendar, Cross } from '@transferwise/icons';
import { Button, IconButton, ListItem } from '@transferwise/components';
import { Flag, Illustration } from '@wise/art';
import type { AccountType } from '@shared/data/account-registry';
import { useActiveCurrencies, useActiveTransactions, useActiveJars } from '../hooks/useDatasetData';
import { useVisibleAccounts, useAllCards } from '../hooks/useAccountRegistry';
import { usePrototypeNames } from '../context/PrototypeNames';
import { useLanguage, useTxLabels } from '../context/Language';
import { convertToHomeCurrency, usdBaseRates } from '@shared/data/currency-rates';
import type { CurrencyData } from '@shared/data/currencies';
import type { TranslationKey } from '../translations/en';
import { TotalBalanceHeader } from '../components/TotalBalanceHeader';
import { ActionButtonRow } from '../components/ActionButtonRow';
import { Carousel } from '../components/Carousel';
import { HomeAccountStack } from '../components/HomeAccountStack';
import { EmptyAccountCard } from '../components/EmptyAccountCard';
import { computeTotalBalance, maskAmount } from '@shared/data/balances';
import { useDataset } from '../context/Dataset';
import { TaskCard } from '../components/TaskCard';
import { TasksStack } from '../components/TasksStack';
import { ActivitySummary } from '../components/ActivitySummary';
import { SendAgainCard } from '../components/SendAgainCard';
import { PromotionBanner } from '../components/PromotionBanner';
import { TransferCalculator } from '../components/TransferCalculator';
import { PageFooter } from '../components/PageFooter';
import { CardSpendWidget } from '../components/CardSpendWidget';
import type { CardDetail } from '@shared/data/card-details';
import { creditAccount, creditAvailable, creditOwed, formatCardMoney } from '@shared/data/credit-account';
import './Home.css';
import { scrollAppToTop } from '../utils/appScroll';

function buildBalances(currencyList: CurrencyData[]) {
  return currencyList.map((c) => ({
    code: c.code,
    amount: `${c.symbol}${c.balance.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    value: c.balance,
  }));
}

type PromoVariant = {
  sectionTitleKey: TranslationKey;
  titleKey: TranslationKey;
  subtitleKey?: TranslationKey;
  backgroundImage?: string;
  backgroundColor: string;
  illustrationName: 'multi-currency' | 'interest' | null;
  ctaLabelKey?: TranslationKey;
  disclaimerKey?: TranslationKey;
};

const allPromotionVariants: PromoVariant[] = [
  {
    sectionTitleKey: 'promo.youngExplorer.section',
    titleKey: 'promo.youngExplorer.title',
    subtitleKey: 'promo.youngExplorer.subtitle',
    backgroundImage: 'https://wise.com/public-resources/assets/launchpad/promotion/v3/young-explorer/v2/backpack.png',
    backgroundColor: 'var(--color-dark-purple)',
    illustrationName: null,
  },
  {
    sectionTitleKey: 'promo.largeTransfers.section',
    titleKey: 'promo.largeTransfers.title',
    backgroundColor: 'var(--color-forest-green)',
    illustrationName: 'multi-currency',
  },
  {
    sectionTitleKey: 'promo.explore.section',
    titleKey: 'promo.explore.title',
    subtitleKey: 'promo.explore.subtitle',
    backgroundColor: 'var(--color-forest-green)',
    illustrationName: 'interest',
    ctaLabelKey: 'common.learnMore',
    disclaimerKey: 'promo.explore.disclaimer',
  },
  {
    sectionTitleKey: 'promo.fifa.section',
    titleKey: 'promo.fifa.title',
    subtitleKey: 'promo.fifa.subtitle',
    backgroundImage: '/assets/embedded/b9218aa16b49596e.png',
    backgroundColor: 'var(--color-forest-green)',
    illustrationName: null,
  },
];

// Business only: order team cards
const expenseCardsVariant: PromoVariant = {
  sectionTitleKey: 'promo.expenseCards.section',
  titleKey: 'promo.expenseCards.title',
  subtitleKey: 'promo.expenseCards.subtitle',
  backgroundImage: '/assets/embedded/65dc32b3111cba06.jpg',
  backgroundColor: 'var(--color-forest-green)',
  illustrationName: null,
};

// Business: exclude Young Explorer and FIFA, add the business-only expense cards promo
const businessPromotionVariants: PromoVariant[] = [
  ...allPromotionVariants.filter((p) => p.sectionTitleKey !== 'promo.youngExplorer.section' && p.sectionTitleKey !== 'promo.fifa.section'),
  expenseCardsVariant,
];



const assetMap: Record<string, string> = {
  '/assets/embedded/d0bffba26c15e578.jpg': "/assets/embedded/d0bffba26c15e578.jpg",
  '/assets/embedded/27616f994c83f7aa.jpg': "/assets/embedded/27616f994c83f7aa.jpg",
  '/assets/embedded/18377cfa5264974e.jpg': "/assets/embedded/18377cfa5264974e.jpg",
};
function resolveAsset(path?: string): string | undefined {
  return path ? assetMap[path] ?? path : undefined;
}

type SendAgainRecipient = { name: string; subtitle: string; avatarUrl?: string; hasFastFlag: boolean; badgeFlagCode?: string };

export function Home({ onNavigate, onNavigateCard, onOrderCard, cardDetails = [], onNavigateAccount, onNavigateCurrency, onNavigateSubAccount, onNavigateSubAccountCurrency, onNavigateJarAccount, onNavigateJarCurrency, accountType = 'personal', balanceHidden, onToggleBalance, onAddMoney, onSend, onSendWithCurrency, onSendAgain, onRequest, onPaymentLink, onAccountDetails, onOpen, personalAvatarUrl }: { onNavigate?: (page: string) => void; onNavigateCard?: (cardId: string) => void; onOrderCard?: () => void; cardDetails?: CardDetail[]; onNavigateAccount?: () => void; onNavigateCurrency?: (code: string) => void; onNavigateSubAccount?: (subPageType: string) => void; onNavigateSubAccountCurrency?: (subPageType: string, code: string) => void; onNavigateJarAccount?: (jarId: string) => void; onNavigateJarCurrency?: (jarId: string, code: string) => void; accountType?: AccountType; balanceHidden?: boolean; onToggleBalance?: () => void; onAddMoney?: () => void; onSend?: () => void; onSendWithCurrency?: (sourceCurrency: string, targetCurrency: string, sourceAmount?: string, targetAmount?: string) => void; onSendAgain?: (recipient: SendAgainRecipient, amount?: string) => void; onRequest?: () => void; onPaymentLink?: () => void; onAccountDetails?: (subPageType?: string) => void; onOpen?: () => void; personalAvatarUrl?: string }) {
  const { consumerName, businessName, consumerHomeCurrency, businessHomeCurrency } = usePrototypeNames();
  const { t } = useLanguage();
  const txLabels = useTxLabels();
  const { dataset } = useDataset();
  const rates = usdBaseRates;
  const isBusiness = accountType === 'business';
  const homeCurrency = isBusiness ? businessHomeCurrency : consumerHomeCurrency;
  const activeCurrencies = useActiveCurrencies(accountType);
  const activeTransactions = useActiveTransactions(accountType, consumerName, businessName, txLabels);
  const activeJars = useActiveJars(accountType);
  const visibleAccounts = useVisibleAccounts(accountType);
  const allCards = useAllCards(accountType);
  const cardCount = allCards.filter((c) => c.accountNameKey === 'home.currentAccount').length;
  const accountBalances = buildBalances(activeCurrencies);
  // Account card total: convert all currencies to the account's first/display currency
  const accountDisplayCode = activeCurrencies[0]?.code ?? 'GBP';
  const accountDisplaySymbol = activeCurrencies[0]?.symbol ?? '£';
  const currentAccountInDisplayCurrency = activeCurrencies.reduce((sum, c) => sum + convertToHomeCurrency(c.balance, c.code, accountDisplayCode, rates), 0);
  const currentAccountFormatted = currentAccountInDisplayCurrency.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  // TotalBalanceHeader: single source of truth via computeTotalBalance (includes all accounts + jars + groups)
  const totalBalance = computeTotalBalance(accountType, homeCurrency, rates, dataset);
  const totalBalanceFormatted = totalBalance.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const [transitioningToTx, setTransitioningToTx] = useState(false);
  const txSectionRef = useRef<HTMLElement>(null);
  const homeRef = useRef<HTMLDivElement>(null);

  const handleSeeAllTransactions = useCallback(() => {
    if (!txSectionRef.current || !homeRef.current) {
      onNavigate?.('Transactions');
      return;
    }
    const rect = txSectionRef.current.getBoundingClientRect();
    const mainEl = document.getElementById('main');
    const mainTop = mainEl?.getBoundingClientRect().top ?? 0;
    const offset = rect.top - mainTop;
    txSectionRef.current.style.setProperty('--tx-slide-offset', `-${offset}px`);
    setTransitioningToTx(true);
    scrollAppToTop('smooth');
    // Wait for both scroll and slide animation to settle before switching
    setTimeout(() => {
      scrollAppToTop();
      onNavigate?.('Transactions');
    }, 420);
  }, [onNavigate]);

  const [showSendAgain, setShowSendAgain] = useState(true);
  const [sendAgainDismissing, setSendAgainDismissing] = useState(false);
  const [showPromotion, setShowPromotion] = useState(true);
  const [promotionDismissing, setPromotionDismissing] = useState(false);
  const promotionVariants = accountType === 'business' ? businessPromotionVariants : allPromotionVariants;
  // Business defaults to the expense cards promo on load; personal still rotates at random
  const [promoIndex] = useState(() => {
    const expenseCardsIndex = promotionVariants.findIndex((p) => p.sectionTitleKey === 'promo.expenseCards.section');
    return expenseCardsIndex >= 0 ? expenseCardsIndex : Math.floor(Math.random() * promotionVariants.length);
  });
  const promo = promotionVariants[promoIndex];

  const handleDismissSendAgain = useCallback(() => {
    setSendAgainDismissing(true);
    setTimeout(() => setShowSendAgain(false), 900);
  }, []);

  const handleDismissPromotion = useCallback(() => {
    setPromotionDismissing(true);
    setTimeout(() => setShowPromotion(false), 900);
  }, []);

  const [showPayInvoices, setShowPayInvoices] = useState(true);
  const [payInvoicesDismissing, setPayInvoicesDismissing] = useState(false);

  const handleDismissPayInvoices = useCallback(() => {
    setPayInvoicesDismissing(true);
    setTimeout(() => setShowPayInvoices(false), 900);
  }, []);


  return (
    <div className={`home${transitioningToTx ? ' home--tx-transitioning' : ''}`} ref={homeRef}>
      {/* Total Balance + Actions — no padding */}
      <section className="section">
        <TotalBalanceHeader amount={totalBalanceFormatted} currency={homeCurrency} onInsightsClick={onNavigate ? () => onNavigate('Insights') : undefined} variant={accountType === 'business' ? 'business' : 'personal'} balanceHidden={balanceHidden} onToggleBalance={onToggleBalance} />
      </section>

      {/* Action Buttons */}
      <section className="section">
        <ActionButtonRow accountType={accountType} onAddMoney={onAddMoney} onSend={onSend} onRequest={onRequest} onPaymentLink={onPaymentLink} />
      </section>

      {/* Account Cards */}
      <section className="section">
        <Carousel>
          <HomeAccountStack
            title={t('home.currentAccount')}
            totalAmount={`${accountDisplaySymbol}${currentAccountFormatted}`}
            currencyCount={activeCurrencies.length}
            balances={accountBalances}
            balanceHidden={balanceHidden}
            hasCards={true}
            cardCount={cardCount}
            onNavigateCards={onNavigate ? () => onNavigate('Cards') : undefined}
            onAddCard={onOrderCard}
            onNavigateAccount={onNavigateAccount}
            onNavigateCurrency={onNavigateCurrency}
            businessCardStyle={accountType === 'business'}
            onAccountDetails={() => onAccountDetails?.('account')}
          />
          {visibleAccounts
            .filter((a) => a.subPageType !== 'account')
            .map((account) => {
              if (account.subPageType === 'credit-account') {
                const openCredit = () => onNavigateSubAccount?.('credit-account');
                return (
                  <HomeAccountStack
                    key={account.id}
                    title={t('home.businessCredit')}
                    totalAmount={formatCardMoney(creditAvailable, 'USD', 0)}
                    currencyCount={creditAccount.currencyCodes.length}
                    balances={creditAccount.currencyCodes.map((code) => ({ code, amount: '' }))}
                    balanceHidden={balanceHidden}
                    cardCount={account.getCards(accountType).length}
                    credit={{ owed: creditOwed, limit: creditAccount.limit }}
                    onNavigateCards={() => onNavigate?.('Cards')}
                    onNavigateAccount={openCredit}
                    onAccountDetails={openCredit}
                  />
                );
              }
              const currencies = account.getCurrencies();
              const totalInGBP = currencies.reduce((sum, c) => sum + convertToHomeCurrency(c.balance, c.code, 'GBP', rates), 0);
              const onAccount = () => onNavigateSubAccount?.(account.subPageType);
              const onCurrency = (code: string) => onNavigateSubAccountCurrency?.(account.subPageType, code);
              const accountCards = account.getCards(accountType);
              const hasVisualCards = account.features.hasCards || !!account.homeCard?.cardTopImage;
              const visualCardCount = account.features.hasCards
                ? accountCards.length
                : (account.homeCard?.cardBottomImage ? 2 : (account.homeCard?.cardTopImage ? 1 : 0));
              // Derive card images: prefer homeCard overrides, fall back to registry card images
              // Physical cards use the default card-green.jpg in MCA (don't override with Cards tab PNGs)
              const derivedTopImage = account.homeCard?.cardTopImage
                ? resolveAsset(account.homeCard.cardTopImage)
                : accountCards.length >= 2 && accountCards[1].type === 'digital' ? accountCards[1].image : undefined;
              const derivedBottomImage = account.homeCard?.cardBottomImage
                ? resolveAsset(account.homeCard.cardBottomImage)
                : accountCards.length >= 1 && accountCards[0].type === 'digital' ? accountCards[0].image : undefined;

              return (
                <HomeAccountStack
                  key={account.id}
                  title={t(account.nameKey as any)}
                  totalAmount={`£${totalInGBP.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                  currencyCount={currencies.length}
                  balances={buildBalances(currencies)}
                  balanceHidden={balanceHidden}
                  hasCards={hasVisualCards}
                  cardCount={visualCardCount}
                  onNavigateCards={onNavigate ? () => onNavigate('Cards') : undefined}
                  onAddCard={onOrderCard}
                  onNavigateAccount={onAccount}
                  onNavigateCurrency={onCurrency}
                  cardTopImage={derivedTopImage}
                  cardBottomImage={derivedBottomImage}
                  hideAccountDetails={!account.features.hasAccountDetails}
                  cardInfoLight={account.homeCard?.cardInfoLight ?? false}
                  businessCardStyle={isBusiness && accountCards[0]?.type === 'physical'}
                  onAccountDetails={account.features.hasAccountDetails ? () => onAccountDetails?.(account.subPageType) : undefined}
                  /* Sharing accounts show who's in them; team (business) accounts don't. */
                  participants={account.features.participantStyle === 'sharing' ? account.participants : undefined}
                  personalAvatarUrl={personalAvatarUrl}
                />
              );
            })}
          {activeJars.map((jar) => {
            const jarBalances = jar.currencies.map((c) => ({ code: c.code, amount: `${c.symbol}${c.balance.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` }));
            const jarTotal = jar.currencies.length >= 2
              ? `${jar.currencies.reduce((sum, c) => sum + convertToHomeCurrency(c.balance, c.code, jar.currencies[0].code, rates), 0).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${jar.currencies[0].code}`
              : undefined;
            return (
              <HomeAccountStack
                key={jar.id}
                title={t(jar.nameKey as any)}
                headerIcon={jar.iconName === 'Suitcase' ? <Suitcase size={24} /> : <Savings size={24} />}
                headerLabel={t('home.jar')}
                headerColor={jar.color}
                hasCards={false}
                hideAccountDetails
                totalAmount={jarTotal}
                currencyCount={jar.currencies.length}
                balances={jarBalances}
                balanceHidden={balanceHidden}
                onNavigateAccount={() => onNavigateJarAccount?.(jar.id)}
                onNavigateCurrency={(code) => onNavigateJarCurrency?.(jar.id, code)}
              />
            );
          })}
          <EmptyAccountCard onOpen={onOpen} />
        </Carousel>
      </section>

      {/* Tasks */}
      <section className="section">
        <TasksStack>
          {[
            <TaskCard
              key="paused"
              icon={<Plus size={24} />}
              sentiment="warning"
              title={accountType === 'business' ? t('tasks.pausedBusiness') : t('tasks.pausedPersonal')}
              description={t('tasks.pausedDescription')}
              actionLabel={t('common.review')}
            />,
            <TaskCard
              key="requests"
              icon={accountType === 'business' ? <Send size={24} /> : <RequestReceive size={24} />}
              sentiment="warning"
              title={accountType === 'business' ? t('tasks.requestsBusiness') : t('tasks.requestsPersonal')}
              description={accountType === 'business' ? t('tasks.requestsDescBusiness') : t('tasks.requestsDescPersonal')}
              actionLabel={t('common.review')}
            />,
          ]}
        </TasksStack>
      </section>

      {/* Cards — business spend snapshot */}
      {isBusiness && (
        <section className="section">
          <CardSpendWidget cards={cardDetails} onNavigateCard={onNavigateCard} onOrderCard={onOrderCard} onNavigate={onNavigate ? () => onNavigate('Cards') : undefined} />
        </section>
      )}

      {/* Pay invoices — business only */}
      {isBusiness && showPayInvoices && (
        <section className={`section section--dismissible${payInvoicesDismissing ? ' section--dismissing' : ''}`}>
          <div className="section-header">
            <h3 className="np-text-title-subsection" style={{ margin: 0 }}>{t('home.payInvoices.section')}</h3>
          </div>
          <div className="pay-invoices">
            <div className="pay-invoices__dismiss">
              <IconButton
                size={32}
                priority="tertiary"
                aria-label={t('common.dismiss')}
                onClick={handleDismissPayInvoices}
              >
                <Cross size={16} />
              </IconButton>
            </div>
            <Illustration name="documents-folder-business" size="small" disablePadding className="pay-invoices__illustration" />
            <h4 className="np-text-body-large-bold pay-invoices__title">{t('home.payInvoices.title')}</h4>
            <p className="np-text-body-default pay-invoices__body">{t('home.payInvoices.description')}</p>
            <div className="pay-invoices__actions">
              <Button v2 size="md" priority="primary" onClick={() => onNavigate?.('Payments')}>{t('common.getStarted')}</Button>
              <Button v2 size="md" priority="secondary-neutral" onClick={() => onNavigate?.('Payments')}>{t('common.learnMore')}</Button>
            </div>
          </div>
        </section>
      )}

      {/* Transactions */}
      <section className="section home__tx-section" ref={txSectionRef}>
        <h1 className="np-text-title-screen home__tx-page-title" style={{ margin: 0 }}>{t('home.transactions')}</h1>
        <div className="section-header home__tx-section-header">
          <h3 className="np-text-title-subsection" style={{ margin: 0 }}>{t('home.transactions')}</h3>
          <Button v2 size="sm" priority="tertiary" onClick={handleSeeAllTransactions}>{t('common.seeAll')}</Button>
        </div>
        <ul className={`wds-list list-unstyled m-y-0 transactions-list${isBusiness ? ' home__tx-list--business' : ''}`}>
          {activeTransactions.slice(0, 3).map((tx, i) => (
            <ActivitySummary
              key={i}
              transaction={tx}
              icon={tx.icon}
              imgSrc={tx.imgSrc}
              name={tx.name}
              subtitle={tx.subtitle}
              amount={balanceHidden ? maskAmount(tx.amount) : tx.amount}
              isPositive={tx.isPositive}
            />
          ))}
        </ul>
      </section>

      {/* Your returns — business only */}
      {isBusiness && (
        <section className="section">
          <div className="section-header">
            <h3 className="np-text-title-subsection" style={{ margin: 0 }}>{t('home.returns.section')}</h3>
            {/* Deliberately inert — the button stays for layout, but goes nowhere. */}
            <Button v2 size="sm" priority="tertiary">{t('common.explore')}</Button>
          </div>
          <ul className="wds-list list-unstyled m-y-0">
            <ListItem
              inverted
              className="home__returns-item"
              title={null}
              subtitle={t('home.returns.prompt', { currency: homeCurrency })}
              spotlight="inactive"
              media={
                <ListItem.AvatarLayout
                  size={48}
                  orientation="diagonal"
                  avatars={[
                    { asset: <Flag code={homeCurrency} /> },
                    { style: { backgroundColor: 'var(--color-interactive-accent)', color: 'var(--color-interactive-control)' }, asset: <Plus size={24} /> },
                  ]}
                />
              }
              control={<ListItem.Navigation />}
            />
          </ul>
          <p className="np-text-body-default home__returns-disclaimer">{t('home.returns.disclaimer')}</p>
        </section>
      )}

      {/* Outgoing payments — business only */}
      {isBusiness && (
        <section className="section">
          <div className="section-header">
            <div>
              <h3 className="np-text-title-subsection" style={{ margin: 0 }}>{t('home.outgoing.section')}</h3>
              <div className="np-text-body-default home__outgoing-subtitle">{t('home.outgoing.subtitle')}</div>
            </div>
            <Button v2 size="sm" priority="tertiary" onClick={onNavigate ? () => onNavigate('Payments') : undefined}>{t('common.seeAll')}</Button>
          </div>
          <ul className="wds-list list-unstyled m-y-0">
            <ListItem
              disabled
              title={t('home.outgoing.empty')}
              media={
                <ListItem.AvatarView size={48} style={{ backgroundColor: 'var(--color-background-neutral)', border: 'none' }}>
                  <Calendar size={24} />
                </ListItem.AvatarView>
              }
            />
          </ul>
        </section>
      )}

      {/* Send Again */}
      {showSendAgain && (
        <section className={`section section--dismissible${sendAgainDismissing ? ' section--dismissing' : ''}`}>
          <div className="section-header">
            <h3 className="np-text-title-subsection" style={{ margin: 0 }}>{t('home.sendAgain')}</h3>
          </div>
          {accountType === 'business' ? (
            <SendAgainCard
              name="Sarah Chen"
              handle="Wise account"
              amount="1,200.00 GBP"
              avatarUrl="https://www.tapback.co/api/avatar/sarah-chen.webp"
              showFastFlag
              onDismiss={handleDismissSendAgain}
              onRepeat={() => onSendAgain?.({ name: 'Sarah Chen', subtitle: 'Wise account', avatarUrl: 'https://www.tapback.co/api/avatar/sarah-chen.webp', hasFastFlag: true }, '1,200.00 GBP')}
              onEdit={() => onSendAgain?.({ name: 'Sarah Chen', subtitle: 'Wise account', avatarUrl: 'https://www.tapback.co/api/avatar/sarah-chen.webp', hasFastFlag: true })}
            />
          ) : (
            <SendAgainCard
              name="Christie Davis"
              handle="@christied25"
              amount="0.01 GBP"
              avatarUrl="https://www.tapback.co/api/avatar/christie-davis.webp"
              showFastFlag
              onDismiss={handleDismissSendAgain}
              onRepeat={() => onSendAgain?.({ name: 'Christie Davis', subtitle: '@christied25', avatarUrl: 'https://www.tapback.co/api/avatar/christie-davis.webp', hasFastFlag: true }, '0.01 GBP')}
              onEdit={() => onSendAgain?.({ name: 'Christie Davis', subtitle: '@christied25', avatarUrl: 'https://www.tapback.co/api/avatar/christie-davis.webp', hasFastFlag: true })}
            />
          )}
        </section>
      )}

      {/* Promotion Banner — before calculator for personal */}
      {accountType !== 'business' && showPromotion && (
        <section className={`section section--dismissible${promotionDismissing ? ' section--dismissing' : ''}`}>
          <div className="section-header">
            <h3 className="np-text-title-subsection" style={{ margin: 0 }}>{t(promo.sectionTitleKey)}</h3>
          </div>
          <PromotionBanner
            title={t(promo.titleKey)}
            subtitle={promo.subtitleKey ? t(promo.subtitleKey) : undefined}
            backgroundImage={promo.backgroundImage}
            backgroundColor={promo.backgroundColor}
            illustration={promo.illustrationName ? <Illustration name={promo.illustrationName} size="large" /> : undefined}
            ctaLabel={promo.ctaLabelKey ? t(promo.ctaLabelKey) : undefined}
            disclaimer={promo.disclaimerKey ? t(promo.disclaimerKey) : undefined}
            onDismiss={handleDismissPromotion}
          />
        </section>
      )}

      {/* Transfer Calculator */}
      <section className="section">
        <div className="section-header">
          <h3 className="np-text-title-subsection" style={{ margin: 0 }}>{t('home.transferCalculator')}</h3>
        </div>
        <TransferCalculator onSend={onSendWithCurrency ?? ((src: string, _tgt: string) => onSend?.())} />
      </section>

      {/* Promotion Banner — after calculator for business */}
      {accountType === 'business' && showPromotion && (
        <section className={`section section--dismissible${promotionDismissing ? ' section--dismissing' : ''}`}>
          <div className="section-header">
            <h3 className="np-text-title-subsection" style={{ margin: 0 }}>{t(promo.sectionTitleKey)}</h3>
          </div>
          <PromotionBanner
            title={t(promo.titleKey)}
            subtitle={promo.subtitleKey ? t(promo.subtitleKey) : undefined}
            backgroundImage={promo.backgroundImage}
            backgroundColor={promo.backgroundColor}
            illustration={promo.illustrationName ? <Illustration name={promo.illustrationName} size="large" /> : undefined}
            ctaLabel={promo.ctaLabelKey ? t(promo.ctaLabelKey) : undefined}
            disclaimer={promo.disclaimerKey ? t(promo.disclaimerKey) : undefined}
            onDismiss={handleDismissPromotion}
          />
        </section>
      )}

      {/* Footer */}
      <section className="section">
        <PageFooter />
      </section>
    </div>
  );
}
