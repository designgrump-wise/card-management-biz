export const STEP_LABELS = {
  cardholder: 'orderCard.step.cardholder',
  setup: 'orderCard.step.cardSetup',
  design: 'orderCard.step.cardDesign',
  limits: 'orderCard.cardLimitsTitle',
  controls: 'orderCard.controls.cardControls',
  review: 'common.review',
} as const

export type OrderStep = keyof typeof STEP_LABELS
const steps = Object.keys(STEP_LABELS) as OrderStep[]

export function orderSteps(isSelf: boolean, subscription: boolean) {
  return steps.filter((step) => step !== 'design' || (isSelf && !subscription))
}

export const suggestedFormats = {
  everyday: 'digital',
  online: 'digital',
  travel: 'physical',
  subscriptions: 'digital',
  other: 'physical',
} as const

export type CardUse = keyof typeof suggestedFormats

export type CardDesign = 'standard' | 'signature'
export type CardSetup = {
  use: CardUse | null
  type: 'debit' | 'credit' | null
  format: 'digital' | 'physical' | null
  debitAccountId: string | null
  designs: CardDesign[]
}

export const initialSetup: CardSetup = {
  use: null,
  type: null,
  format: null,
  debitAccountId: null,
  designs: [],
}

export type SetupChoice =
  | { section: 'use'; value: CardUse }
  | { section: 'type'; value: NonNullable<CardSetup['type']> }
  | { section: 'account'; value: string | null }
  | { section: 'format'; value: NonNullable<CardSetup['format']> }
  | { section: 'design'; value: CardDesign }

type FundingOptions = {
  defaultDebitAccountId: string | null
  creditAvailable: boolean
}

export function chooseSetupOption(
  setup: CardSetup,
  choice: SetupChoice,
  { defaultDebitAccountId, creditAvailable }: FundingOptions,
): CardSetup {
  const { section, value } = choice
  if (section === 'use') {
    if (setup.use === value) return setup
    // The format follows the new use. Keep any funding or design choices the user made.
    const debitAccountId = setup.debitAccountId ?? defaultDebitAccountId
    return {
      use: value,
      type: setup.type ?? (!debitAccountId && creditAvailable ? 'credit' : 'debit'),
      debitAccountId,
      format: suggestedFormats[value],
      designs: setup.designs.length ? setup.designs : ['standard'],
    }
  }

  if (!setup.use) return setup
  switch (section) {
    case 'type':
      if (value === 'credit' && !creditAvailable) return setup
      return { ...setup, type: value }
    case 'account':
      return { ...setup, debitAccountId: value }
    case 'format':
      if (setup.use === 'subscriptions' && value === 'physical') return setup
      return {
        ...setup,
        format: value,
        designs: value === 'physical' && !setup.designs.length ? ['standard'] : setup.designs,
      }
    case 'design':
      if (setup.format !== 'physical') return setup
      return {
        ...setup,
        designs: setup.designs.includes(value)
          ? setup.designs.filter((design) => design !== value)
          : [...setup.designs, value],
      }
  }
}
