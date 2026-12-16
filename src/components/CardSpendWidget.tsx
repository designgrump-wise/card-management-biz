import { AvatarView, CardWidget, ListItem } from '@transferwise/components';
import { CardWise, PersonPlus, Plus } from '@transferwise/icons';
import { isCardLimitReached, type CardDetail } from '@shared/data/card-details';
import { formatCardMoney } from '@shared/data/credit-account';
import { CardLimitProgress } from './CardLimitProgress';
import { useLanguage } from '../context/Language';
import './CardSpendWidget.css';

type CardSpendWidgetProps = {
  cards: CardDetail[];
  onNavigate?: () => void;
  onNavigateCard?: (cardId: string) => void;
  onOrderCard?: () => void;
};

export function CardSpendWidget({ cards, onNavigate, onNavigateCard, onOrderCard }: CardSpendWidgetProps) {
  const { t } = useLanguage();
  const accountCards = cards.filter((card) => !card.subscriptionId);
  const isEmpty = accountCards.length === 0;
  const topCards = [...accountCards]
    .sort((a, b) => b.spent / Math.max(1, b.limit) - a.spent / Math.max(1, a.limit))
    .slice(0, 3);

  return (
    <CardWidget
      className={`card-spend-widget${isEmpty ? ' card-spend-widget--empty' : ''}`}
      header={{
        title: t('home.cards.title'),
        titleAction: {
          href: '#cards',
          onClick: (event) => {
            event.preventDefault();
            onNavigate?.();
          },
        },
        ...(!isEmpty ? {
          action: {
            'aria-label': t('cards.orderNewCard'),
            icon: <Plus size={16} />,
            onClick: onOrderCard,
          },
        } : {}),
      }}
    >
      {isEmpty ? (
        <ul className="wds-list list-unstyled m-y-0 card-spend-widget__empty-list">
          <ListItem
            title={t('home.cards.orderFirst')}
            subtitle={t('home.cards.orderFirstSubtitle')}
            media={<ListItem.AvatarView size={48}><CardWise size={24} /></ListItem.AvatarView>}
            control={<ListItem.Navigation onClick={onNavigate} />}
          />
          <ListItem
            title={t('home.cards.getTeamCards')}
            subtitle={t('home.cards.getTeamCardsSubtitle')}
            media={<ListItem.AvatarView size={48}><PersonPlus size={24} /></ListItem.AvatarView>}
            control={<ListItem.Navigation onClick={onNavigate} />}
          />
        </ul>
      ) : (
        <div className="card-spend-widget__rows">
          {topCards.map((card) => {
            const limitReached = isCardLimitReached(card.spent, card.limit);
            return (
              <button
                type="button"
                className="card-spend-widget__row"
                key={card.id}
                onClick={() => onNavigateCard?.(card.id)}
                aria-label={`View ${card.title}, ${card.holder}’s card ending ${card.lastFour}${limitReached ? ` — ${t('home.cards.spendingBlocked')}` : ''}`}
              >
                <div className="card-spend-widget__identity">
                  <div
                    className="card-spend-widget__card-visual"
                    style={card.id === '64009034' && limitReached ? {
                      backgroundColor: 'var(--color-forest-green)',
                      boxShadow: 'inset 0 0 0.4px rgba(255,255,255,0.4), inset 0 -0.6px 0.6px rgba(255,255,255,0.3)',
                    } : undefined}
                  >
                    {card.id === '64009034' && limitReached ? (
                      <span
                        aria-hidden="true"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '100%',
                          height: '100%',
                          backgroundColor: 'rgba(248,248,248,0.6)',
                        }}
                      >
                        <span style={{ width: 24, height: 24, flexShrink: 0 }}>
                          <img src="/assets/41725.svg" alt="" />
                        </span>
                      </span>
                    ) : (
                      <img src={card.image} alt="" />
                    )}
                  </div>
                  <AvatarView size={32} imgSrc={card.holderImage} profileName={card.holder} />
                </div>
                <div className="card-spend-widget__details">
                  <div className="card-spend-widget__topline">
                    <span className="card-spend-widget__card-label">
                      <span className="np-text-body-default-bold">{card.title}</span>
                    </span>
                    <span className="np-text-body-default">
                      <strong>{formatCardMoney(card.spent, card.currency)}</strong>
                      <span className="card-spend-widget__limit"> / {formatCardMoney(card.limit, card.currency)}</span>
                    </span>
                  </div>
                  <CardLimitProgress id={`card-spend-${card.id}`} spent={card.spent} limit={card.limit} currency={card.currency} />
                  {limitReached && (
                    <span className="card-spend-widget__blocked np-text-body-default">
                      {t('home.cards.spendingBlocked')}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </CardWidget>
  );
}
