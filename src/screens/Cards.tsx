import { useState, type ReactNode } from 'react';
import { ListItem, Button, Tabs } from '@transferwise/components';
import { CardPlus, Limit } from '@transferwise/icons';
import type { AccountType } from '@shared/data/account-registry';
import { getCardStatus, type CardDetail } from '@shared/data/card-details';
import { CardThumbnail } from '../components/CardThumbnail';
import { useLanguage } from '../context/Language';
import { BusinessCards } from './BusinessCards';
import { SubscriptionCards } from './SubscriptionCards';
import './Cards.css';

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

  if (embedded && isBusiness) return <BusinessCards cards={cards} onUpdateCard={onUpdateCard} onNavigateCard={onNavigateCard} renderSpendingLinks={renderSpendingLinks} />;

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
              <BusinessCards cards={cards} onUpdateCard={onUpdateCard} onNavigateCard={onNavigateCard} />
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
