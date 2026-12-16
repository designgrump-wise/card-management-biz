import { useId, useLayoutEffect, useRef, useState } from 'react'
import Image from '@/components/PrototypeImage'
import { AvatarView, Body, Field, ListItem, Tag, Typeahead } from '@transferwise/components'
import {
  Boxes,
  CalendarReload,
  ChevronDown,
  Edit,
  FastFlag,
  General,
  Globe,
  Money,
  More,
  People,
  Plane,
  Savings,
  Settings,
  ShoppingBag,
} from '@transferwise/icons'
import { GROUP_IDS } from '@shared/data/account-registry'
import { creditAccount } from '@shared/data/credit-account'
import { useLanguage } from '../context/Language'
import {
  suggestedFormats,
  type CardDesign,
  type CardSetup,
  type SetupChoice,
} from '../lib/order-card-setup'
import { OrderCardSection } from './OrderCardSection'

const assetPath = '/assets/order-card-choices'
const formats = ['digital', 'physical'] as const

export const CARD_FORMAT_ICONS = {
  physical: '/assets/46124.svg',
  digital: '/assets/order-card-summary-guide/081f2.svg',
} as const

export const CARD_USES = [
  {
    id: 'everyday',
    labelKey: 'orderCard.use.everyday',
    icon: ShoppingBag,
    colors: '[--oc-use-dark:var(--color-dark-gold)] [--oc-use-accent:var(--color-bright-yellow)]',
  },
  {
    id: 'online',
    labelKey: 'orderCard.use.online',
    icon: Globe,
    colors: '[--oc-use-dark:var(--color-dark-charcoal)] [--oc-use-accent:var(--color-bright-blue)]',
  },
  {
    id: 'travel',
    labelKey: 'orderCard.use.travel',
    icon: Plane,
    colors: '[--oc-use-dark:var(--color-dark-maroon)] [--oc-use-accent:var(--color-bright-pink)]',
  },
  {
    id: 'subscriptions',
    labelKey: 'orderCard.use.subscriptions',
    icon: CalendarReload,
    colors: '[--oc-use-dark:var(--color-dark-purple)] [--oc-use-accent:var(--color-bright-orange)]',
  },
  {
    id: 'other',
    labelKey: 'orderCard.use.other',
    icon: More,
    colors: '[--oc-use-dark:var(--color-background-neutral)] [--oc-use-accent:var(--color-interactive-primary)]',
  },
] as const

export type { CardUse, CardDesign } from '../lib/order-card-setup'
export type SpendingAccount = {
  id: string
  label: string
  typeLabel: string
}

const choiceGrid = 'order-card-setup__choices grid grid-cols-1 gap-4'

const accountBadges: Partial<Record<string, readonly [typeof General, string, string]>> = {
  [GROUP_IDS.currentAccount]: [FastFlag, 'forest-green', 'bright-green'],
  [creditAccount.id]: [FastFlag, 'forest-green', 'bright-green'],
  [GROUP_IDS.group]: [Edit, 'dark-gold', 'bright-yellow'],
  [GROUP_IDS.supplies]: [Settings, 'dark-charcoal', 'bright-blue'],
  [GROUP_IDS.finance]: [Money, 'dark-gold', 'bright-yellow'],
  [GROUP_IDS.hr]: [People, 'dark-maroon', 'bright-pink'],
  [GROUP_IDS.product]: [Boxes, 'forest-green', 'bright-green'],
  [GROUP_IDS.savings]: [Savings, 'dark-gold', 'bright-yellow'],
} as const

export function SpendingAccountAvatar({
  accountId,
  size = 32,
}: {
  accountId: string
  size?: 24 | 32 | 48
}) {
  const [Icon, background, ink] = accountBadges[accountId] ?? [General, 'dark-charcoal', 'white']
  if (size === 24) {
    return (
      <AvatarView size={size} aria-hidden="true">
        <Icon />
      </AvatarView>
    )
  }
  return (
    <AvatarView
      size={size}
      aria-hidden="true"
      className="[&_.np-avatar-view-content]:bg-[var(--oc-avatar-bg)]! [&_.np-avatar-view-content]:text-[var(--oc-avatar-ink)]!"
      style={
        {
          '--oc-avatar-bg': `var(--color-${background})`,
          '--oc-avatar-ink': `var(--color-${ink})`,
        } as React.CSSProperties
      }
    >
      <Icon />
    </AvatarView>
  )
}

