import { useId, useState } from 'react'
import Image from '@/components/PrototypeImage'
import {
  AvatarView,
  Body,
  CardContainer,
  Link,
  ListItem,
  Modal,
  Tag,
} from '@transferwise/components'
import {
  Bank,
  Boxes,
  Edit,
  FastFlag,
  General,
  Globe,
  Money,
  More,
  People,
  PersonPlus,
  Reload,
  Savings,
  Settings,
  ShoppingBag,
} from '@transferwise/icons'
import { GROUP_IDS } from '@shared/data/account-registry'
import { creditAccount, creditAvailable } from '@shared/data/credit-account'
import { useLanguage } from '../context/Language'
import type { CardFormat } from './OrderCardDesign'

const assetPath = '/assets/order-card-choices'
const formats = [
  { id: 'physical', icon: 'da9ae.svg' },
  { id: 'digital', icon: 'c3dc4.svg' },
] as const

export const CARD_FORMAT_ICONS = {
  physical: '/assets/46124.svg',
  digital: '/assets/order-card-summary-guide/081f2.svg',
} as const

export const CARD_USES = [
  {
    id: 'everyday',
    labelKey: 'orderCard.use.everyday',
    icon: ShoppingBag,
    recommendedFormat: 'physical',
    colors: '[--oc-use-dark:var(--color-dark-gold)] [--oc-use-accent:var(--color-bright-yellow)]',
  },
  {
    id: 'online',
    labelKey: 'orderCard.use.online',
    icon: Globe,
    recommendedFormat: 'digital',
    colors: '[--oc-use-dark:var(--color-dark-charcoal)] [--oc-use-accent:var(--color-bright-blue)]',
  },
  {
    id: 'subscriptions',
    labelKey: 'orderCard.use.subscriptions',
    icon: Reload,
    recommendedFormat: 'digital',
    colors: '[--oc-use-dark:var(--color-dark-purple)] [--oc-use-accent:var(--color-bright-orange)]',
  },
  {
    id: 'other',
    labelKey: 'orderCard.use.other',
    icon: More,
    recommendedFormat: 'physical',
    colors: '[--oc-use-dark:var(--color-dark-maroon)] [--oc-use-accent:var(--color-bright-pink)]',
  },
] as const

export type CardUse = (typeof CARD_USES)[number]['id']
export type CardDesign = 'standard' | 'signature'
export type SpendingAccount = {
  id: string
  label: string
  typeLabel: string
}

const sectionChoice =
  'min-w-0 rounded-[var(--radius-medium)]! border-0! bg-[#fafafa]! p-0! shadow-none! before:inset-x-0! before:rounded-[inherit]! [&_.wds-list-item-gridWrapper]:block! [&_.wds-list-item-view]:flex! [&_.wds-list-item-view]:h-full [&_.wds-list-item-view]:items-center! [&_.wds-list-item-view]:gap-[var(--size-12)]! [&_.wds-list-item-view]:px-[var(--size-16)]! [&_.wds-list-item-view]:py-[var(--oc-choice-padding-y,var(--size-12))]! [&_.wds-list-item-media]:flex! [&_.wds-list-item-media]:shrink-0 [&_.wds-list-item-body]:block! [&_.wds-list-item-body]:min-w-0 [&_.wds-list-item-body]:flex-1 [&_.wds-list-item-control-wrapper]:flex!'
const sectionCard = 'gap-6 p-6!'
const sectionCardHeading = 'np-text-body-large-bold m-0! text-[var(--color-content-primary)]!'
const choiceGrid = 'grid auto-rows-fr grid-cols-1 gap-4 sm:grid-cols-2'
const featuredChoice = `${sectionChoice} has-checked:bg-[var(--color-background-neutral)]! [&_.wds-list-item-title]:font-semibold! [&_.wds-list-item-subtitle]:mt-1`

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
  size = 48,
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
      <Icon size={size === 32 ? 16 : 24} />
    </AvatarView>
  )
}

