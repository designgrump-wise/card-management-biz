import type { ReactNode } from 'react';
import Image from '@/components/PrototypeImage';
import { AvatarLayout, Button } from '@transferwise/components';
import { Flag } from '@wise/art';
import type { Participant } from '@shared/data/account-registry';
import { maskAmount } from '@shared/data/balances';
import { useLanguage } from '../context/Language';
import { useShimmer } from '../context/Shimmer';
import { ShimmerBar, ShimmerButton, ShimmerRect } from './Shimmer';
import './MultiCurrencyAccountCard.css';
import './HomeAccountStack.css';

const assetPathPrefix = '/assets/account-stack';
const assets = {
  cardBack: `${assetPathPrefix}/de289.webp`,
  chevron: `${assetPathPrefix}/f96c9.svg`,
  brand: `${assetPathPrefix}/651c7.svg`,
  avatar: `${assetPathPrefix}/495ea.svg`,
  bank: `${assetPathPrefix}/af845.svg`,
  addCard: '/assets/13971.svg',
};
const creditAssetPath = '/assets/credit-account';
const creditAssets = {
  ...assets,
  chevron: `${creditAssetPath}/ee7f4.svg`,
  brand: `${creditAssetPath}/7760b.svg`,
  avatar: `${creditAssetPath}/9eaa9.svg`,
  bank: `${creditAssetPath}/8cf86.svg`,
};

type Props = {
  title: string;
  totalAmount?: string;
  currencyCount: number;
  balances: { code: string; amount: string }[];
  balanceHidden?: boolean;
  hasCards?: boolean;
  cardCount?: number;
  cardTopImage?: string;
  cardBottomImage?: string;
  cardInfoLight?: boolean;
  businessCardStyle?: boolean;
  hideAccountDetails?: boolean;
  participants?: Participant[];
  personalAvatarUrl?: string;
  headerIcon?: ReactNode;
  headerLabel?: string;
  headerColor?: string;
  credit?: { owed: number; limit: number };
  onNavigateCards?: () => void;
  onAddCard?: () => void;
  onNavigateAccount?: () => void;
  onNavigateCurrency?: (code: string) => void;
  onAccountDetails?: () => void;
};

