import type { CardDetail } from '@shared/data/card-details'

export type CardBudget = {
  id: string
  name: string
  description: string
  limit: number
  currency: 'GBP' | 'USD'
}
export type SpendingSelection = { type: 'budget' | 'policy'; id: string } | null

// Navigation-concept examples only; these are not persisted spending controls.
export const sampleCardBudgets: CardBudget[] = [
  {
    id: 'everyday',
    name: 'Everyday business',
    description: 'Day-to-day purchases across the business.',
    limit: 20000,
    currency: 'GBP',
  },
  {
    id: 'travel',
    name: 'Business travel',
    description: 'Flights, hotels and spending while away.',
    limit: 12000,
    currency: 'GBP',
  },
  {
    id: 'software',
    name: 'Software & subscriptions',
    description: 'The tools and subscriptions your team relies on.',
    limit: 10000,
    currency: 'GBP',
  },
  {
    id: 'us-business',
    name: 'US business spending',
    description: 'Monthly spending on your USD business cards.',
    limit: 15000,
    currency: 'USD',
  },
]

export const cardPolicy = {
  id: 'company-card-policy',
  name: 'Company card policy',
  description: 'The default spending rules for all business cards.',
}

export function budgetIdForCard(card: CardDetail) {
  if (card.currency === 'USD') return 'us-business'
  if (card.subscriptionId || card.vendor) return 'software'
  if (/travel/i.test(`${card.title} ${card.accountName ?? ''} ${card.accountNameKey ?? ''}`))
    return 'travel'
  return 'everyday'
}

export function budgetForCard(card: CardDetail) {
  return sampleCardBudgets.find((budget) => budget.id === budgetIdForCard(card))!
}
