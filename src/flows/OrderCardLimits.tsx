import { useRef, useState } from 'react'
import {
  Button,
  CardContainer,
  CardWidget,
  Field,
  IconButton,
  Input,
  Link,
  Modal,
  MoneyInput,
  ProgressBar,
  SelectInput,
  useSnackbar,
} from '@transferwise/components'
import { Cross, Plus } from '@transferwise/icons'
import { subscriptionCards } from '@shared/data/subscription-cards'
import { useLanguage } from '../context/Language'

const frequencies = ['Monthly', 'Daily', 'Per transaction']
const currencies = [
  { value: 'GBP', currency: 'GBP', label: 'British pound' },
  { value: 'EUR', currency: 'EUR', label: 'Euro' },
  { value: 'USD', currency: 'USD', label: 'US dollar' },
]
const availableVendors = [
  ...new Set([
    ...subscriptionCards.map((card) => card.merchant),
    'Anthropic',
    'Adwords',
    'Slack',
    'Notion',
    'Stripe',
    'Github',
    'Figma',
    'Amazon',
    '1Password',
  ]),
]

// The shared account meter is illustrative and does not change the card limit.
const previewTeamLimit = { spent: 295_000, total: 1_000_000 }
const headingClass = "font-['Inter:Semi_Bold'] font-semibold text-[var(--color-content-primary)]"

export type SpendLimit = {
  id: number
  amount: string
  frequency: string
  currency: string
}