function SpendingAccountChoices({
  accounts,
  value,
  onChange,
  disabled,
}: {
  accounts: SpendingAccount[]
  value: string | null
  onChange: (id: string) => void
  disabled: boolean
}) {
  const { t } = useLanguage()
  const [showAll, setShowAll] = useState(false)
  const shown = accounts.slice(0, accounts.length > 4 ? 3 : 4)
  const selected = accounts.find((account) => account.id === value)
  if (selected && !shown.includes(selected)) shown[shown.length - 1] = selected
  const remaining = accounts.filter((account) => !shown.includes(account))

  return (
    <>
      <div
        role="radiogroup"
        aria-label={t('orderCard.summaryAccount')}
        className={`${choiceGrid} [&>.wds-list-item]:m-0!`}
      >
        {shown.map((account) => (
          <ListItem
            key={account.id}
            as="div"
            disabled={disabled}
            title={
              account.id === GROUP_IDS.currentAccount
                ? account.label.replace(/\s+account$/i, '')
                : account.label
            }
            subtitle={account.typeLabel}
            media={<SpendingAccountAvatar accountId={account.id} />}
            className={`${featuredChoice} [&_.wds-list-item-view]:min-h-[72px]`}
            control={
              <ListItem.Radio
                name="spending-account"
                value={account.id}
                checked={value === account.id}
                onChange={() => {
                  if (!disabled) onChange(account.id)
                }}
              />
            }
          />
        ))}
        {remaining.length > 0 && (
          <ListItem
            as="div"
            disabled={disabled}
            className={featuredChoice}
            spotlight="inactive"
            title={
              <Body as="span" type="body-default">
                {t('orderCard.addToGroupChoice')}
              </Body>
            }
            media={
              <ListItem.AvatarView size={48}>
                <PersonPlus size={24} />
              </ListItem.AvatarView>
            }
            control={
              <ListItem.Navigation
                onClick={() => {
                  if (!disabled) setShowAll(true)
                }}
              />
            }
          />
        )}
      </div>
      <Modal
        open={showAll && !disabled}
        onClose={() => setShowAll(false)}
        scroll="content"
        title={t('orderCard.addToGroup')}
        body={
          <ul
            className="wds-list list-unstyled m-0! flex flex-col gap-4"
            role="radiogroup"
            aria-label={t('orderCard.accounts')}
          >
            {remaining.map((account) => (
              <ListItem
                key={account.id}
                disabled={disabled}
                className={featuredChoice}
                title={
                  <Body as="span" type="body-default">
                    {account.label}
                  </Body>
                }
                subtitle={account.typeLabel}
                media={<SpendingAccountAvatar accountId={account.id} />}
                control={
                  <ListItem.Radio
                    name="spending-account"
                    value={account.id}
                    checked={value === account.id}
                    onChange={() => {
                      if (disabled) return
                      onChange(account.id)
                      setShowAll(false)
                    }}
                  />
                }
              />
            ))}
          </ul>
        }
      />
    </>
  )
}

export function CardTypeChoices({
  cardType,
  onTypeChange,
  onShowComparison,
  accounts,
  accountId,
  onAccountChange,
}: {
  cardType: 'debit' | 'credit'
  onTypeChange: (type: 'debit' | 'credit') => void
  onShowComparison: () => void
  accounts: SpendingAccount[]
  accountId: string | null
  onAccountChange: (id: string) => void
}) {
  const { t } = useLanguage()
  const id = useId()
  return (
    <div className="flex flex-col">
      <CardContainer
        as="section"
        spotlight="active"
        className={sectionCard}
        aria-labelledby={`${id}-type-title`}
      >
        <div className="flex items-center justify-between gap-4">
          <h2 id={`${id}-type-title`} className={sectionCardHeading}>
            {t('orderCard.step.cardType')}
          </h2>
          <Link onClick={onShowComparison} aria-haspopup="dialog">
            {t('orderCard.compare')}
          </Link>
        </div>
        <div role="radiogroup" aria-labelledby={`${id}-type-title`} className={choiceGrid}>
          {(['debit', 'credit'] as const).map((type) => (
            <ListItem
              key={type}
              as="div"
              title={t(`orderCard.cardType.${type}`)}
              subtitle={t(`orderCard.cardType.${type}Description`)}
              className={featuredChoice}
              control={
                <ListItem.Radio
                  name="card-type"
                  value={type}
                  checked={cardType === type}
                  onChange={() => onTypeChange(type)}
                />
              }
            />
          ))}
        </div>
      </CardContainer>
      <div
        inert={cardType === 'credit' ? '' : undefined}
        className="grid grid-rows-[1fr] transition-[grid-template-rows,opacity,visibility] duration-300 inert:invisible inert:grid-rows-[0fr] inert:overflow-hidden inert:opacity-0 motion-reduce:transition-none"
      >
        <div className="min-h-0 min-w-0">
          <CardContainer
            as="section"
            spotlight="active"
            className={`${sectionCard} mt-4`}
            aria-labelledby={`${id}-account-title`}
          >
            <h2 id={`${id}-account-title`} className={sectionCardHeading}>
              {t('orderCard.summaryAccount')}
            </h2>
            {accounts.length ? (
              <SpendingAccountChoices
                accounts={accounts}
                value={accountId}
                onChange={onAccountChange}
                disabled={cardType !== 'debit'}
              />
            ) : (
              <Body role="status" className="m-0! text-[var(--color-content-secondary)]">
                {t('orderCard.noSpendingAccounts')}
              </Body>
            )}
          </CardContainer>
        </div>
      </div>
    </div>
  )
}

