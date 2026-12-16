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
  use: CardUse
  type: 'debit' | 'credit'
  format: 'digital' | 'physical'
  stage: 'use' | 'type' | 'format' | 'details'
}

export const initialSetup: CardSetup = {
  use: 'everyday',
  type: 'debit',
  format: suggestedFormats.everyday,
  stage: 'use',
}

export type SetupChoice =
  | { section: 'use'; value: CardUse }
  | { section: 'type'; value: CardSetup['type'] }
  | { section: 'format'; value: CardSetup['format'] }

const nextSection = { use: 'type', type: 'format', format: 'details' } as const

export function setupProgress(setup: CardSetup, isSelf: boolean) {
  const showAccount = setup.type === 'debit'
  const needsDesigns = !isSelf && setup.format === 'physical'
  const typeLocked = setup.stage === 'use'
  const formatLocked = typeLocked || setup.stage === 'type'
  const detailsLocked = setup.stage !== 'details'
  return {
    typeLocked,
    formatLocked,
    detailsLocked,
    showAccount,
    showDesigns: !detailsLocked && needsDesigns,
    // Credit is already funded. Skip a confirmation when there's nothing else to reveal.
    hasNextSection: formatLocked || (detailsLocked && (showAccount || needsDesigns)),
  }
}

// Earlier choices stay editable without locking sections the cardholder has already reached.
export function chooseSetupOption(setup: CardSetup, choice: SetupChoice): CardSetup {
  const { section, value } = choice
  if (section !== 'use' && setup.stage === 'use') return setup
  if (section === 'format' && setup.stage === 'type') return setup
  const stage = setup.stage === section ? nextSection[section] : setup.stage
  switch (section) {
    case 'use':
      return {
        ...setup,
        stage,
        use: value,
        format: value === setup.use ? setup.format : suggestedFormats[value],
      }
    case 'type':
      return { ...setup, stage, type: value }
    case 'format':
      if (setup.use === 'subscriptions' && value === 'physical') return setup
      return { ...setup, stage, format: value }
  }
}

export function confirmSetupSection(setup: CardSetup): CardSetup {
  if (setup.stage === 'details') return setup
  return { ...setup, stage: nextSection[setup.stage] }
}
