'use client'

import { useId, useRef, useState } from 'react'
import Image from '@/components/PrototypeImage'
import {
  Button,
  Field,
  IconButton,
  InfoPrompt,
  Modal,
  MoneyInput,
  SelectInput,
  SelectInputTriggerButton,
} from '@transferwise/components'
import { Cross } from '@transferwise/icons'
import { Flag } from '@wise/art'
import type { CardDetail } from '@shared/data/card-details'
import { formatCardMoney } from '@shared/data/credit-account'

const assetPathPrefix = '/assets/card-limit-modal'
const frequencies = ['Monthly', 'Daily', 'Per transaction']
const currencies = [
  { value: 'GBP', currency: 'GBP', label: 'British pound' },
  { value: 'EUR', currency: 'EUR', label: 'Euro' },
  { value: 'USD', currency: 'USD', label: 'US dollar' },
]

// These match the illustrative account limits in the card-order setup preview.
const accountLimit = 20000
const existingMonthlyLimits = 20000

function CurrencyFlag({ currency }: { currency: string }) {
  if (currency !== 'GBP') return <Flag code={currency} intrinsicSize={24} />
  return (
    <span className="relative block size-6 shrink-0" aria-hidden="true">
      <span className="absolute inset-0 mask-[url('/assets/transaction-details/9b9cf.svg')] mask-alpha mask-no-repeat">
        <Image
          src="/assets/order-card-limits/60ed8.svg"
          alt=""
          width={24}
          height={24}
          loading="eager"
        />
      </span>
      <Image
        className="absolute inset-0"
        src="/assets/be919.svg"
        alt=""
        width={24}
        height={24}
        loading="eager"
      />
    </span>
  )
}

