import { useState } from 'react'
import { Modal, Table } from '@transferwise/components'
import { getCardStatus, type CardDetail } from '@shared/data/card-details'
import { useLanguage } from '../context/Language'
import { SubscriptionCardArtwork } from '../components/SubscriptionCardArtwork'
import { SubscriptionOverview } from '../components/SubscriptionOverview'
import { CardLimitProgress } from '../components/CardLimitProgress'
import './SubscriptionCards.css'

const limitFormatter = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
  maximumFractionDigits: 0,
})

function SubscriptionField({ label, value }: { label: string; value: string }) {
  return (
    <div className="subscription-cards__field">
      <span className="subscription-cards__field-label">{label}</span>
      <span className="subscription-cards__strong">{value}</span>
    </div>
  )
}

function SubscriptionLimit({ card, detail = false }: { card: CardDetail; detail?: boolean }) {
  const { t } = useLanguage()
  const id = `subscription-limit-${detail ? 'detail-' : ''}${card.id}`

  return (
    <div className="subscription-cards__limit">
      <CardLimitProgress id={id} spent={card.spent} limit={card.limit} />
      <label htmlFor={id}>
        {t('cards.monthlyLimit', { amount: limitFormatter.format(card.limit) })}
      </label>
    </div>
  )
}

export function SubscriptionCards({
  cards,
  onNavigateCard,
  onAddMoney,
}: {
  cards: CardDetail[]
  onNavigateCard?: (cardId: string) => void
  onAddMoney: () => void
}) {
  const { t } = useLanguage()
  const subscriptionCards = cards.filter((card) => card.subscriptionId)
  const vendorLabel = t('cards.vendor')
  const cardholderLabel = t('cards.cardholder')
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null)
  const selectedCard = subscriptionCards.find((card) => card.id === selectedCardId) ?? null

  return (
    <section className="subscription-cards" aria-labelledby="subscription-cards-heading">
      <h2 id="subscription-cards-heading" className="sr-only">
        {t('cards.subscriptionCards')}
      </h2>
      <SubscriptionOverview cards={subscriptionCards} onAddMoney={onAddMoney} />
      <Table
        fullWidth
        className="subscription-cards__table"
        aria-labelledby="subscription-cards-heading"
        data={{
          headers: [
            { header: t('cards.card') },
            { header: vendorLabel },
            { header: cardholderLabel },
            { header: t('cards.status') },
            { header: t('cards.limits') },
          ],
          rows: subscriptionCards.map((card) => ({
            id: card.id,
            cells: [
              {
                className: 'subscription-cards__cell--identity',
                children: (
                  <div className="subscription-cards__identity">
                    <SubscriptionCardArtwork size="medium" merchant={card.vendor} />
                    <div className="subscription-cards__name">
                      <span className="subscription-cards__strong">{card.title}</span>
                      {card.lastFour && (
                        <span className="subscription-cards__secondary">•••• {card.lastFour}</span>
                      )}
                    </div>
                  </div>
                ),
              },
              {
                children: (
                  <SubscriptionField
                    label={vendorLabel}
                    value={card.vendor || t('orderCard.summary.noLock')}
                  />
                ),
              },
              {
                children: <SubscriptionField label={cardholderLabel} value={card.holder || '—'} />,
              },
              {
                className: 'subscription-cards__cell--status',
                children: (
                  <span className="subscription-cards__strong">
                    {getCardStatus(card) === 'active'
                      ? t('common.readyToUse')
                      : getCardStatus(card)}
                  </span>
                ),
              },
              {
                className: 'subscription-cards__cell--limit',
                children: <SubscriptionLimit card={card} />,
              },
            ],
          })),
          onRowClick: (row) => {
            if ('id' in row) {
              const card = subscriptionCards.find((item) => item.id === row.id)
              if (card && onNavigateCard) onNavigateCard(card.id)
              else setSelectedCardId(card?.id ?? null)
            }
          },
        }}
      />
      <Modal
        open={selectedCard !== null}
        onClose={() => setSelectedCardId(null)}
        title={selectedCard?.title}
        body={
          selectedCard && (
            <div className="subscription-cards__details">
              <div className="subscription-cards__identity">
                <SubscriptionCardArtwork size="medium" merchant={selectedCard.vendor} />
                <div className="subscription-cards__name">
                  <span className="subscription-cards__strong">{selectedCard.vendor}</span>
                  <span className="subscription-cards__secondary">
                    {getCardStatus(selectedCard) === 'active'
                      ? t('common.readyToUse')
                      : getCardStatus(selectedCard)}
                  </span>
                </div>
              </div>
              <SubscriptionLimit card={selectedCard} detail />
            </div>
          )
        }
      />
    </section>
  )
}