function SpendingAccountPicker({
  accounts,
  value,
  onChange,
}: {
  accounts: SpendingAccount[]
  value: string | null
  onChange: (id: string | null) => void
}) {
  const { t } = useLanguage()
  const id = useId()
  const [query, setQuery] = useState('')
  const picker = useRef<HTMLDivElement>(null)
  const options = accounts.map(({ id, label, typeLabel }) => ({
    value: id,
    label,
    secondary: typeLabel,
  }))
  const search = query.trim().toLocaleLowerCase()
  const matches = options.filter(({ label, secondary }) =>
    `${label} ${secondary}`.toLocaleLowerCase().includes(search),
  )

  if (!accounts.length) {
    return <Body role="status" className="m-0!">{t('orderCard.noSpendingAccounts')}</Body>
  }

  return (
    <Field id={id} label={t('orderCard.spendingAccountLabel')} className="m-0!">
      <div
        ref={picker}
        className="order-card-account-picker"
        onFocusCapture={({ target }) => {
          if (value && target instanceof HTMLInputElement) target.select()
        }}
      >
        <Typeahead
          id={id}
          name="spending-account"
          addon={value ? <SpendingAccountAvatar accountId={value} size={24} /> : undefined}
          initialValue={options.filter((option) => option.value === value)}
          options={matches}
          placeholder={t('orderCard.selectAccount')}
          minQueryLength={0}
          clearable={false}
          onInputChange={setQuery}
          onChange={([option]) => {
            onChange(option?.value ?? null)
            if (option) setQuery('')
          }}
          onFocus={() => {
            requestAnimationFrame(() => {
              picker.current?.querySelector('[role="listbox"]')?.scrollIntoView({ block: 'nearest' })
            })
          }}
          footer={!matches.length && (
            <li className="p-4" role="status">{t('common.noResultsFound')}</li>
          )}
        />
        <span aria-hidden="true" className="order-card-account-picker__chevron">
          <ChevronDown size={16} />
        </span>
      </div>
    </Field>
  )
}

function CardArtwork({ variant }: { variant: CardDesign }) {
  return (
    <span
      aria-hidden="true"
      className={`relative isolate block h-[42px] w-16 shrink-0 overflow-hidden rounded-[5px] shadow-[inset_0_-0.6px_0.6px_#ffffff4d,inset_0_0_0.4px_#fff6] ${variant === 'standard' ? 'bg-[var(--color-forest-green)]' : 'bg-[#5aaf3a]'}`}
    >
      {variant === 'signature' && (
        <>
          <Image
            src={`${assetPath}/9de9e.svg`}
            width={121.6}
            height={98.9708}
            alt=""
            className="absolute top-[-0.41px] left-[37.33px] max-w-none! -translate-1/2 rotate-[-38.16deg]"
          />
          <Image
            src={`${assetPath}/4c1bb.svg`}
            width={134.4}
            height={111.771}
            alt=""
            className="absolute top-[22px] left-[69.33px] max-w-none! -translate-1/2 rotate-[-38.16deg]"
          />
        </>
      )}
      <Image
        src={`${assetPath}/${variant === 'standard' ? 'f086a.svg' : '1cb97.svg'}`}
        width={16}
        height={16}
        alt=""
        className="absolute top-[12.7%] left-[66.67%]"
      />
      <span className="absolute top-[20.67px] left-[54px] z-1 h-[52px] w-9 -translate-1/2 -rotate-1 bg-white/20 mix-blend-overlay blur-[5.5px]" />
      <span className="absolute top-[20.67px] left-[0.25px] z-1 h-[52px] w-9 -translate-1/2 -rotate-1 bg-black/14 mix-blend-overlay blur-[9px]" />
    </span>
  )
}

