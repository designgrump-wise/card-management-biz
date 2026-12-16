import type { ReactNode } from 'react'
import {
  House,
  CardWise,
  List,
  Payments,
  Calendar,
  DirectDebits,
  Reload,
  RequestReceive,
  BillSplit,
  Bills,
  People,
  BarChart,
  Receipt,
  Send,
  Receive,
  Cog,
  Documents,
  Book,
} from '@transferwise/icons'
import type { TranslationKey } from '../translations/en'

export type NavItem = {
  label: string
  translationKey: TranslationKey
  icon: ReactNode
  href: string
  defaultExpanded?: boolean
  selectOnParent?: boolean
  sectionStart?: boolean
  sectionHeader?: boolean
  footer?: boolean
  children?: {
    label: string
    translationKey: TranslationKey
    icon: ReactNode
    href: string
    targetLabel?: string
  }[]
}

export const personalNav: NavItem[] = [
  { label: 'Home', translationKey: 'nav.home', icon: <House size={24} />, href: '/home' },
  { label: 'Cards', translationKey: 'nav.cards', icon: <CardWise size={24} />, href: '/cards' },
  {
    label: 'Transactions',
    translationKey: 'nav.transactions',
    icon: <List size={24} />,
    href: '/all-transactions',
  },
  {
    label: 'Payments',
    translationKey: 'nav.payments',
    icon: <Payments size={24} />,
    href: '/payments',
    children: [
      {
        label: 'Scheduled',
        translationKey: 'nav.scheduled',
        icon: <Calendar size={16} />,
        href: '/payments/scheduled-transfers',
      },
      {
        label: 'Direct Debits',
        translationKey: 'nav.directDebits',
        icon: <DirectDebits size={16} />,
        href: '/payments/direct-debits',
      },
      {
        label: 'Recurring card payments',
        translationKey: 'nav.recurringCardPayments',
        icon: <Reload size={16} />,
        href: '/payments/recurring/cards',
      },
      {
        label: 'Payment requests',
        translationKey: 'nav.paymentRequests',
        icon: <RequestReceive size={16} />,
        href: '/payments/requests',
      },
      {
        label: 'Bill splits',
        translationKey: 'nav.billSplits',
        icon: <BillSplit size={16} />,
        href: '/payments/bill-splits',
      },
      {
        label: 'Pay invoices',
        translationKey: 'nav.payInvoices',
        icon: <Bills size={16} />,
        href: '/payments/pay-invoices',
      },
    ],
  },
  {
    label: 'Recipients',
    translationKey: 'nav.recipients',
    icon: <People size={24} />,
    href: '/recipients',
  },
  {
    label: 'Insights',
    translationKey: 'nav.insights',
    icon: <BarChart size={24} />,
    href: '/account-summary',
  },
]

export const businessNav: NavItem[] = [
  { label: 'Home', translationKey: 'nav.home', icon: <House size={24} />, href: '/home' },
  {
    label: 'Transactions',
    translationKey: 'nav.transactions',
    icon: <List size={24} />,
    href: '/all-transactions',
  },
  {
    label: 'Budgets',
    translationKey: 'nav.cardSpending',
    icon: <CardWise size={24} />,
    href: '/cards/budgets',
    defaultExpanded: true,
    children: [
      {
        label: 'Cards',
        translationKey: 'cards.title',
        icon: <CardWise size={16} />,
        href: '/cards',
      },
      {
        label: 'Card requests',
        translationKey: 'nav.requests',
        icon: (
          <span
            className="block size-5 bg-current mask-[url('/assets/4d021.svg')] mask-alpha mask-contain mask-center mask-no-repeat"
            aria-hidden="true"
          />
        ),
        href: '/cards/requests',
      },
      {
        label: 'Policies',
        translationKey: 'nav.policies',
        icon: <Documents size={16} />,
        href: '/cards/policies',
      },
    ],
  },
  {
    label: 'Bookkeeping',
    translationKey: 'nav.bookkeeping',
    icon: <Book size={24} />,
    href: '/expenses',
    defaultExpanded: true,
    selectOnParent: false,
    children: [
      {
        label: 'Expenses',
        translationKey: 'nav.expenses',
        icon: <Receipt size={16} />,
        href: '/expenses',
      },
      {
        label: 'Integrations',
        translationKey: 'nav.integrations',
        icon: <Cog size={16} />,
        href: '/accounting/integrations',
      },
    ],
  },
  {
    label: 'Pay someone',
    translationKey: 'nav.paySomeone',
    icon: <Send size={24} />,
    href: '/payments',
  },
  {
    label: 'Get paid',
    translationKey: 'nav.getPaid',
    icon: <Receive size={24} />,
    href: '/recipients',
  },
  {
    label: 'Team',
    translationKey: 'nav.teamMembers',
    icon: <People size={24} />,
    href: '/team',
    footer: true,
  },
  {
    label: 'Account',
    translationKey: 'nav.settings',
    icon: <Cog size={24} />,
    href: '/your-account',
    footer: true,
  },
]