/** The compact wallet treatment is intentionally local to Home's account carousel. */
export function HomeAccountStack({
  title,
  totalAmount,
  currencyCount,
  balances,
  balanceHidden,
  hasCards = true,
  cardCount = 2,
  cardTopImage,
  cardBottomImage,
  cardInfoLight,
  businessCardStyle,
  hideAccountDetails,
  participants,
  personalAvatarUrl,
  headerIcon,
  headerLabel,
  headerColor,
  credit,
  onNavigateCards,
  onAddCard,
  onNavigateAccount,
  onNavigateCurrency,
  onAccountDetails,
}: Props) {
  const { t } = useLanguage();
  const { shimmerMode } = useShimmer();
  const stackAssets = credit ? creditAssets : assets;
  const amount = totalAmount ?? balances[0]?.amount;
  const people = participants?.length
    ? [
        { imgSrc: personalAvatarUrl },
        ...participants.map((person) => ({
          imgSrc: person.imgSrc,
          profileName: person.name,
        })),
      ]
    : null;
  const visibleCurrencies = balances.slice(0, 2);
  const extraCurrencies = Math.max(0, currencyCount - visibleCurrencies.length);
  const showCards = hasCards && cardCount > 0;
  const showEmptyCard = hasCards && cardCount === 0;
  const lightHeader = showCards && (cardInfoLight || businessCardStyle || !!credit);

  if (shimmerMode) {
    return (
      <article className="home-account-stack" aria-busy="true">
        <div className="home-account-stack__cards" aria-hidden="true">
          <ShimmerRect height={80} borderRadius={20} />
        </div>
        <div className="home-account-stack__wallet" aria-hidden="true">
          <div className="home-account-stack__pocket" />
          <div className="home-account-stack__content">
            <div className="home-account-stack__summary">
              <ShimmerBar width={128} height={22} />
              <ShimmerBar width={176} height={34} />
            </div>
            <div className="home-account-stack__actions">
              <ShimmerButton width={152} height={32} />
              <ShimmerButton width={88} height={32} />
            </div>
          </div>
        </div>
      </article>
    );
  }

  const openCurrencies = () => {
    if (currencyCount === 1 && balances[0] && onNavigateCurrency) {
      onNavigateCurrency(balances[0].code);
    } else {
      onNavigateAccount?.();
    }
  };

  return (
    <article className={`home-account-stack${credit ? ' home-account-stack--credit' : ''}`}>
      <div
        className={`home-account-stack__cards${!hasCards ? ' home-account-stack__cards--plain' : ''}${showEmptyCard ? ' home-account-stack__cards--empty' : ''}${showCards && businessCardStyle ? ' home-account-stack__cards--business' : ''}${lightHeader ? ' home-account-stack__cards--light' : ''}`}
      >
        {showCards && cardCount >= 2 && (
          <div className="home-account-stack__rear" aria-hidden="true">
            {!credit && <Image src={cardTopImage || assets.cardBack} fill sizes="345px" alt="" />}
          </div>
        )}
        <div
          className="home-account-stack__face"
          style={{ top: hasCards && cardCount >= 2 ? 6 : 0, backgroundColor: headerColor }}
          aria-hidden="true"
        >
          {showCards && !businessCardStyle && (cardBottomImage || (cardCount <= 1 && cardTopImage)) && (
            <Image src={(cardBottomImage || cardTopImage)!} fill sizes="345px" alt="" />
          )}
        </div>
        {showEmptyCard ? (
          <div className="home-account-stack__add-card" data-node-id="2070:9070">
            <Button
              v2
              block
              size="sm"
              priority="tertiary"
              className="home-account-stack__add-card-button"
              onClick={onAddCard ?? onNavigateCards}
              aria-label={`${t('accountCard.addCard')} — ${title}`}
              addonEnd={{
                type: 'icon',
                value: <Image src={assets.addCard} width={16} height={16} loading="eager" alt="" />,
              }}
            >
              {t('accountCard.addCard')}
            </Button>
          </div>
        ) : showCards ? (
          <button
            className="home-account-stack__card-navigation"
            type="button"
            onClick={onNavigateCards}
          >
            <span className="home-account-stack__card-link">
              {t('accountCard.cards', { count: cardCount })}
              <Image src={stackAssets.chevron} width={16} height={16} loading="eager" alt="" />
            </span>
            <Image className="home-account-stack__brand" src={stackAssets.brand} width={24} height={24} loading="eager" alt="" />
          </button>
        ) : headerLabel ? (
          <div className="home-account-stack__header">
            <span>{headerLabel}</span>
            <span aria-hidden="true">{headerIcon}</span>
          </div>
        ) : null}
      </div>

      <div className="home-account-stack__wallet">
        <div className="home-account-stack__pocket" aria-hidden="true" />
        <div className="home-account-stack__content">
          <button
            className="home-account-stack__summary"
            type="button"
            onClick={onNavigateAccount}
          >
            <span className="home-account-stack__label">
              {people ? (
                <AvatarLayout size={16} avatars={people} />
              ) : !headerIcon ? (
                <span className="home-account-stack__avatar" aria-hidden="true">
                  <Image src={stackAssets.avatar} width={12} height={12} loading="eager" alt="" />
                </span>
              ) : null}
              <span>{title}</span>
            </span>
            {amount && (
              <span className="home-account-stack__amount">
                {balanceHidden ? maskAmount(amount) : amount}
              </span>
            )}
            {credit && (
              <>
                <span className="home-account-stack__owed">
                  {balanceHidden ? maskAmount(credit.owed.toLocaleString('en-GB')) : credit.owed.toLocaleString('en-GB')} USD owed
                </span>
                <span
                  className="home-account-stack__credit-track"
                  role="progressbar"
                  aria-label="Available credit"
                  aria-valuemin={0}
                  aria-valuemax={balanceHidden ? undefined : credit.limit}
                  aria-valuenow={balanceHidden ? undefined : credit.limit - credit.owed}
                  aria-valuetext={balanceHidden ? 'Balance hidden' : undefined}
                >
                  <span className="home-account-stack__credit-available" style={{ width: `${balanceHidden ? 50 : (credit.limit - credit.owed) / credit.limit * 100}%` }} />
                  <Image src={`${creditAssetPath}/8fde3.svg`} width={1} height={4} loading="eager" alt="" />
                  <span className="home-account-stack__credit-remainder" />
                </span>
              </>
            )}
          </button>

          <div className="home-account-stack__actions">
            <Button
              v2
              size="sm"
              priority="secondary-neutral"
              className="home-account-stack__pill"
              addonStart={visibleCurrencies.length ? {
                type: 'icon',
                value: (
                  <span className="home-account-stack__currencies" aria-hidden="true">
                    {visibleCurrencies.map(({ code }, index) => (
                      <span
                        key={code}
                        className={`home-account-stack__flag${index < visibleCurrencies.length - 1 || extraCurrencies > 0 ? ' home-account-stack__flag--masked' : ''}`}
                      >
                        {credit ? (
                          <span className="home-account-stack__credit-flag">
                            <Image src={`${creditAssetPath}/${code === 'GBP' ? '976fa.svg' : '0cc81.svg'}`} width={16} height={16} loading="eager" alt="" />
                            <Image className="home-account-stack__flag-outline" src={`${creditAssetPath}/bd2aa.svg`} width={16} height={16} loading="eager" alt="" />
                          </span>
                        ) : <Flag code={code} intrinsicSize={16} loading="eager" />}
                      </span>
                    ))}
                    {extraCurrencies > 0 && (
                      <span className="home-account-stack__extra">+{extraCurrencies}</span>
                    )}
                  </span>
                ),
              } : undefined}
              onClick={openCurrencies}
            >
              {currencyCount} {t('accountCard.currency', { count: currencyCount })}
            </Button>
            {!hideAccountDetails && (
              <Button
                v2
                size="sm"
                priority="secondary-neutral"
                className="home-account-stack__pill"
                addonStart={{
                  type: 'icon',
                  value: <Image src={stackAssets.bank} width={16} height={16} loading="eager" alt="" />,
                }}
                onClick={onAccountDetails}
              >
                {t('transactions.details')}
              </Button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