export function CardSetupChoices({
  cardholderCount,
  setup,
  onChoose,
  accounts,
  creditAvailable,
  showDesigns,
}: {
  cardholderCount: number
  setup: CardSetup
  onChoose: (choice: SetupChoice) => void
  accounts: SpendingAccount[]
  creditAvailable: boolean
  showDesigns: boolean
}) {
  const { t } = useLanguage()
  const id = useId()
  const { use, type, format, debitAccountId, designs } = setup
  const root = useRef<HTMLDivElement>(null)
  const previous = useRef({ use, showDesigns })

  useLayoutEffect(() => {
    const before = previous.current
    previous.current = { use, showDesigns }
    if (!before.use && use) {
      root.current?.querySelector('[data-setup-section="type"]')?.scrollIntoView({ block: 'nearest' })
    } else if (before.use === use && !before.showDesigns && showDesigns) {
      root.current?.querySelector('[data-setup-section="details"]')?.scrollIntoView({ block: 'nearest' })
    }
  }, [use, showDesigns])

  return (
    <div ref={root} className="order-card-setup flex flex-col gap-4">
      <OrderCardSection
        titleId={`${id}-use`}
        title={t('orderCard.cardUseTitleChoice', { count: cardholderCount })}
      >
        <div
          role="radiogroup"
          aria-labelledby={`${id}-use`}
          className="grid grid-cols-1 gap-2 sm:grid-cols-2"
        >
          {CARD_USES.map(({ id: option, icon: Icon, colors, labelKey }) => (
            <ListItem
              key={option}
              as="div"
              spotlight={option === 'other' && use !== option ? 'inactive' : undefined}
              className={colors}
              title={t(labelKey)}
              media={
                <ListItem.AvatarView
                  size={32}
                  aria-hidden="true"
                  className="[&_.np-avatar-view-content]:bg-[var(--oc-use-dark)]! [&_.np-avatar-view-content]:text-[var(--oc-use-accent)]!"
                >
                  <Icon />
                </ListItem.AvatarView>
              }
              control={
                <ListItem.Radio
                  name="card-use"
                  value={option}
                  checked={use === option}
                  onChange={() => onChoose({ section: 'use', value: option })}
                />
              }
            />
          ))}
        </div>
      </OrderCardSection>

      {use && (
        <div className="order-card-setup__recommendation flex flex-col gap-4">
          <div data-setup-section="type">
            <OrderCardSection titleId={`${id}-type`} title={t('orderCard.summaryAccount')}>
              <div role="radiogroup" aria-labelledby={`${id}-type`} className={choiceGrid}>
                {(['debit', 'credit'] as const).map((option) => (
                  <ListItem
                    key={option}
                    as="div"
                    title={t(`orderCard.cardType.${option}`)}
                    subtitle={t(`orderCard.cardType.${option}Description`)}
                    disabled={option === 'credit' && !creditAvailable}
                    control={
                      <ListItem.Radio
                        name="card-type"
                        value={option}
                        checked={type === option}
                        onChange={() => onChoose({ section: 'type', value: option })}
                      />
                    }
                  />
                ))}
              </div>
              {type === 'debit' && (
                <div className="mt-4">
                  <SpendingAccountPicker
                    key={use}
                    accounts={accounts}
                    value={debitAccountId}
                    onChange={(value) => onChoose({ section: 'account', value })}
                  />
                </div>
              )}
            </OrderCardSection>
          </div>

          <div data-setup-section="format">
            <OrderCardSection titleId={`${id}-format`} title={t('orderCard.cardFormatTitle')}>
              <div role="radiogroup" aria-labelledby={`${id}-format`} className={choiceGrid}>
                {formats.map((option) => (
                  <ListItem
                    key={option}
                    as="div"
                    disabled={use === 'subscriptions' && option === 'physical'}
                    title={
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        {t(`orderCard.format.${option}`)}
                        {suggestedFormats[use] === option && (
                          <Tag
                            label={t('orderCard.format.recommended')}
                            sentiment="proposition"
                            size="small"
                          />
                        )}
                      </span>
                    }
                    subtitle={t(`orderCard.format.${option}Description`)}
                    control={
                      <ListItem.Radio
                        name="card-format"
                        value={option}
                        checked={format === option}
                        onChange={() => onChoose({ section: 'format', value: option })}
                      />
                    }
                  />
                ))}
              </div>
            </OrderCardSection>
          </div>

          {showDesigns && (
            <div data-setup-section="details">
              <OrderCardSection titleId={`${id}-design`} title={t('orderCard.cardDesignQuestion')}>
                <div
                  role="group"
                  aria-labelledby={`${id}-design`}
                  className="grid grid-cols-1 gap-4 md:grid-cols-2"
                >
                  {(['standard', 'signature'] as const).map((design) => {
                    const checked = designs.includes(design)
                    return (
                      <ListItem
                        key={design}
                        as="div"
                        title={
                          <span className="flex flex-wrap items-center gap-3">
                            <CardArtwork variant={design} />
                            <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                              {t(`orderCard.design.${design}`)}
                              <Tag
                                label={t(
                                  design === 'standard'
                                    ? 'orderCard.free'
                                    : 'orderCard.design.signaturePrice',
                                )}
                                size="small"
                              />
                            </span>
                          </span>
                        }
                        control={
                          <ListItem.Checkbox
                            name="card-design"
                            value={design}
                            checked={checked}
                            onChange={() => onChoose({ section: 'design', value: design })}
                          />
                        }
                      />
                    )
                  })}
                </div>
              </OrderCardSection>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