export function OrderCardLimits({
  limits,
  onLimitsChange,
  showVendorLock,
  vendor,
  onVendorChange,
  isSelf,
  cardholderName,
}: {
  limits: SpendLimit[]
  onLimitsChange: (limits: SpendLimit[]) => void
  showVendorLock: boolean
  vendor: string
  onVendorChange: (vendor: string) => void
  isSelf: boolean
  cardholderName?: string
}) {
  const { t, language } = useLanguage()
  const showSnackbar = useSnackbar()
  const nextId = useRef(Math.max(...limits.map((limit) => limit.id), 0) + 1)
  const [dialog, setDialog] = useState<'vendor' | 'account' | null>(null)
  const [vendorDraft, setVendorDraft] = useState('')
  const vendors = [...new Set([...availableVendors, ...(vendor ? [vendor] : [])])]
  const isTeamOrder = !isSelf && !cardholderName
  const remaining = previewTeamLimit.total - previewTeamLimit.spent
  const formatGBP = (amount: number) => `${amount.toLocaleString(language)} GBP`
  const updateLimit = (id: number, patch: Partial<SpendLimit>) =>
    onLimitsChange(limits.map((limit) => (limit.id === id ? { ...limit, ...patch } : limit)))

  return (
    <div className="flex min-w-0 flex-col gap-8 font-['Inter:Regular'] text-base font-normal not-italic leading-6 tracking-[-0.176px]">
      {showVendorLock && (
        <CardWidget
          as="section"
          spotlight="active"
          header={{
            title: (
              <span id="order-card-vendor-title" className={headingClass}>
                Vendor lock
              </span>
            ),
            as: 'h2',
          }}
          aria-labelledby="order-card-vendor-title"
        >
          <div>
            <Field
              id="order-card-vendor"
              className="m-0!"
              label={<span className="sr-only">Choose vendor</span>}
              description={
                <span className="font-['Inter:Regular'] text-sm font-normal not-italic leading-[21.7px] tracking-[-0.084px] text-[#454745]">
                  This card will only work with your chosen vendor. You can also{' '}
                  <Link
                    onClick={() => {
                      setVendorDraft('')
                      setDialog('vendor')
                    }}
                  >
                    request a vendor
                  </Link>
                  .
                </span>
              }
            >
              <div className="pt-4">
                <SelectInput
                  name="card-vendor"
                  size="md"
                  placeholder="Select vendor"
                  value={vendor || null}
                  items={[
                    { type: 'option', value: '' },
                    ...vendors.map((value) => ({ type: 'option' as const, value })),
                  ]}
                  renderValue={(value) => value || 'No vendor lock'}
                  onChange={(value) => onVendorChange(value ?? '')}
                />
              </div>
            </Field>
          </div>
        </CardWidget>
      )}

      <CardWidget
        as="section"
        spotlight="active"
        className="[--CardWidget-header-spacing:8px]"
        header={
          isTeamOrder
            ? undefined
            : {
                title: (
                  <span id="order-card-spend-title" className={headingClass}>
                    Set a spending limit
                  </span>
                ),
                as: 'h2',
              }
        }
        aria-labelledby={
          isTeamOrder ? 'order-card-spending-limits-title' : 'order-card-spend-title'
        }
      >
        <div className="flex min-w-0 flex-col items-start gap-4">
          {isTeamOrder && (
            <h2
              id="order-card-spending-limits-title"
              className="np-text-body-large-bold m-0! text-[var(--color-content-primary)]!"
            >
              Spending limits
            </h2>
          )}
          {!isTeamOrder && (
            <p className="m-0! text-sm text-[var(--color-content-secondary)]">
              {isSelf
                ? t('orderCard.limits.existingSelf')
                : t('orderCard.limits.existingNamed', { name: cardholderName })}
            </p>
          )}
          {limits.map((limit, index) => (
            <div key={limit.id} className="flex w-full items-end gap-2">
              <div className="grid min-w-0 flex-1 grid-cols-1 items-start gap-2 min-[520px]:grid-cols-[minmax(0,1fr)_minmax(140px,37.3%)]">
                <Field
                  id={`order-card-limit-${limit.id}`}
                  className="m-0! min-w-0"
                  label={
                    <>
                      Amount{index > 0 && <span className="sr-only"> for limit {index + 1}</span>}
                    </>
                  }
                >
                  <MoneyInput
                    size="md"
                    amount={limit.amount === '' ? null : Number(limit.amount)}
                    currencies={currencies}
                    selectedCurrency={currencies.find(
                      ({ currency }) => currency === limit.currency,
                    )!}
                    onAmountChange={(amount) =>
                      updateLimit(limit.id, { amount: amount === null ? '' : String(amount) })
                    }
                    onCurrencyChange={({ currency }) => updateLimit(limit.id, { currency })}
                    placeholder={1000}
                    classNames={{
                      'tw-money-input':
                        'tw-money-input h-12! [&_.form-control]:h-12! [&_.form-control]:min-h-12! [&_.form-control]:border-r-0! [&_.amount-currency-select-btn]:border-r-0! [&_.np-button-input]:border-x-0!',
                    }}
                  />
                </Field>
                <Field
                  id={`order-card-frequency-${limit.id}`}
                  className="m-0! min-w-0"
                  label={
                    <>
                      Resets
                      {index > 0 && <span className="sr-only"> for limit {index + 1}</span>}
                    </>
                  }
                >
                  <SelectInput
                    name={`limit-frequency-${limit.id}`}
                    size="md"
                    className="h-12! min-h-12!"
                    value={limit.frequency}
                    items={frequencies.map((value) => ({
                      type: 'option' as const,
                      value,
                      disabled: limits.some(
                        (other) => other.id !== limit.id && other.frequency === value,
                      ),
                    }))}
                    onChange={(frequency) => updateLimit(limit.id, { frequency })}
                  />
                </Field>
              </div>
              <div className="flex h-12 w-8 shrink-0 items-center justify-center">
                {index > 0 && (
                  <IconButton
                    size={32}
                    priority="minimal"
                    className="rounded-full! bg-[rgba(62,59,7,0.07)]!"
                    aria-label={`Remove limit ${index + 1}`}
                    onClick={() => onLimitsChange(limits.filter(({ id }) => id !== limit.id))}
                  >
                    <Cross size={16} />
                  </IconButton>
                )}
              </div>
            </div>
          ))}
          {limits.length < frequencies.length && (
            <Button
              v2
              size="sm"
              priority="secondary-neutral"
              addonStart={{
                type: 'icon',
                value: <Plus size={16} />,
              }}
              onClick={() => {
                const frequency = frequencies.find(
                  (value) => !limits.some((limit) => limit.frequency === value),
                )
                if (!frequency) return
                onLimitsChange([
                  ...limits,
                  { id: nextId.current++, amount: '', frequency, currency: 'GBP' },
                ])
              }}
            >
              Add another limit
            </Button>
          )}
          <div className="w-full border-t border-[var(--color-border-neutral)] pt-6">
            <h3 className={`m-0! text-sm! ${headingClass}`}>Overall account limit</h3>
            <p className="mt-1! mb-0! text-sm text-[var(--color-content-secondary)]">
              Spending on this card also counts towards the limit shared by your whole team.
            </p>
            <p className="mt-2! mb-0! text-sm font-semibold">
              <Link onClick={() => setDialog('account')}>View account limit</Link>
            </p>
          </div>
        </div>
      </CardWidget>
      <p className="sr-only">This prototype previews card setup only. No cards will be ordered.</p>
      <Modal
        open={dialog === 'account'}
        onClose={() => setDialog(null)}
        size="md"
        scroll="content"
        title="Account limits"
        body={
          <div className="flex flex-col">
            <CardContainer spotlight="active" className="rounded-[var(--radius-large)]! p-6!">
              <div className="flex flex-col gap-3">
                <p className="m-0! text-[var(--color-content-secondary)]">
                  Based on what other cardholders have spent so far.
                </p>
                <div className="grid gap-1">
                  <ProgressBar
                    id="order-card-team-limit-month"
                    title="This month"
                    description={`${formatGBP(previewTeamLimit.spent)} spent by other cardholders`}
                    progress={{ value: previewTeamLimit.spent, max: previewTeamLimit.total }}
                    textEnd={`${formatGBP(remaining)} remaining · ${Math.round((remaining / previewTeamLimit.total) * 100)}% of the limit`}
                  />
                  <p className="m-0! text-sm text-[var(--color-content-secondary)]">
                    Refreshes on 1 January
                  </p>
                </div>
                <p className="mt-1! mb-0! text-[var(--color-content-secondary)]">
                  Shared across all team cards
                </p>
              </div>
            </CardContainer>
            <p className="mt-6! mb-0! font-semibold">
              A payment must be within both the card’s limit and the team’s shared account limits.
            </p>
            <p className="mt-2! mb-0! text-[var(--color-content-secondary)]">
              Even if this card has money available, payments may be declined when your team reaches
              an account limit.
            </p>
          </div>
        }
        footer={
          <div className="flex w-full flex-wrap justify-end gap-2">
            <Button
              v2
              size="md"
              priority="secondary"
              onClick={() =>
                showSnackbar({ text: 'Account limits are available in your account settings.' })
              }
            >
              Change account limits
            </Button>
            <Button v2 size="md" priority="primary" onClick={() => setDialog(null)}>
              Got it
            </Button>
          </div>
        }
      />
      <Modal
        open={dialog === 'vendor'}
        onClose={() => setDialog(null)}
        title="Request a vendor"
        body={
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              if (!vendorDraft.trim()) return
              onVendorChange(vendorDraft.trim())
              setDialog(null)
            }}
          >
            <Field label="Vendor name" id="order-card-request-vendor" className="m-0!">
              <Input
                value={vendorDraft}
                onChange={(event) => setVendorDraft(event.target.value)}
                maxLength={100}
              />
            </Field>
            <p className="m-0! text-sm text-[var(--color-content-secondary)]">
              Use a vendor in this setup preview. No vendor request will be sent.
            </p>
            <Button v2 type="submit" priority="primary" disabled={!vendorDraft.trim()}>
              Use in preview
            </Button>
          </form>
        }
      />
    </div>
  )
}
