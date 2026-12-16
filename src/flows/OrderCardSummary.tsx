import type { ReactNode, Ref } from 'react'
import Image from '@/components/PrototypeImage'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { AvatarLayout, AvatarView, Button, CardWidget } from '@transferwise/components'
import { Edit, People } from '@transferwise/icons'
import { CardholderAvatar } from '../components/CardholderAvatar'
import { CardL, type OrderCardArtwork } from '../components/WiseCardArtwork'
import { useLanguage } from '../context/Language'
import {
  CARD_FORMAT_ICONS,
  CARD_USES,
  SpendingAccountAvatar,
  type CardUse,
  type SpendingAccount,
} from './OrderCardChoices'
import type { CardControls } from './OrderCardControls'

const assetPath = '/assets/order-card-summary'
const guideAssetPath = '/assets/order-card-summary-guide'
const summaryCardClassName =
  "px-6! pb-4! [--CardContainer-border-radius:24px]! [--CardWidget-inset:0px] [&_.wds-card-widget__header]:pt-1 [&_.wds-card-widget__title]:font-['Inter:Medium']! [&_.wds-card-widget__title]:text-sm! [&_.wds-card-widget__title]:leading-[19.6px]! [&_.wds-card-widget__title]:font-medium! [&_.wds-card-widget__title]:tracking-[-0.252px]!"
const summaryIconSizes = {
  16: '[inline-size:16px]! [block-size:16px]!',
  18: '[inline-size:18px]! [block-size:18px]!',
  20: '[inline-size:20px]! [block-size:20px]!',
  24: '[inline-size:24px]! [block-size:24px]!',
}
const hiddenIcon = { scale: 0.25, opacity: 0, filter: 'blur(4px)' }
const visibleIcon = { scale: 1, opacity: 1, filter: 'blur(0px)' }