export function CardTypeComparison({ open, onClose }: { open: boolean; onClose: () => void }) {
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
                {formats.map(({ id }) => (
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
                  {formats.map(({ id }) => (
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

export function CardUseChoices({
  use,
  onUseChange,
  format,
  onFormatChange,
  designPermissions,
}: {
  use: CardUse
  onUseChange: (use: CardUse) => void
  format: CardFormat
  onFormatChange: (format: CardFormat) => void
  designPermissions?: { designs: CardDesign[]; onChange: (designs: CardDesign[]) => void }
}) {
  const { t } = useLanguage()
  const id = useId()
  const [compare, setCompare] = useState(false)
  const suggestedFormat = CARD_USES.find((option) => option.id === use)?.recommendedFormat
  return (
    <div className="flex flex-col gap-4">
      <CardContainer
        as="section"
        spotlight="active"
        className={sectionCard}
        aria-labelledby={`${id}-use`}
      >
        <h2 id={`${id}-use`} className={sectionCardHeading}>
          {t('orderCard.step.cardUse')}
        </h2>
        <div role="radiogroup" aria-labelledby={`${id}-use`} className={choiceGrid}>
          {CARD_USES.map(({ id: option, icon: Icon, colors, labelKey }) => (
            <ListItem
              key={option}
              as="div"
              className={`${featuredChoice} ${colors}`}
              title={t(labelKey)}
              media={
                <ListItem.AvatarView
                  size={48}
                  aria-hidden="true"
                  className="[&_.np-avatar-view-content]:bg-[var(--oc-use-dark)]! [&_.np-avatar-view-content]:text-[var(--oc-use-accent)]!"
                >
                  <Icon size={24} />
                </ListItem.AvatarView>
              }
              control={
                <ListItem.Radio
                  name="card-use"
                  value={option}
                  checked={use === option}
                  onChange={() => onUseChange(option)}
                />
              }
            />
          ))}
        </div>
      </CardContainer>
      <CardContainer
        as="section"
        spotlight="active"
        className={sectionCard}
        aria-labelledby={`${id}-format`}
      >
        <div className="flex items-center justify-between gap-4">
          <h2 id={`${id}-format`} className={sectionCardHeading}>
            {t('orderCard.cardFormatQuestion')}
          </h2>
          <Link onClick={() => setCompare(true)} aria-haspopup="dialog">
            {t('orderCard.compare')}
          </Link>
        </div>
        <div role="radiogroup" aria-labelledby={`${id}-format`} className={choiceGrid}>
          {formats.map(({ id: option, icon }) => {
            const unavailable = use === 'subscriptions' && option === 'physical'
            return (
              <ListItem
                key={option}
                as="div"
                className={featuredChoice}
                disabled={unavailable}
                title={
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    {t(`orderCard.formatChoice.${option}`)}
                    {suggestedFormat === option && (
                      <Tag
                        label={t('orderCard.format.recommended')}
                        sentiment="proposition"
                        emphasis="elevated"
                        size="small"
                      />
                    )}
                  </span>
                }
                subtitle={t(`orderCard.format.${option}Description`)}
                media={
                  <ListItem.AvatarView
                    size={48}
                    aria-hidden="true"
                    className="[&_.np-avatar-view-content]:border [&_.np-avatar-view-content]:border-[var(--color-border-neutral)] [&_.np-avatar-view-content]:bg-transparent!"
                  >
                    <Image
                      src={`/assets/order-card-design/${icon}`}
                      width={24}
                      height={24}
                      alt=""

                      loading="eager"
                      className="size-6! rounded-none! object-contain!"
                    />
                  </ListItem.AvatarView>
                }
                control={
                  <ListItem.Radio
                    name="card-format"
                    value={option}
                    checked={format === option}
                    onChange={() => {
                      if (!unavailable) onFormatChange(option)
                    }}
                  />
                }
              />
            )
          })}
        </div>
      </CardContainer>
      {format === 'physical' && designPermissions && (
        <CardContainer
          as="section"
          spotlight="active"
          className={sectionCard}
          aria-labelledby={`${id}-design`}
        >
          <h2 id={`${id}-design`} className={sectionCardHeading}>
            {t('orderCard.cardDesignQuestion')}
          </h2>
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
        </CardContainer>
      )}
      <CardFormatComparison open={compare} onClose={() => setCompare(false)} />
    </div>
  )
}
