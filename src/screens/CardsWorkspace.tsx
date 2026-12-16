import { useEffect, useState, type ReactNode } from 'react'
import { Button, ListItem } from '@transferwise/components'
import { CardPlus } from '@transferwise/icons'
import type { CardDetail } from '@shared/data/card-details'
import { type CardBudget, type SpendingSelection } from '../data/card-spending'
import { CardRequests } from './CardRequests'
import { CardSpendingViews } from './CardSpendingViews'
import { loadCardRequestQueue } from '@/lib/card-request-client'

const tabs = [
  {
    label: 'All cards',
    nav: 'Cards',
    href: '/cards',
  },
  {
    label: 'Subscription cards',
    nav: 'Subscription cards',
    href: '/cards/subscriptions',
    description: 'Manage cards for your business subscriptions.',
  },
]

export function CardsWorkspace({
  activeView,
  onNavigate,
  cards,
  children,
  onOrderCard,
  onOpenCard,
  selection,
  onSelect,
  budgets,
  onBudgetsChange,
  subscriptionCardsContent,
  budgetsContent,
  policiesContent,
  policyRules,
  editingPolicy,
}: {
  activeView: string
  onNavigate: (label: string) => void
  cards: CardDetail[]
  children: ReactNode
  onOrderCard: () => void
  onOpenCard: (id: string) => void
  selection: SpendingSelection
  onSelect: (selection: SpendingSelection) => void
  budgets: CardBudget[]
  onBudgetsChange: (budgets: CardBudget[]) => void
  subscriptionCardsContent: ReactNode
  budgetsContent: ReactNode
  policiesContent: ReactNode
  policyRules: ReactNode
  editingPolicy: boolean
}) {
  const [pendingCount, setPendingCount] = useState<number | null>(null)
  const selected = Math.max(
    0,
    tabs.findIndex((tab) => tab.nav === activeView),
  )

  useEffect(() => {
    if (activeView !== 'Cards' && activeView !== 'Subscription cards') return
    const controller = new AbortController()
    loadCardRequestQueue({ signal: controller.signal })
      .then((result) => {
        if (!controller.signal.aborted) setPendingCount(result?.counts?.pending ?? null)
      })
      .catch(() => {
        if (!controller.signal.aborted) setPendingCount(null)
      })
    return () => controller.abort()
  }, [activeView])

  if (activeView === 'Card requests') {
    return <CardRequests />
  }

  if (activeView === 'Budgets' || activeView === 'Policies') {
    if (!selection) return activeView === 'Budgets' ? budgetsContent : policiesContent

    return (
      <div className="flex min-w-0 flex-col">
        {!editingPolicy && <h1 className="np-text-title-screen m-0! mb-7!">
          {activeView === 'Budgets' ? 'Card spending' : activeView}
        </h1>}
        <CardSpendingViews
          view={activeView === 'Budgets' ? 'budgets' : 'policies'}
          cards={cards}
          budgets={budgets}
          onBudgetsChange={onBudgetsChange}
          selection={selection}
          onSelect={onSelect}
          onOpenCard={onOpenCard}
          policyRules={policyRules}
          editingPolicy={editingPolicy}
        />
      </div>
    )
  }

  return (
    <div className="flex min-w-0 flex-col">
      <header className="mb-7 flex flex-col items-start gap-4">
        <h1 className="np-text-title-screen m-0!">Cards</h1>
        <Button
          v2
          size="sm"
          priority="primary"
          addonStart={{ type: 'icon', value: <CardPlus size={16} /> }}
          onClick={onOrderCard}
        >
          Order a card
        </Button>
      </header>
      {selected === 0 && pendingCount !== null && pendingCount > 0 && (
        <ListItem
          as="div"
          className="mb-6"
          title={`${pendingCount} card ${pendingCount === 1 ? 'request needs' : 'requests need'} your approval`}
          subtitle="Review requests"
          media={
            <ListItem.AvatarView size={48}>
              <span
                className="block size-6 bg-current mask-[url('/assets/4d021.svg')] mask-alpha mask-contain mask-center mask-no-repeat"
                aria-hidden="true"
              />
            </ListItem.AvatarView>
          }
          control={
            <ListItem.Navigation
              href="/cards/requests"
              onClick={(event) => {
                if (
                  event.button !== 0 ||
                  event.metaKey ||
                  event.ctrlKey ||
                  event.shiftKey ||
                  event.altKey
                )
                  return
                event.preventDefault()
                onSelect(null)
                onNavigate('Card requests')
              }}
            />
          }
        />
      )}
      <div
        role="tablist"
        aria-label="Cards"
        className="flex gap-7 overflow-x-auto border-b border-[var(--color-border-neutral)]"
      >
        {tabs.map((tab, index) => (
          <a
            key={tab.nav}
            id={`cards-workspace-tab-${index}`}
            href={tab.href}
            role="tab"
            aria-selected={selected === index}
            aria-controls="cards-workspace-panel"
            tabIndex={selected === index ? 0 : -1}
            className={`flex shrink-0 items-center gap-2 border-b-2 pb-4! pt-2! text-sm font-semibold no-underline! focus-visible:outline-2 focus-visible:outline-offset-[-2px] ${selected === index ? 'border-[var(--color-interactive-primary)] text-[var(--color-interactive-primary)]!' : 'border-transparent text-[var(--color-content-secondary)]! hover:text-[var(--color-content-primary)]!'}`}
            onClick={(event) => {
              if (
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
              )
                return
              event.preventDefault()
              onSelect(null)
              onNavigate(tab.nav)
            }}
            onKeyDown={(event) => {
              const next =
                event.key === 'Home'
                  ? 0
                  : event.key === 'End'
                    ? tabs.length - 1
                    : event.key === 'ArrowRight'
                      ? (index + 1) % tabs.length
                      : event.key === 'ArrowLeft'
                        ? (index + tabs.length - 1) % tabs.length
                        : -1
              if (next < 0) return
              event.preventDefault()
              onSelect(null)
              onNavigate(tabs[next].nav)
              document.getElementById(`cards-workspace-tab-${next}`)?.focus()
            }}
          >
            {tab.label}
          </a>
        ))}
      </div>
      <div
        id="cards-workspace-panel"
        role="tabpanel"
        aria-labelledby={`cards-workspace-tab-${selected}`}
        className="min-w-0 pt-6"
      >
        {tabs[selected].description && (
          <p className="m-0! mb-6! text-sm text-[var(--color-content-secondary)]">
            {tabs[selected].description}
          </p>
        )}
        {selected === 0 && children}
        {selected === 1 && subscriptionCardsContent}
      </div>
    </div>
  )
}
