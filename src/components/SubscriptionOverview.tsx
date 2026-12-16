import Image from '@/components/PrototypeImage'
import { ActionPrompt, CardWidget } from '@transferwise/components'
import { useState } from 'react'
import { getCardStatus, type CardDetail } from '@shared/data/card-details'
import { useLanguage } from '../context/Language'
import { TransactionAvatarContent } from './TransactionAvatarContent'
import './SubscriptionOverview.css'

const assetPathPrefix = '/assets'

function PaymentWarningArtwork() {
  return (
    <span className="relative block size-12" aria-hidden="true">
      <span className="flex size-12 items-center justify-center rounded-full border border-[rgba(74,59,28,0.3)] mask-[url('/assets/8dabe.svg')] mask-alpha mask-no-repeat">
        <Image src={`${assetPathPrefix}/3aa16.svg`} width={24} height={24} loading="eager" alt="" />
      </span>
      <span className="absolute bottom-0 right-0 flex size-4 items-center justify-center rounded-full bg-[#ffd11a] p-0.5">
        <Image src={`${assetPathPrefix}/0d104.svg`} width={12} height={12} loading="eager" alt="" />
      </span>
    </span>
  )
}

export function SubscriptionOverview({
  cards,
  onAddMoney,
}: {
  cards: CardDetail[]
  onAddMoney: () => void
}) {
  const { t } = useLanguage()
  const [warningDismissed, setWarningDismissed] = useState(false)
  const monthlySpend = cards.reduce((total, card) => total + card.spent, 0)
  const activeCardCount = cards.filter((card) => getCardStatus(card) === 'active').length
  const vendorCount = new Set(cards.map((card) => card.vendor).filter(Boolean)).size
  const upcomingCards = cards.filter(
    (card) => card.paymentDueThisWeek && getCardStatus(card) === 'active',
  )

  return (
    <div className="flex min-w-0 flex-col gap-8">
      {!warningDismissed && (
        <ActionPrompt
          className="subscription-payment-warning"
          sentiment="warning"
          title={
            <span className="font-['Inter:Semi_Bold'] text-[16px] font-semibold not-italic leading-6 tracking-[-0.176px]">
              {t('cards.paymentWarningTitle')}
            </span>
          }
          description={
            <span className="font-['Inter:Regular'] text-[14px] font-normal not-italic leading-[21.7px] tracking-[-0.084px]">
              {t('cards.paymentWarningDescription')}
            </span>
          }
          media={{
            avatar: { asset: <PaymentWarningArtwork />, badge: {} },
            'aria-hidden': true,
          }}
          action={{
            label: (
              <span className="font-['Inter:Semi_Bold'] text-[16px] font-semibold not-italic leading-6 tracking-[-0.176px]">
                {t('common.addMoney')}
              </span>
            ),
            onClick: onAddMoney,
          }}
          onDismiss={() => setWarningDismissed(true)}
        />
      )}

      <div className="grid min-w-0 grid-cols-1 gap-4 min-[1100px]:grid-cols-3 min-[1100px]:gap-8">
        <CardWidget
          className="subscription-summary-card"
          header={{ title: t('cards.monthlyDedicatedSpend') }}
        >
          <p className="m-0 font-['Wise_Sans:Heavy'] text-[52px] not-italic leading-[42.2px] uppercase">
            {new Intl.NumberFormat('en-GB', {
              style: 'currency',
              currency: 'GBP',
              maximumFractionDigits: 0,
            }).format(monthlySpend)}
          </p>
          <div className="flex min-h-6 items-center gap-2">
            <span
              className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#fbeaea]"
              aria-hidden="true"
            >
              <Image
                src={`${assetPathPrefix}/a865a.svg`}
                width={18}
                height={18}
                loading="eager"
                alt=""
              />
            </span>
            <p className="m-0 font-['Inter:Semi_Bold'] text-[14px] font-semibold not-italic leading-[21.7px] tracking-[-0.084px] text-[#cb272f]">
              {t('cards.spendComparison')}
            </p>
          </div>
        </CardWidget>

        <CardWidget
          className="subscription-summary-card"
          header={{ title: t('cards.activeDedicatedSpend') }}
        >
          <p className="m-0 font-['Wise_Sans:Heavy'] text-[52px] not-italic leading-[42.2px] uppercase">
            {activeCardCount}
          </p>
          <div className="flex min-h-6 items-center gap-2">
            <span
              className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[rgba(62,59,7,0.07)]"
              aria-hidden="true"
            >
              <Image
                src={`${assetPathPrefix}/3d1b7.svg`}
                width={18}
                height={18}
                loading="eager"
                alt=""
              />
            </span>
            <p className="m-0 font-['Inter:Semi_Bold'] text-[14px] font-semibold not-italic leading-[21.7px] tracking-[-0.084px] text-(--color-content-tertiary)">
              {t('cards.vendorCount', { count: vendorCount })}
            </p>
          </div>
        </CardWidget>

        <CardWidget
          className="subscription-summary-card"
          header={{ title: t('cards.upcomingThisWeek') }}
        >
          <p className="m-0 font-['Wise_Sans:Heavy'] text-[52px] not-italic leading-[42.2px] uppercase">
            {upcomingCards.length}
          </p>
          <div className="flex min-h-6 items-center">
            {upcomingCards.map((card) => (
              <span
                key={card.id}
                className="relative -mr-2 size-6 shrink-0 overflow-hidden rounded-full border border-[#f1f1ed] bg-[rgba(62,59,7,0.07)] last:mr-0"
                role="img"
                aria-label={card.vendor ?? card.title}
                title={card.vendor ?? card.title}
              >
                <TransactionAvatarContent merchant={card.vendor} size={24} />
              </span>
            ))}
          </div>
        </CardWidget>
      </div>
    </div>
  )
}
