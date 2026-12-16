import type { AccountType, CardDefinition } from './account-registry'
import { companyStaff } from './company-staff'
import { subscriptionCards } from './subscription-cards'
import { creditActivity } from './credit-account'

export type CardDetail = {
  id: string
  title: string
  image?: string
  lastFour?: string
  holder?: string
  holderImage?: string
  type: 'physical' | 'digital'
  status: 'active' | 'frozen' | 'blocked' | 'ordered' | 'inactive' | 'compromised'
  accountNameKey?: string
  accountName?: string
  spent: number
  limit: number
  spendLimits?: {
    id: number
    amount: string
    frequency: string
    currency: string
  }[]
  vendor?: string
  subscriptionId?: string
  paymentDueThisWeek?: boolean
  fundingType?: 'credit'
  currency?: 'USD'
}

export type CardholderIdentity = {
  id: string
  name: string
  cardLastFour?: string | null
  avatarUrl?: string | null
}

// Monthly GBP examples for cards without a team-member spending profile.
const monthlyLimitsByCard: Partial<Record<string, number>> = {
  '8130': 2500,
  '6663': 1000,
  '3491': 1500,
  '7215': 2000,
  '5820': 200,
  '2483': 2000,
  '6082': 1500,
  '4306': 1000,
  '8264': 2000,
  '3059': 1500,
  '9573': 500,
}

export function isCardLimitWarning(spent: number, limit: number): boolean {
  return limit > 0 && spent / limit > 0.9
}

export function isCardLimitReached(spent: number, limit: number): boolean {
  return limit > 0 && spent >= limit
}

export const cardStatusLabels: Record<CardDetail['status'], string> = {
  active: 'Ready to use',
  frozen: 'Frozen',
  blocked: 'Spending blocked',
  ordered: 'Ordered',
  inactive: 'Inactive',
  compromised: 'Compromised',
}

export function getCardStatus(card: CardDetail): CardDetail['status'] {
  return card.status === 'active' && isCardLimitReached(card.spent, card.limit)
    ? 'blocked'
    : card.status
}

export function getCardDetails(
  cards: (CardDefinition & { accountNameKey: string })[],
  {
    accountType = 'business',
    holder,
    changes = {},
    cardholders,
  }: {
    accountType?: AccountType
    holder?: string
    changes?: Record<string, Partial<CardDetail>>
    cardholders?: CardholderIdentity[]
  } = {},
): CardDetail[] {
  const accountCards: CardDetail[] = cards.map((card) => {
    const member =
      accountType === 'business'
        ? companyStaff.find((person) => person.card.lastFour === card.lastFour)
        : undefined
    const identity = cardholders?.find((person) => person.cardLastFour === card.lastFour)
    return {
      ...card,
      id: `6400${card.lastFour}`,
      title: member?.card.name ?? `${card.type === 'physical' ? 'Physical' : 'Digital'}${card.fundingType === 'credit' ? ' credit' : ''} card`,
      // Existing prototypes may omit the directory. CMS-backed consumers must
      // not silently substitute a different person when a record is missing.
      holder:
        member && cardholders
          ? (identity?.name ?? 'Cardholder unavailable')
          : (member?.name ?? holder),
      holderImage: cardholders ? (identity?.avatarUrl ?? undefined) : member?.imgSrc,
      status: 'active',
      spent: card.fundingType === 'credit'
        ? creditActivity.filter((item) => item.card.endsWith(card.lastFour)).reduce((sum, item) => sum + item.amount, 0)
        : member?.card.spent ?? 0,
      limit:
        (card.fundingType === 'credit' ? (card.type === 'physical' ? 6000 : 4000) : undefined) ??
        member?.card.limit ??
        monthlyLimitsByCard[card.lastFour] ??
        (card.type === 'physical' ? 2500 : 1000),
    }
  })

  const subscriptions: CardDetail[] = subscriptionCards.map((card) => ({
    id: card.detailId,
    subscriptionId: card.id,
    title: card.name,
    lastFour: card.lastFour,
    type: 'digital',
    status: 'active',
    holder,
    accountName: 'Design ops',
    spent: card.spent,
    limit: card.monthlyLimit,
    vendor: card.merchant,
    paymentDueThisWeek: card.paymentDueThisWeek,
  }))

  return [...accountCards, ...subscriptions].map((card) => ({ ...card, ...changes[card.id] }))
}

export const cardDetailTransactions = [
  {
    merchant: 'Staples',
    subtitle: 'Add receipt',
    amount: 24.8,
    receiptMissing: true,
    image: '43149.png',
  },
  {
    merchant: '1Password',
    subtitle: '10 Jan',
    amount: 130.42,
    receiptMissing: false,
    image: '5ba4b.png',
  },
  {
    merchant: '1Password',
    subtitle: '10 Jan',
    amount: 130.42,
    receiptMissing: false,
    image: '10aef.png',
  },
]