function SummaryIconSwap({ iconKey, children }: { iconKey: string; children: ReactNode }) {
  const reduceMotion = useReducedMotion()

  return (
    <div aria-hidden="true" className="pointer-events-none relative grid place-items-center">
      {reduceMotion ? (
        children
      ) : (
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={iconKey}
            initial={hiddenIcon}
            animate={visibleIcon}
            exit={hiddenIcon}
            transition={{ duration: 0.24, ease: 'easeOut' }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  )
}

type WalletMotionProps = {
  walletCardRef: Ref<HTMLDivElement>
  cardLift: number
  onCardLiftComplete: () => void
}

function SummaryWallet({
  artwork,
  children,
  walletCardRef,
  cardLift,
  onCardLiftComplete,
}: WalletMotionProps & { artwork?: OrderCardArtwork; children: ReactNode }) {
  const reduceMotion = useReducedMotion()
  const revealTransition = {
    duration: reduceMotion ? 0 : 0.4,
    ease: [0.22, 1, 0.36, 1] as const,
  }

  return (
    <div className="order-card-wallet relative isolate">
      <AnimatePresence>
        {artwork && (
          <motion.div
            className={`order-card-wallet__reveal pointer-events-none relative ${
              cardLift ? '[clip-path:inset(-240px_0_-16px)]' : '[clip-path:inset(-12px_0_-16px)]'
            }`}
            initial={reduceMotion ? false : { height: 0 }}
            animate={{ height: 54 }}
            exit={{ height: 0 }}
            transition={revealTransition}
            aria-hidden="true"
          >
            <motion.div
              ref={walletCardRef}
              className="absolute inset-x-0 top-0 mx-auto aspect-[298/188] w-[calc(100%-32px)] max-w-[298px]"
              initial={reduceMotion ? false : { y: 64 }}
              variants={{ inPocket: { y: 0 }, lifted: { y: -cardLift } }}
              animate={cardLift ? 'lifted' : 'inPocket'}
              exit={{ y: 64 }}
              transition={cardLift ? { duration: 0.32, ease: [0.3, 0, 0.2, 1] } : revealTransition}
              onAnimationComplete={(variant) => {
                if (variant === 'lifted' && cardLift) onCardLiftComplete()
              }}
            >
              <div className="absolute inset-0 -rotate-[2.02deg]">
                <AnimatePresence initial={false}>
                  <motion.div
                    key={
                      artwork.format === 'subscription'
                        ? artwork.format
                        : `${artwork.format}:${artwork.src}:${artwork.tone ?? ''}`
                    }
                    className="absolute inset-0"
                    initial={{ opacity: reduceMotion ? 1 : 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.18 }}
                  >
                    <CardL artwork={artwork} />
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {children}
    </div>
  )
}

function SummaryIcon({ src, size }: { src: string; size: keyof typeof summaryIconSizes }) {
  return (
    <Image
      src={src}
      width={size}
      height={size}
      alt=""
      loading="eager"
      className={`shrink-0! rounded-none! object-contain! ${summaryIconSizes[size]}`}
    />
  )
}

function SummaryEmptyIcon({ src, size = 24 }: { src: string; size?: 20 | 24 }) {
  return (
    <span
      aria-hidden="true"
      className={`block shrink-0! bg-[var(--color-content-tertiary)] mask-alpha mask-contain mask-center mask-no-repeat ${summaryIconSizes[size]}`}
      style={{ maskImage: `url("${src}")` }}
    />
  )
}

type Cardholder = { id: string; name: string; imgSrc?: string }

type Props = WalletMotionProps & {
  isReview: boolean
  members: Cardholder[]
  cardLabel: string
  account?: Pick<SpendingAccount, 'id' | 'label'>
  type?: 'debit' | 'credit'
  use: CardUse | null
  format: 'digital' | 'physical' | null
  artwork?: OrderCardArtwork
  spendLimit?: string
  vendor?: string
  controls?: CardControls
  onEditAccount?: () => void
  onEditLimits?: () => void
  onEditControls?: () => void
}

function CardholderAvatars({ members }: Pick<Props, 'members'>) {
  const { t } = useLanguage()
  return (
    <div
      role="img"
      aria-label={
        members.length ? members.map(({ name }) => name).join(', ') : t('orderCard.step.cardholder')
      }
      className="min-w-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <SummaryIconSwap iconKey={members.length ? 'cardholders' : 'placeholder'}>
        <AvatarLayout
          size={40}
          className="flex! [--np-avatar-offset:6px]! [&_.np-avatar-layout-horizontal-mask]:mask-[url('/assets/order-card-summary-guide/127eb.svg')]! [&_.np-avatar-layout-horizontal-mask]:mask-size-[35.7627px_40px]! [&_.np-avatar-layout-horizontal-mask]:mask-no-repeat!"
          avatars={(members.length ? members : [undefined]).map((member) => ({
            className: 'bg-transparent!',
            asset: member ? (
              <CardholderAvatar
                size={40}
                imgSrc={member.imgSrc}
                profileName={member.name}
                className="order-card-avatar [&_img]:scale-80 [&_img]:object-contain!"
              />
            ) : (
              <People size={24} className="text-[var(--color-content-tertiary)]" />
            ),
          }))}
        />
      </SummaryIconSwap>
    </div>
  )
}

function SummaryAction({
  label,
  value,
  emptyValue,
  icon,
  onClick,
  valueClassName = '',
}: {
  label: string
  value?: string
  emptyValue: string
  icon: ReactNode
  onClick?: () => void
  valueClassName?: string
}) {
  return (
    <Button
      v2
      size="sm"
      priority="tertiary"
      aria-label={value ? `${label}: ${value}` : emptyValue}
      disabled={!onClick}
      onClick={onClick}
      className="h-auto! w-full! min-h-0! min-w-0! self-stretch rounded-[var(--radius-medium)]! border-0! bg-transparent! px-0! py-2! text-[var(--color-content-primary)]! shadow-none! enabled:hover:bg-[var(--color-background-neutral)]! disabled:mix-blend-normal! disabled:opacity-100! [&_.wds-Button-content]:w-full [&_.wds-Button-label]:w-full [&_.wds-Button-labelText]:flex [&_.wds-Button-labelText]:min-w-0 [&_.wds-Button-labelText]:flex-col [&_.wds-Button-labelText]:items-center [&_.wds-Button-labelText]:gap-3 [&_.wds-Button-labelText]:whitespace-normal [&_.wds-Button-labelText]:no-underline!"
    >
      {icon}
      <span
        className={`w-full font-['Inter:Semi_Bold'] text-xs leading-[1.25] font-semibold not-italic tracking-[-0.072px] [overflow-wrap:anywhere] [text-box-edge:cap_alphabetic] [text-box-trim:trim-both] ${value ? 'text-[var(--color-content-primary)]' : 'text-[var(--color-content-tertiary)]'} ${valueClassName}`}
      >
        {value || emptyValue}
      </span>
    </Button>
  )
}

function EnabledControl({ children }: { children: ReactNode }) {
  return (
    <li className="flex min-h-[21.7px] items-center gap-1">
      <Image src={`${assetPath}/e7cad.svg`} width={16} height={16} alt="" className="shrink-0" />
      <span className="whitespace-pre-wrap">{children}</span>
    </li>
  )
}

export function OrderCardSummary({
  isReview,
  members,
  cardLabel,
  account,
  type,
  use: cardUse,
  format,
  artwork,
  walletCardRef,
  cardLift,
  onCardLiftComplete,
  spendLimit,
  vendor,
  controls,
  onEditAccount,
  onEditLimits,
  onEditControls,
}: Props) {
  const { t } = useLanguage()
  const Heading = isReview ? 'h1' : 'h2'
  const sectionHeading = isReview ? 'h2' : 'h3'
  const notSet = t('orderCard.summary.notSet')
  const selectedUse = CARD_USES.find(({ id }) => id === cardUse)
  const UseIcon = selectedUse?.icon
  const controlLabels = {
    mobileWallet: t('orderCard.summary.mobileWallet'),
    magneticStripe: t('orderCard.controls.magneticStripe'),
    contactless: t('orderCard.controls.contactless'),
    atmWithdrawals: t('orderCard.controls.atmWithdrawals'),
    overseasPayments: t('orderCard.summary.overseasPayments'),
    onlinePayments: t('requests.onlinePayments'),
    clickToPay: t('orderCard.controls.clickToPay'),
    non3dPayments: t('orderCard.summary.non3dPayments'),
  }
  const enabledControls = (keys: (keyof CardControls)[]) =>
    controls
      ? keys
          .filter((key) => controls[key])
          .map((key) => <EnabledControl key={key}>{controlLabels[key]}</EnabledControl>)
      : []
  const controlItems = enabledControls([
    'mobileWallet',
    'atmWithdrawals',
    'overseasPayments',
    'magneticStripe',
    'contactless',
    'onlinePayments',
    'clickToPay',
    'non3dPayments',
  ])

  return (
    <article
      aria-live={isReview ? undefined : 'polite'}
      aria-label={
        members.length
          ? `${t('orderCard.summary')} · ${members.map(({ name }) => name).join(', ')}`
          : t('orderCard.summary')
      }
      className="relative isolate flex w-full min-w-0 flex-col items-center gap-6 text-[var(--color-content-primary)]"
    >
      <div className="flex w-full flex-col items-center gap-1 rounded-[var(--radius-large)]">
        <div className="flex w-full flex-col items-center gap-4">
          <Heading className="m-0! w-full font-['Wise_Sans:Heavy']! text-[40px]! leading-[34px]! font-normal! not-italic tracking-normal! text-[var(--color-content-primary)]! text-center uppercase [overflow-wrap:anywhere]">
            {cardLabel}
          </Heading>
          {type === 'credit' && (
            <span className="text-sm font-medium text-[var(--color-content-secondary)]">
              {t('orderCard.cardType.credit')}
            </span>
          )}
          <div className="flex w-full min-w-0 items-center justify-center gap-2">
            <CardholderAvatars members={members} />
            <AvatarLayout
              size={40}
              role="img"
              aria-label={`${t('orderCard.summary.use')}: ${selectedUse ? t(selectedUse.labelKey) : notSet}; ${t('orderCard.cardFormatTitle')}: ${format ? t(`orderCard.summary.${format}`) : notSet}`}
              className="flex! shrink-0 [--np-avatar-offset:6px]! [&_.np-avatar-layout-horizontal-mask]:mask-[url('/assets/order-card-summary-guide/127eb.svg')]! [&_.np-avatar-layout-horizontal-mask]:mask-size-[35.7627px_40px]! [&_.np-avatar-layout-horizontal-mask]:mask-no-repeat!"
              avatars={[
                {
                  className: 'bg-transparent!',
                  asset: (
                    <SummaryIconSwap iconKey={cardUse ?? 'placeholder'}>
                      {cardUse === 'subscriptions' ? (
                        <SummaryIcon src={`${guideAssetPath}/09aa0.svg`} size={20} />
                      ) : UseIcon ? (
                        <UseIcon size={24} />
                      ) : (
                        <SummaryEmptyIcon src="/assets/69851.svg" size={20} />
                      )}
                    </SummaryIconSwap>
                  ),
                },
                {
                  className: 'bg-transparent!',
                  asset: (
                    <SummaryIconSwap iconKey={format ?? 'placeholder'}>
                      {format ? (
                        <SummaryIcon src={CARD_FORMAT_ICONS[format]} size={20} />
                      ) : (
                        <SummaryEmptyIcon src="/assets/60392.svg" size={20} />
                      )}
                    </SummaryIconSwap>
                  ),
                },
              ]}
            />
          </div>
        </div>
      </div>
      <div className="flex w-full flex-col gap-3">
        <SummaryWallet
          artwork={artwork}
          walletCardRef={walletCardRef}
          cardLift={cardLift}
          onCardLiftComplete={onCardLiftComplete}
        >
          <CardWidget
            spotlight="active"
            className={`order-card-wallet__front ${artwork ? 'pt-1!' : 'pt-4!'} ${summaryCardClassName}`}
            header={{
              title: t('orderCard.summary.spend'),
              as: sectionHeading,
              actionSecondary: onEditLimits
                ? {
                    icon: <Edit size={16} />,
                    'aria-label': `${t('common.edit')}: ${t('orderCard.summary.spend')}`,
                    onClick: onEditLimits,
                  }
                : undefined,
            }}
          >
            <div className="grid grid-cols-3 items-start gap-1">
              <SummaryAction
                label={t('orderCard.accountType.account')}
                value={account?.label}
                emptyValue={t('orderCard.summary.noAccount')}
                onClick={onEditAccount}
                icon={
                  <SummaryIconSwap iconKey={account?.id ?? 'placeholder'}>
                    {account ? (
                      <SpendingAccountAvatar accountId={account.id} size={32} />
                    ) : (
                      <AvatarView size={32} className="bg-transparent!">
                        <SummaryEmptyIcon src="/assets/a98e3.svg" />
                      </AvatarView>
                    )}
                  </SummaryIconSwap>
                }
              />
              <SummaryAction
                label={t('orderCard.summary.lock')}
                value={vendor}
                emptyValue={t('orderCard.summary.noLock')}
                onClick={cardUse === 'subscriptions' ? onEditLimits : undefined}
                icon={
                  <AvatarView size={32} aria-hidden="true" className="bg-transparent!">
                    <SummaryIcon src="/assets/card-details/32504.svg" size={18} />
                  </AvatarView>
                }
              />
              <SummaryAction
                label={t('orderCard.summary.limit')}
                value={spendLimit}
                emptyValue={t('orderCard.summary.noLimit')}
                valueClassName="leading-[1.55]!"
                onClick={onEditLimits}
                icon={
                  <AvatarView size={32} aria-hidden="true" className="bg-transparent!">
                    <SummaryIcon src={`${guideAssetPath}/3e26e.svg`} size={18} />
                  </AvatarView>
                }
              />
            </div>
          </CardWidget>
        </SummaryWallet>
        <CardWidget
          spotlight="active"
          className={`pt-4! ${summaryCardClassName}`}
          header={{
            title: t('orderCard.summary.controls'),
            as: sectionHeading,
            actionSecondary: onEditControls
              ? {
                  icon: <Edit size={16} />,
                  'aria-label': `${t('common.edit')}: ${t('orderCard.summary.controls')}`,
                  onClick: onEditControls,
                }
              : undefined,
          }}
        >
          <div className="pb-3 font-['Inter:Semi_Bold'] text-sm leading-[21.7px] font-semibold not-italic tracking-[-0.084px]">
            {controls && controlItems.length ? (
              <ul className="m-0! flex list-none flex-col p-0!">{controlItems}</ul>
            ) : (
              <p className="m-0! font-['Inter:Regular'] font-normal text-[var(--color-content-tertiary)]">
                {controls ? t('orderCard.controls.noneEnabled') : notSet}
              </p>
            )}
          </div>
        </CardWidget>
      </div>
    </article>
  )
}
