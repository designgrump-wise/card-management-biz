import type { ReactNode } from 'react'
import Image from '@/components/PrototypeImage'
import { Button, CardWidget, Field, Input, ListItem } from '@transferwise/components'
import { Atm, Card, Contactless } from '@transferwise/icons'
import { useLanguage } from '../context/Language'

const assetPath = '/assets/order-card-controls'

export type CardControls = {
  mobileWallet: boolean
  atmWithdrawals: boolean
  overseasPayments: boolean
  onlinePayments: boolean
  clickToPay: boolean
  non3dPayments: boolean
  magneticStripe: boolean
  contactless: boolean
}

function ControlRow({
  title,
  description,
  icon,
  checked,
  onChange,
}: {
  title: string
  description?: string
  icon: ReactNode
  checked: boolean
  onChange: () => void
}) {
  return (
    <ListItem
      title={
        <span className="font-['Inter:Semi_Bold'] text-base font-semibold not-italic leading-6 tracking-[-0.176px]">
          {title}
        </span>
      }
      subtitle={
        description && (
          <span className="font-['Inter:Regular'] text-sm font-normal not-italic leading-[21.7px] tracking-[-0.084px] text-[var(--color-content-secondary)]">
            {description}
          </span>
        )
      }
      media={
        <ListItem.AvatarView size={32} aria-hidden="true">
          <span className="grid size-[18px] shrink-0 place-items-center">
            {typeof icon === 'string' ? (
              <Image
                src={`${assetPath}/${icon}`}
                width={18}
                height={18}
                alt=""
                className="rounded-none!"
              />
            ) : (
              icon
            )}
          </span>
        </ListItem.AvatarView>
      }
      control={<ListItem.Switch checked={checked} onClick={onChange} />}
    />
  )
}

function ControlCard({ title, id, children }: { title: string; id: string; children: ReactNode }) {
  return (
    <CardWidget
      as="section"
      spotlight="active"
      aria-labelledby={id}
      className="rounded-3xl! px-[23px]! py-[15px]! [--CardWidget-inset:0px] [&_.wds-card-widget__header]:pt-1"
      header={{
        as: 'h2',
        title: (
          <span
            id={id}
            className="font-['Inter:Medium'] text-sm font-medium not-italic leading-[19.6px] tracking-[-0.252px]"
          >
            {title}
          </span>
        ),
      }}
    >
      {children}
    </CardWidget>
  )
}

export function OrderCardControls({
  controls,
  onToggle,
  isSubscription,
  hasPhysicalControls,
  cardLabel,
  onCardLabelChange,
  onResetCardLabel,
}: {
  controls: CardControls
  onToggle: (key: keyof CardControls) => void
  isSubscription: boolean
  hasPhysicalControls: boolean
  cardLabel: string
  onCardLabelChange: (label: string) => void
  onResetCardLabel?: () => void
}) {
  const { t } = useLanguage()

  return (
    <div className="flex min-w-0 flex-col gap-8 font-['Inter:Regular'] text-base font-normal not-italic leading-6 tracking-[-0.176px]">
      {isSubscription && (
        <ControlCard title={t('orderCard.controls.label')} id="order-card-basics-title">
          <div className="flex flex-col items-start gap-4 pb-2">
            <p className="m-0! text-sm text-[var(--color-content-secondary)]">
              {t('orderCard.controls.labelDescription')}
            </p>
            <Field
              id="order-card-label"
              className="m-0! w-full"
              label={<span className="sr-only">{t('orderCard.controls.label')}</span>}
            >
              <Input
                className="font-['Inter:Regular']! text-base! font-normal! leading-6! tracking-[-0.176px]!"
                value={cardLabel}
                onChange={(event) => onCardLabelChange(event.target.value)}
                maxLength={80}
              />
            </Field>
            {onResetCardLabel && (
              <Button v2 size="sm" priority="tertiary" onClick={onResetCardLabel}>
                {t('orderCard.label.reset')}
              </Button>
            )}
          </div>
        </ControlCard>
      )}
      <ControlCard title={t('orderCard.controls.groupTitle')} id="order-card-controls-title">
        <ul className="m-0! list-none p-0!">
          {!isSubscription && (
            <ControlRow
              title={t('orderCard.controls.atmWithdrawals')}
              icon={<Atm size={16} />}
              checked={controls.atmWithdrawals}
              onChange={() => onToggle('atmWithdrawals')}
            />
          )}
          <ControlRow
            title={t('orderCard.summary.overseasPayments')}
            description={t('orderCard.controls.overseasDescription')}
            icon="16547.svg"
            checked={controls.overseasPayments}
            onChange={() => onToggle('overseasPayments')}
          />
          {!isSubscription && (
            <ControlRow
              title={t('orderCard.summary.mobileWallet')}
              icon="30889.svg"
              checked={controls.mobileWallet}
              onChange={() => onToggle('mobileWallet')}
            />
          )}
        </ul>
      </ControlCard>

      <ControlCard title={t('orderCard.controls.advanced')} id="order-card-advanced-title">
        <ul className="m-0! list-none p-0!">
          {hasPhysicalControls && (
            <>
              <ControlRow
                title={t('orderCard.controls.magneticStripe')}
                description={t('orderCard.controls.magneticStripeDescription')}
                icon={<Card size={16} />}
                checked={controls.magneticStripe}
                onChange={() => onToggle('magneticStripe')}
              />
              <ControlRow
                title={t('orderCard.controls.contactless')}
                icon={<Contactless size={16} />}
                checked={controls.contactless}
                onChange={() => onToggle('contactless')}
              />
            </>
          )}
          <ControlRow
            title={t('requests.onlinePayments')}
            icon="4b472.svg"
            checked={controls.onlinePayments}
            onChange={() => onToggle('onlinePayments')}
          />
          <ControlRow
            title={t('orderCard.controls.clickToPay')}
            description={t('orderCard.controls.clickToPayDescription')}
            icon="a0378.svg"
            checked={controls.clickToPay}
            onChange={() => onToggle('clickToPay')}
          />
          <ControlRow
            title={t('orderCard.controls.non3dPayments')}
            description={t('orderCard.controls.non3dDescription')}
            icon="13d30.svg"
            checked={controls.non3dPayments}
            onChange={() => onToggle('non3dPayments')}
          />
        </ul>
      </ControlCard>
      <p className="sr-only">This prototype previews card setup only. No cards will be ordered.</p>
    </div>
  )
}