export function CardLimitModal({
  card,
  onUpdate,
  onClose,
}: {
  card: CardDetail
  onUpdate: (changes: Partial<CardDetail>) => void
  onClose: () => void
}) {
  const formId = useId()
  const currency = card.currency ?? 'GBP'
  const [limits, setLimits] = useState<NonNullable<CardDetail['spendLimits']>>(
    () =>
      card.spendLimits?.map((limit) => ({ ...limit })) ?? [
        { id: 0, amount: String(card.limit), frequency: 'Monthly', currency },
      ],
  )
  const nextId = useRef(Math.max(...limits.map((limit) => limit.id), 0) + 1)
  const [showAccountLimit, setShowAccountLimit] = useState(false)
  const monthlyLimit = limits.find(
    (limit) => limit.frequency === 'Monthly' && limit.currency === currency,
  )
  const combinedMonthlyLimits = existingMonthlyLimits + Number(monthlyLimit?.amount || 0)
  const valid =
    Boolean(monthlyLimit) &&
    limits.every(
      (limit) =>
        limit.amount.trim() !== '' &&
        Number.isFinite(Number(limit.amount)) &&
        Number(limit.amount) > 0,
    )
  const money = (amount: number) => formatCardMoney(amount, currency)
  const updateLimit = (id: number, patch: Partial<(typeof limits)[number]>) =>
    setLimits((previous) =>
      previous.map((limit) => (limit.id === id ? { ...limit, ...patch } : limit)),
    )
  const chevron = (
    <Image
      src={`${assetPathPrefix}/fab68.svg`}
      alt=""
      width={16}
      height={16}
      className="shrink-0"
      loading="eager"
    />
  )

  return (
    <Modal
      open
      onClose={onClose}
      title={showAccountLimit ? 'Account limit' : 'Update card limit'}
      className="font-['Inter:Regular'] text-[var(--color-content-primary)] [&_.tw-modal-dialog]:w-[540px]! [&_.tw-modal-dialog]:max-w-[calc(100vw-32px)]! [&_.tw-modal-dialog]:rounded-[32px]! [&_.tw-modal-content]:rounded-[32px]! [&_.tw-modal-header]:gap-4! [&_.tw-modal-header]:p-6! [&_.tw-modal-header]:flex-nowrap! [&_.tw-modal-title]:m-0! [&_.tw-modal-title]:max-w-none! [&_.tw-modal-title]:font-['Inter:Semi\_Bold']! [&_.tw-modal-title]:text-[22px]! [&_.tw-modal-title]:font-semibold! [&_.tw-modal-title]:leading-[27.5px]! [&_.tw-modal-title]:tracking-[-0.396px]! [&_.tw-modal-header_button]:shrink-0 [&_.tw-modal-header_button]:bg-[rgba(62,59,7,0.07)]! [&_.tw-modal-header_button]:before:block [&_.tw-modal-header_button]:before:size-5 [&_.tw-modal-header_button]:before:bg-[url('/assets/card-limit-modal/5ddb0.svg')] [&_.tw-modal-header_button_svg]:hidden! [&_.tw-modal-body]:px-6! [&_.tw-modal-body]:pt-0! [&_.tw-modal-body]:pb-3! [&_.tw-modal-footer]:p-6!"
      body={
        showAccountLimit ? (
          <div className="flex flex-col gap-4 text-base leading-6">
            <dl className="m-0! flex flex-col gap-3">
              <div className="flex justify-between gap-4">
                <dt>Monthly account limit</dt>
                <dd className="m-0! font-semibold">{money(accountLimit)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>Existing monthly card limits</dt>
                <dd className="m-0!">{money(existingMonthlyLimits)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>Combined monthly card limits</dt>
                <dd className="m-0!">{money(combinedMonthlyLimits)}</dd>
              </div>
            </dl>
            <p className="m-0! text-sm text-[var(--color-content-secondary)]">
              These are example account limits for this prototype, not live spending controls.
            </p>
          </div>
        ) : (
          <form
            id={formId}
            className="flex min-w-0 flex-col items-start gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              if (!valid || !monthlyLimit) return
              onUpdate({ limit: Number(monthlyLimit.amount), spendLimits: limits })
              onClose()
            }}
          >
            {limits.map((limit, index) => (
              <div key={limit.id} className="flex w-full items-end gap-2">
                <div className="grid min-w-0 flex-1 grid-cols-1 items-start gap-4 min-[480px]:grid-cols-[minmax(0,1fr)_43.7%]">
                  <Field
                    id={`${formId}-limit-${limit.id}`}
                    label={<>Limit{index > 0 && <span className="sr-only"> {index + 1}</span>}</>}
                    className="m-0! min-w-0 [&_label]:mb-1! [&_label]:font-['Inter:Semi\_Bold']! [&_label]:text-sm! [&_label]:font-semibold! [&_label]:leading-[21.7px]! [&_label]:tracking-[-0.084px]!"
                  >
                    <MoneyInput
                      size="md"
                      amount={limit.amount === '' ? null : Number(limit.amount)}
                      decimals={Number.isInteger(Number(limit.amount)) ? 0 : 2}
                      currencies={currencies}
                      selectedCurrency={currencies.find(
                        (item) => item.currency === limit.currency,
                      )!}
                      onAmountChange={(amount) =>
                        updateLimit(limit.id, { amount: amount === null ? '' : String(amount) })
                      }
                      onCurrencyChange={({ currency }) => updateLimit(limit.id, { currency })}
                      selectProps={{
                        renderValue: (item, withinTrigger) => (
                          <span className="flex items-center gap-2 font-['Inter:Regular'] text-base font-normal leading-6 tracking-[-0.176px]">
                            <CurrencyFlag currency={item.currency} />
                            <span>{withinTrigger ? item.currency : item.label}</span>
                          </span>
                        ),
                        renderTrigger: ({ content }) => (
                          <SelectInputTriggerButton className="flex h-[46px] items-center gap-2 border-0! bg-transparent! px-4! py-3! text-[var(--color-interactive-primary)]">
                            {content}
                            {chevron}
                          </SelectInputTriggerButton>
                        ),
                      }}
                      classNames={{
                        'tw-money-input':
                          "tw-money-input m-0! h-12! w-full min-w-0 overflow-hidden rounded-[10px]! border! border-[#868685]! shadow-none! focus-within:outline-2 focus-within:outline-[var(--color-interactive-primary)] [&_.form-control]:h-[46px]! [&_.form-control]:min-h-[46px]! [&_.form-control]:min-w-0! [&_.form-control]:border-0! [&_.form-control]:bg-transparent! [&_.form-control]:py-3! [&_.form-control]:pl-4! [&_.form-control]:pr-0! [&_.form-control]:font-['Inter:Semi\\_Bold']! [&_.form-control]:text-[22px]! [&_.form-control]:font-semibold! [&_.form-control]:leading-[27.5px]! [&_.form-control]:tracking-[-0.396px]! [&_.form-control]:shadow-none!",
                      }}
                    />
                  </Field>
                  <Field
                    id={`${formId}-frequency-${limit.id}`}
                    label={
                      <>
                        Frequency
                        {index > 0 && <span className="sr-only"> for limit {index + 1}</span>}
                      </>
                    }
                    className="m-0! min-w-0 [&_label]:mb-1! [&_label]:font-['Inter:Semi\_Bold']! [&_label]:text-sm! [&_label]:font-semibold! [&_label]:leading-[21.7px]! [&_label]:tracking-[-0.084px]!"
                  >
                    <SelectInput
                      size="md"
                      value={limit.frequency}
                      items={frequencies.map((value) => ({
                        type: 'option' as const,
                        value,
                        disabled: limits.some(
                          (other) => other.id !== limit.id && other.frequency === value,
                        ),
                      }))}
                      onChange={(frequency) => updateLimit(limit.id, { frequency })}
                      renderTrigger={({ content }) => (
                        <SelectInputTriggerButton className="flex h-12 w-full items-center justify-between gap-2 rounded-[10px]! border! border-[#868685]! bg-transparent! px-4! py-3! text-left font-['Inter:Regular'] text-base! font-normal! leading-6! tracking-[-0.176px] focus-visible:outline-2">
                          {content}
                          {chevron}
                        </SelectInputTriggerButton>
                      )}
                    />
                  </Field>
                </div>
                {limits.length > 1 && (
                  <IconButton
                    size={32}
                    priority="minimal"
                    aria-label={`Remove limit ${index + 1}`}
                    onClick={() =>
                      setLimits((previous) => previous.filter((item) => item.id !== limit.id))
                    }
                  >
                    <Cross size={16} />
                  </IconButton>
                )}
              </div>
            ))}
            {limits.length < frequencies.length && (
              <Button
                v2
                size="sm"
                priority="tertiary"
                className="h-8! px-2! py-[5px]! font-['Inter:Semi\_Bold']! text-sm! font-semibold! leading-[21.7px]! tracking-[-0.084px]!"
                addonEnd={{
                  type: 'icon',
                  value: (
                    <Image
                      src="/assets/order-card-limits/4a84b.svg"
                      alt=""
                      width={16}
                      height={16}
                      loading="eager"
                    />
                  ),
                }}
                onClick={() => {
                  const frequency = frequencies.find(
                    (value) => !limits.some((limit) => limit.frequency === value),
                  )
                  if (frequency)
                    setLimits((previous) => [
                      ...previous,
                      { id: nextId.current++, amount: '', frequency, currency },
                    ])
                }}
              >
                Add another limit
              </Button>
            )}
            {!monthlyLimit && (
              <p role="status" className="m-0! text-sm text-[var(--color-content-secondary)]">
                Include a monthly limit in {currency} to continue.
              </p>
            )}
            <InfoPrompt
              className="w-full rounded-2xl! bg-[rgba(62,59,7,0.07)]! text-[#454745]! [&_.wds-info-prompt\_\_content]:max-w-none! [&_.wds-info-prompt\_\_title]:font-['Inter:Semi\_Bold']! [&_.wds-info-prompt\_\_title]:text-base! [&_.wds-info-prompt\_\_title]:font-semibold! [&_.wds-info-prompt\_\_title]:leading-6! [&_.wds-info-prompt\_\_title]:tracking-[-0.176px]! [&_.wds-info-prompt\_\_description]:font-['Inter:Regular']! [&_.wds-info-prompt\_\_description]:text-sm! [&_.wds-info-prompt\_\_description]:font-normal! [&_.wds-info-prompt\_\_description]:leading-[21.7px]! [&_.wds-info-prompt\_\_description]:tracking-[-0.084px]! [&_.wds-info-prompt\_\_action]:font-['Inter:Semi\_Bold']! [&_.wds-info-prompt\_\_action]:text-sm! [&_.wds-info-prompt\_\_action]:font-semibold! [&_.wds-info-prompt\_\_action]:leading-[21.7px]! [&_.wds-info-prompt\_\_action]:tracking-[-0.084px]!"
              sentiment="neutral"
              media={{
                asset: (
                  <span className="flex size-6 items-center justify-center rounded-full bg-[#454745]">
                    <Image
                      src="/assets/order-card-limits/c0aee.svg"
                      alt=""
                      width={16}
                      height={16}
                      loading="eager"
                    />
                  </span>
                ),
              }}
              title={
                combinedMonthlyLimits > accountLimit
                  ? `Combined monthly limits would be ${money(combinedMonthlyLimits)}, above your ${money(accountLimit)} account limit.`
                  : 'Member and account limits still apply.'
              }
              description="Payments may be declined if the account limit is reached."
              action={{ label: 'View account limit', onClick: () => setShowAccountLimit(true) }}
            />
          </form>
        )
      }
      footer={
        showAccountLimit ? (
          <Button v2 block priority="primary" onClick={() => setShowAccountLimit(false)}>
            Back to card limit
          </Button>
        ) : (
          <Button
            v2
            block
            type="submit"
            form={formId}
            priority="primary"
            disabled={!valid}
            className="h-12! rounded-full! font-['Inter:Semi\_Bold']! text-base! font-semibold! leading-6! tracking-[-0.176px]!"
          >
            Continue
          </Button>
        )
      }
    />
  )
}
