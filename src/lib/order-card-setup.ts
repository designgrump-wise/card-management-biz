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
export type CardSetup = {
  use: CardUse | null
  type: 'debit' | 'credit' | null
  format: 'digital' | 'physical' | null
}

export const initialSetup: CardSetup = { use: null, type: null, format: null }

export type SetupChoice =
  | { section: 'use'; value: CardUse }
  | { section: 'type'; value: NonNullable<CardSetup['type']> }
  | { section: 'format'; value: NonNullable<CardSetup['format']> }

export function setupProgress(
  setup: CardSetup,
  { isSelf = false, hasDebitAccount = false }: { isSelf?: boolean; hasDebitAccount?: boolean } = {},
) {
  const typeLocked = !setup.use
  const showAccount = setup.type === 'debit'
  const needsAccount = showAccount && !hasDebitAccount
  // Keep an explicitly chosen format editable while changing the spending account.
  const formatLocked = typeLocked || !setup.type || (needsAccount && !setup.format)
  const detailsLocked = formatLocked || !setup.format
  const showDesigns = !detailsLocked && !isSelf && setup.format === 'physical'

  let nextSection = null
  if (setup.use && !setup.type) nextSection = 'type'
  else if (needsAccount) nextSection = 'account'
  else if (!formatLocked && !setup.format) nextSection = 'format'
  else if (showDesigns) nextSection = 'details'

  return { typeLocked, formatLocked, detailsLocked, showAccount, showDesigns, nextSection }
}

export function chooseSetupOption(setup: CardSetup, choice: SetupChoice): CardSetup {
  const { section, value } = choice
  switch (section) {
    case 'use':
      // Keep explicit choices unless the new use makes the format unavailable.
      return {
        ...setup,
        use: value,
        format: value === 'subscriptions' && setup.format === 'physical' ? null : setup.format,
      }
    case 'type':
      return setup.use ? { ...setup, type: value } : setup
    case 'format':
      if (!setup.use || !setup.type) return setup
      if (setup.use === 'subscriptions' && value === 'physical') return setup
      return { ...setup, format: value }
  }
}
