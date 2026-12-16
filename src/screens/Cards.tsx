import { useState, type ReactNode } from 'react';
import { ListItem, Button, Tabs } from '@transferwise/components';
import { CardPlus, Limit } from '@transferwise/icons';
import type { AccountType } from '@shared/data/account-registry';
import { businessDigitalCardStyles } from '@shared/data/business-card-styles';
import { getCardStatus, type CardDetail } from '@shared/data/card-details';
import { useLanguage } from '../context/Language';
import { BusinessCards } from './BusinessCards';
import { SubscriptionCards } from './SubscriptionCards';
import './Cards.css';

const mediumCardMap: Record<string, string> = {
  ...Object.fromEntries(Object.values(businessDigitalCardStyles).map((style) => [style.image, style.thumbnail])),
  '/assets/embedded/a28a3e0c946e4d05.webp': '/assets/embedded/324fc264a931e3eb.png',
  '/assets/embedded/1bf96e6cf8093f06.webp': '/assets/embedded/f07d05b9ffd63a1a.png',
  '/assets/embedded/4217195cf8f77669.webp': '/assets/embedded/31f6a8baf66b7e90.png',
  '/assets/embedded/ec8d688401d63923.webp': '/assets/embedded/fd20d5dc36441e0a.png',
  '/assets/embedded/9ea94bb9766b2b25.webp': '/assets/embedded/1d85297d143cdaa5.png',
  '/assets/embedded/2d0ea2ff108c56e6.webp': '/assets/embedded/d7c0a2e86a41b92a.png',
  '/assets/embedded/ecf0bae6de2346a5.webp': '/assets/embedded/13c6984d6e9d86c5.png',
  '/assets/embedded/5fecaeea3a05cda9.webp': '/assets/embedded/06c577a67f69f91c.png',
  '/assets/embedded/e5d7ae0abc0cde4c.webp': '/assets/embedded/eb1fb51990c00ffb.png',
  '/assets/embedded/dd57eaa40fc81983.webp': '/assets/embedded/13c6984d6e9d86c5.png',
  '/assets/embedded/3a2c3f0dca2d48ae.webp': '/assets/embedded/91ee92e41ea02079.png',
};

function CardThumbnail({ image }: { image: string }) {
  const src = mediumCardMap[image] || image;
  return (
    <div className="card-thumbnail">
      <img src={src} alt="" className="card-thumbnail__img" />
    </div>
  );
}

function CardsList({ cards, onNavigateCard }: { cards: CardDetail[]; onNavigateCard?: (cardId: string) => void }) {
  const { t } = useLanguage();
  const allCards = cards.filter((card) => !card.subscriptionId);
  const currentAccountCards = allCards.filter((c) => c.accountNameKey === 'home.currentAccount');
  const subAccountCards = allCards.filter((c) => c.accountNameKey !== 'home.currentAccount');

  return (
    <>
      <ul className="wds-list list-unstyled m-y-0 cards-list">
        <ListItem
          title={<span className="np-text-body-large" style={{ fontWeight: 600 }}>{t('cards.spendingLimits')}</span>}
          subtitle={t('cards.spendingLimitsSub')}
          media={
            <ListItem.AvatarView size={48}>
              <Limit size={24} />
            </ListItem.AvatarView>
          }
          control={<ListItem.Navigation onClick={() => {}} />}
        />
      </ul>

      <ul className="wds-list list-unstyled m-y-0 cards-list cards-list--cards">
        {currentAccountCards.map((card, i) => (
          <ListItem
            key={`current-${i}`}
            title={<span className="np-text-body-large" style={{ fontWeight: 600 }}>{card.title} •••• {card.lastFour}</span>}
            subtitle={getCardStatus(card) === 'active' ? t('common.readyToUse') : getCardStatus(card)}
            media={<CardThumbnail image={card.image ?? ''} />}
            control={<ListItem.Navigation onClick={() => onNavigateCard?.(card.id)} />}
          />
        ))}
        {subAccountCards.map((card, i) => (
          <ListItem
            key={`sub-${i}`}
            title={<span className="np-text-body-large" style={{ fontWeight: 600 }}>{card.title} •••• {card.lastFour}</span>}
            subtitle={`${t(card.accountNameKey as any)} • ${getCardStatus(card) === 'active' ? t('common.readyToUse') : getCardStatus(card)}`}
            media={<CardThumbnail image={card.image ?? ''} />}
            control={<ListItem.Navigation onClick={() => onNavigateCard?.(card.id)} />}
          />
        ))}
      </ul>
    </>
  );
}

export function Cards({ accountType = 'personal', cards, onUpdateCard, onOrderCard, onNavigateCard, onAddMoney, embedded = false, renderSpendingLinks }: { accountType?: AccountType; cards: CardDetail[]; onUpdateCard: (cardId: string, changes: Partial<CardDetail>) => void; onOrderCard?: () => void; onNavigateCard?: (cardId: string) => void; onAddMoney: () => void; embedded?: boolean; renderSpendingLinks?: (card: CardDetail) => ReactNode }) {
  const { t } = useLanguage();
  const [tab, setTab] = useState(0);
  const isBusiness = accountType === 'business';

  if (embedded && isBusiness) return <BusinessCards cards={cards} onUpdateCard={onUpdateCard} onNavigateCard={onNavigateCard} CardThumbnail={CardThumbnail} renderSpendingLinks={renderSpendingLinks} />;

  return (
    <div className="cards-page">
      <div className="cards-page__header">
        <h1 className="np-text-title-screen" style={{ margin: 0 }}>{t('cards.title')}</h1>
        <Button
          v2
          size="sm"
          priority="primary"
          addonStart={{ type: 'icon', value: <CardPlus size={16} /> }}
          onClick={() => onOrderCard?.()}
        >
          {t('cards.orderCard')}
        </Button>
      </div>

      <Tabs
        className="cards-page__tabs"
        name="cards"
        selected={tab}
        onTabSelect={setTab}
        headerWidth="auto"
        changeTabOnSwipe={false}
        tabs={[
          {
            title: t('cards.allCards'),
            disabled: false,
            content: isBusiness ? (
              <BusinessCards cards={cards} onUpdateCard={onUpdateCard} onNavigateCard={onNavigateCard} CardThumbnail={CardThumbnail} />
            ) : (
              <div className="np-section m-b-4">
                <h5 className="np-text-title-group np-header np-header--group p-y-2" style={{ margin: 0, paddingTop: 8 }}>
                  {t('cards.yourCards')}
                </h5>
                <CardsList cards={cards} onNavigateCard={onNavigateCard} />
              </div>
            ),
          },
          {
            title: t('cards.subscriptionCards'),
            disabled: false,
            content: <SubscriptionCards cards={cards} onNavigateCard={onNavigateCard} onAddMoney={onAddMoney} />,
          },
        ]}
      />
    </div>
  );
}
