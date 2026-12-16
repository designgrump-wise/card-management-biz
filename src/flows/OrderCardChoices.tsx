import { useId, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import Image from '@/components/PrototypeImage'
import {
  AvatarView,
  Body,
  Button,
  Field,
  ListItem,
  Modal,
  Tag,
  Typeahead,
} from '@transferwise/components'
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
import { creditAccount, creditAvailable } from '@shared/data/credit-account'
import { useLanguage } from '../context/Language'
import {
  suggestedFormats,
  type CardSetup,
  type SetupChoice,
  type setupProgress,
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

export type { CardUse } from '../lib/order-card-setup'
export type CardDesign = 'standard' | 'signature'
export type SpendingAccount = {
  id: string
  label: string
  typeLabel: string
}

const sectionChoice =
  'min-w-0 rounded-[var(--radius-medium)]! border-0! bg-[#fafafa]! p-0! shadow-none! before:inset-x-0! before:rounded-[inherit]! [&_.wds-list-item-gridWrapper]:block! [&_.wds-list-item-view]:flex! [&_.wds-list-item-view]:h-full [&_.wds-list-item-view]:items-center! [&_.wds-list-item-view]:gap-[var(--size-12)]! [&_.wds-list-item-view]:px-[var(--size-16)]! [&_.wds-list-item-view]:py-[var(--oc-choice-padding-y,var(--size-12))]! [&_.wds-list-item-media]:flex! [&_.wds-list-item-media]:shrink-0 [&_.wds-list-item-body]:block! [&_.wds-list-item-body]:min-w-0 [&_.wds-list-item-body]:flex-1'
const choiceGrid = 'grid grid-cols-1 gap-4 md:grid-cols-[35fr_39fr]'
const useGrid = 'grid max-w-[592px] grid-cols-1 gap-2 sm:grid-cols-2'
const featuredChoice = `${sectionChoice} has-checked:bg-[var(--color-background-neutral)]! [&_.wds-list-item-title]:font-semibold! [&_.wds-list-item-gridWrapper]:h-full`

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
  size?: 32 | 48
}) {
  const [Icon, background, ink] = accountBadges[accountId] ?? [General, 'dark-charcoal', 'white']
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

function CardTypeComparison({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, language } = useLanguage()
  const rows = [
    ['funding', 'Funding'],
    ['fees', 'Fees'],
    ['bestFor', 'BestFor'],
  ] as const
  const availableCredit = new Intl.NumberFormat(language, {
    style: 'currency',
    currency: creditAccount.currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(creditAvailable)
  const creditLimit = new Intl.NumberFormat(language, {
    style: 'currency',
    currency: creditAccount.currency,
    maximumFractionDigits: 0,
  }).format(creditAccount.limit)
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      scroll="content"
      title={t('orderCard.compareCardTypes')}
      body={
        <div className="overflow-x-auto rounded-[var(--radius-medium)] bg-[var(--color-background-neutral)]">
            <table className="m-0! w-full min-w-[760px] table-fixed border-collapse text-left text-base [&_th]:p-4 [&_td]:p-4 [&_th]:align-top [&_td]:align-top">
              <colgroup>
                <col className="w-[18%]" />
                <col className="w-[38%]" />
                <col className="w-[44%]" />
              </colgroup>
              <thead className="border-b border-[var(--color-border-neutral)]">
                <tr>
                  <th scope="col">{t('orderCard.comparison.category')}</th>
                  <th scope="col">{t('orderCard.cardType.debit')}</th>
                  <th scope="col">{t('orderCard.cardType.credit')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, detail]) => (
                  <tr key={label}>
                    <th scope="row">{t(`orderCard.comparison.${label}`)}</th>
                    <td>{t(`orderCard.comparison.debit${detail}`)}</td>
                    <td>
                      {label === 'funding' ? (
                        <>
                          {t('orderCard.comparison.creditFunding')} (
                          <strong>{availableCredit}</strong>{' '}
                          {t('orderCard.comparison.creditFundingAvailable', {
                            limit: creditLimit,
                          })}
                          )
                        </>
                      ) : label === 'fees' ? (
                        <>
                          {t('orderCard.comparison.creditFeesIntro')} (
                          <strong>{t('orderCard.comparison.creditFeesApr')}</strong>);{' '}
                          {t('orderCard.comparison.creditFeesOutro')}
                        </>
                      ) : (
                        t('orderCard.comparison.creditBestFor')
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
        </div>
      }
    />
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

function CardFormatComparison({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useLanguage()
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      scroll="content"
      title={t('orderCard.formatComparison.title')}
      body={
        <div className="overflow-x-auto rounded-[var(--radius-medium)] bg-[var(--color-background-neutral)]">
          <table className="m-0! w-full min-w-[420px] table-fixed border-collapse text-left text-sm [&_td]:p-4 [&_th]:p-4">
            <thead className="border-b border-[var(--color-border-neutral)]">
              <tr>
                <td />
                {formats.map((id) => (
                  <th key={id} scope="col">
                    {t(`orderCard.formatChoice.${id}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="[&_tr+tr]:border-t [&_tr+tr]:border-[var(--color-border-neutral)]">
              {(['availability', 'inPerson', 'online'] as const).map((row) => (
                <tr key={row}>
                  <th scope="row" className="align-top">
                    {t(`orderCard.formatComparison.${row}`)}
                  </th>
                  {formats.map((id) => (
                    <td key={id} className="align-top">
                      {t(`orderCard.formatComparison.${row}.${id}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      }
    />
  )
}

export function CardSetupChoices({
  setup,
  progress,
  onChoose,
  accounts,
  accountId,
  onAccountChange,
  creditAvailable,
  designPermissions,
}: {
  setup: CardSetup
  progress: ReturnType<typeof setupProgress>
  onChoose: (choice: SetupChoice) => void
  accounts: SpendingAccount[]
  accountId: string | null
  onAccountChange: (id: string | null) => void
  creditAvailable: boolean
  designPermissions?: { designs: CardDesign[]; onChange: (designs: CardDesign[]) => void }
}) {
  const { t } = useLanguage()
  const id = useId()
  const { use, type, format, stage } = setup
  const [compare, setCompare] = useState<'type' | 'format' | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const previousStage = useRef(stage)
  const { typeLocked, formatLocked, detailsLocked, showAccount, showDesigns } = progress

  useLayoutEffect(() => {
    if (previousStage.current === stage) return
    previousStage.current = stage
    root.current?.querySelector(`[data-setup-section="${stage}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [stage])

  // A checked radio does not emit change when the user accepts the suggested choice.
  const acceptDefault = (choice: SetupChoice) => (event: MouseEvent<HTMLDivElement>) => {
    const { target } = event
    if (
      stage === choice.section &&
      target instanceof HTMLInputElement &&
      target.type === 'radio' &&
      target.value === choice.value
    ) {
      onChoose(choice)
    }
  }

  const compareAction = (section: 'type' | 'format') => (
    <Button v2 size="sm" priority="tertiary" aria-haspopup="dialog" onClick={() => setCompare(section)}>
      {t('orderCard.compare')}
    </Button>
  )

  return (
    <div ref={root} className="flex flex-col gap-4">
      <OrderCardSection titleId={`${id}-use`} title={t('orderCard.step.cardUse')}>
        <div
          role="radiogroup"
          aria-labelledby={`${id}-use`}
          className={useGrid}
          onClick={acceptDefault({ section: 'use', value: use })}
        >
          {CARD_USES.map(({ id: option, icon: Icon, colors, labelKey }) => (
            <ListItem
              key={option}
              as="div"
              spotlight={option === 'other' && use !== option ? 'inactive' : undefined}
              className={`${featuredChoice} ${colors} mt-0! [&_.wds-list-item-gridWrapper]:px-0!`}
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

      <div data-setup-section="type" tabIndex={-1} inert={typeLocked ? '' : undefined}>
        <OrderCardSection
          titleId={`${id}-type`}
          title={t('orderCard.step.cardType')}
          action={!typeLocked && compareAction('type')}
        >
          <div
            role="radiogroup"
            aria-labelledby={`${id}-type`}
            className={choiceGrid}
            onClick={acceptDefault({ section: 'type', value: type })}
          >
            {(['debit', 'credit'] as const).map((option) => (
              <ListItem
                key={option}
                as="div"
                title={t(`orderCard.cardType.${option}`)}
                subtitle={t(`orderCard.cardType.${option}Description`)}
                className={featuredChoice}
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
        </OrderCardSection>
      </div>

      <div data-setup-section="format" tabIndex={-1} inert={formatLocked ? '' : undefined}>
        <OrderCardSection
          titleId={`${id}-format`}
          title={t('orderCard.cardFormatTitle')}
          action={compareAction('format')}
        >
          <div
            role="radiogroup"
            aria-labelledby={`${id}-format`}
            className={choiceGrid}
            onClick={acceptDefault({ section: 'format', value: format })}
          >
            {formats.map((option) => (
              <ListItem
                key={option}
                as="div"
                className={featuredChoice}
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

      {(showAccount || showDesigns) && (
        <div
          data-setup-section="details"
          tabIndex={-1}
          inert={detailsLocked ? '' : undefined}
          className="flex flex-col gap-4"
        >
          {showAccount && (
            <OrderCardSection titleId={`${id}-account`} title={t('orderCard.summaryAccount')}>
              <SpendingAccountPicker
                accounts={accounts}
                value={accountId}
                onChange={onAccountChange}
              />
            </OrderCardSection>
          )}
          {showDesigns && designPermissions && (
            <OrderCardSection
              titleId={`${id}-design`}
              title={t('orderCard.cardDesignQuestion')}
            >
              <div role="group" aria-labelledby={`${id}-design`} className={choiceGrid}>
                {(['standard', 'signature'] as const).map((design) => {
                  const checked = designPermissions.designs.includes(design)
                  return (
                    <ListItem
                      key={design}
                      as="div"
                      className={featuredChoice}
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
                          onChange={() =>
                            designPermissions.onChange(
                              checked
                                ? designPermissions.designs.filter((item) => item !== design)
                                : [...designPermissions.designs, design],
                            )
                          }
                        />
                      }
                    />
                  )
                })}
              </div>
            </OrderCardSection>
          )}
        </div>
      )}
      {compare === 'type' && <CardTypeComparison open onClose={() => setCompare(null)} />}
      {compare === 'format' && <CardFormatComparison open onClose={() => setCompare(null)} />}
    </div>
  )
}
