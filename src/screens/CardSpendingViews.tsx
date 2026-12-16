import { useState, type FormEvent, type ReactNode } from 'react'
import { Button, Input, Modal, Table, Tag } from '@transferwise/components'
import { ArrowLeft, CardWise, ChevronRight, Lock, Plus } from '@transferwise/icons'
import type { CardDetail } from '@shared/data/card-details'
import { formatCardMoney } from '@shared/data/credit-account'
import {
  budgetIdForCard,
  cardPolicy,
  type CardBudget,
  type SpendingSelection,
} from '../data/card-spending'
import { CardholderAvatar } from '../components/CardholderAvatar'

const secondary = 'text-[var(--color-content-secondary)]'

function AssociatedCards({
  cards,
  onOpenCard,
}: {
  cards: CardDetail[]
  onOpenCard: (id: string) => void
}) {
  return (
    <section className="mt-8" aria-label="Associated cards">
      <h3 className="np-text-title-subsection m-0!">
        Associated cards <span className={secondary}>({cards.length})</span>
      </h3>
      <p className={`mt-2! mb-5! text-sm ${secondary}`}>
        Open a card to see its details and spending controls.
      </p>
      {cards.length ? (
        <div className="divide-y divide-[var(--color-border-neutral)]">
          {cards.map((card) => (
            <a
              key={card.id}
              href={`/cards/${card.id}`}
              className="flex items-center gap-3 rounded-xl py-4! text-[var(--color-content-primary)]! no-underline! hover:bg-[var(--color-background-neutral)]"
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
                onOpenCard(card.id)
              }}
            >
              <CardholderAvatar
                size={40}
                profileName={card.holder ?? 'Business card'}
                imgSrc={card.holderImage}
              />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">
                  {card.title}
                  {card.lastFour ? ` · •••• ${card.lastFour}` : ''}
                </span>
                <span className={`mt-1 block text-xs ${secondary}`}>
                  {card.holder ?? 'Business card'} ·{' '}
                  {card.type === 'physical' ? 'Physical' : 'Digital'}
                </span>
              </span>
              <ChevronRight size={24} />
            </a>
          ))}
        </div>
      ) : (
        <p className={`rounded-2xl bg-[var(--color-background-neutral)] p-6 ${secondary}`}>
          No cards use this category yet.
        </p>
      )}
    </section>
  )
}

export function CardSpendingViews({
  view,
  cards,
  budgets,
  onBudgetsChange,
  selection,
  onSelect,
  onOpenCard,
  policyRules,
  editingPolicy,
}: {
  view: 'budgets' | 'policies'
  cards: CardDetail[]
  budgets: CardBudget[]
  onBudgetsChange: (budgets: CardBudget[]) => void
  selection: SpendingSelection
  onSelect: (selection: SpendingSelection) => void
  onOpenCard: (id: string) => void
  policyRules: ReactNode
  editingPolicy: boolean
}) {
  const [editor, setEditor] = useState<'create' | 'edit' | null>(null)
  const [name, setName] = useState('')
  const [limit, setLimit] = useState('')
  const [currency, setCurrency] = useState<'GBP' | 'USD'>('GBP')
  const [notice, setNotice] = useState('')
  const selectedBudget =
    selection?.type === 'budget' ? budgets.find((item) => item.id === selection.id) : undefined
  const policySelected = view === 'policies' && selection?.type === 'policy'
  const associated =
    view === 'policies'
      ? cards
      : cards.filter((card) => budgetIdForCard(card) === selectedBudget?.id)
  const spent = (items: CardDetail[]) => items.reduce((total, card) => total + card.spent, 0)
  const openEditor = (mode: 'create' | 'edit') => {
    setName(mode === 'edit' ? selectedBudget!.name : '')
    setLimit(mode === 'edit' ? String(selectedBudget!.limit) : '')
    setCurrency(mode === 'edit' ? selectedBudget!.currency : 'GBP')
    setEditor(mode)
  }
  const saveBudget = (event: FormEvent) => {
    event.preventDefault()
    const amount = Number(limit)
    if (!name.trim() || !Number.isFinite(amount) || amount <= 0) return
    if (editor === 'edit' && selectedBudget) {
      onBudgetsChange(
        budgets.map((item) =>
          item.id === selectedBudget.id ? { ...item, name: name.trim(), limit: amount } : item,
        ),
      )
    } else {
      const budget = {
        id: `sample-${Date.now()}`,
        name: name.trim(),
        limit: amount,
        currency,
        description: 'A monthly spending category for business cards.',
      }
      onBudgetsChange([...budgets, budget])
      onSelect({ type: 'budget', id: budget.id })
    }
    setNotice('Category saved for this prototype session.')
    setEditor(null)
  }

  return (
    <div className="min-w-0">
      {!editingPolicy && <p className={`m-0! mb-6! text-xs ${secondary}`}>
        Sample card-spending setup · Changes in this concept aren’t saved to your business.
      </p>}
      {selectedBudget || policySelected ? (
        <>
          {!editingPolicy && <Button
            v2
            size="sm"
            priority="tertiary"
            addonStart={{ type: 'icon', value: <ArrowLeft size={16} /> }}
            onClick={() => onSelect(null)}
          >
            All {view === 'budgets' ? 'categories' : view}
          </Button>}
          {!editingPolicy && <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="np-text-title-section m-0!">
                {selectedBudget?.name ?? cardPolicy.name}
              </h2>
              <p className={`mt-2! mb-0! ${secondary}`}>
                {selectedBudget?.description ?? cardPolicy.description}
              </p>
            </div>
            {selectedBudget && (
              <Button v2 size="sm" priority="secondary-neutral" onClick={() => openEditor('edit')}>
                Edit category
              </Button>
            )}
            {policySelected && <Tag label="Applies to all cards" sentiment="neutral" />}
          </div>}
          {selectedBudget && (
            <section
              className="mt-6 rounded-2xl bg-[var(--color-background-neutral)] p-6"
              aria-label="Monthly category usage"
            >
              <p className={`m-0! text-sm ${secondary}`}>Card spending this month</p>
              <p className="np-text-title-section mt-2! mb-4!">
                {formatCardMoney(spent(associated), selectedBudget.currency)}{' '}
                <span className={`text-base font-normal ${secondary}`}>
                  of {formatCardMoney(selectedBudget.limit, selectedBudget.currency)}
                </span>
              </p>
              <progress
                className="h-2 w-full overflow-hidden rounded-full accent-[var(--color-interactive-primary)]"
                aria-label="Category limit used"
                max={selectedBudget.limit}
                value={Math.min(spent(associated), selectedBudget.limit)}
              />
              <p className={`mt-3! mb-0! text-sm ${secondary}`}>
                {formatCardMoney(
                  Math.max(0, selectedBudget.limit - spent(associated)),
                  selectedBudget.currency,
                )}{' '}
                remaining · Resets monthly
              </p>
            </section>
          )}
          {policySelected && (
            <div className={editingPolicy ? undefined : 'mt-6'}>
              {policyRules}
            </div>
          )}
          {!editingPolicy && <AssociatedCards cards={associated} onOpenCard={onOpenCard} />}
        </>
      ) : (
        <>
          <header className="mb-7 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="np-text-title-subsection m-0!">
                {view === 'budgets' ? 'Card-spending categories' : 'Card-spending policies'}
              </h2>
              <p className={`mt-2! mb-0! ${secondary}`}>
                {view === 'budgets'
                  ? 'Group card spending into categories, set monthly limits and see the cards that use them.'
                  : 'Set business-wide rules and see which cards they apply to.'}
              </p>
            </div>
            {view === 'budgets' && (
              <Button
                v2
                size="sm"
                priority="primary"
                addonStart={{ type: 'icon', value: <Plus size={16} /> }}
                onClick={() => openEditor('create')}
              >
                Create category
              </Button>
            )}
          </header>
          {view === 'budgets' ? (
            <div className="overflow-x-auto">
              <Table
                fullWidth
                className="min-w-[680px]"
                data={{
                  headers: [
                    { header: 'Category' },
                    { header: 'Spent this month' },
                    { header: 'Monthly category limit' },
                    { header: 'Cards' },
                    { header: '' },
                  ],
                  rows: budgets.map((budget) => {
                    const linkedCards = cards.filter((card) => budgetIdForCard(card) === budget.id)
                    const used = spent(linkedCards)
                    return {
                      id: budget.id,
                      cells: [
                        {
                          children: (
                            <span className="py-4 text-sm font-semibold">{budget.name}</span>
                          ),
                        },
                        {
                          children: (
                            <div className="min-w-28 py-4">
                              <span className="mb-2 block text-sm">
                                {formatCardMoney(used, budget.currency)}
                              </span>
                              <progress
                                className="h-1.5 w-full accent-[var(--color-interactive-primary)]"
                                aria-label={`${budget.name} category limit used`}
                                max={budget.limit}
                                value={Math.min(used, budget.limit)}
                              />
                            </div>
                          ),
                        },
                        {
                          children: (
                            <span className="text-sm">
                              {formatCardMoney(budget.limit, budget.currency)}
                            </span>
                          ),
                        },
                        {
                          children: (
                            <span className="flex items-center gap-2 text-sm">
                              <CardWise size={16} />
                              {linkedCards.length}
                            </span>
                          ),
                        },
                        {
                          children: (
                            <Button
                              v2
                              size="sm"
                              priority="tertiary"
                              aria-label={`View ${budget.name} category`}
                              onClick={() => onSelect({ type: 'budget', id: budget.id })}
                            >
                              View category
                            </Button>
                          ),
                        },
                      ],
                    }
                  }),
                }}
              />
            </div>
          ) : (
            <button
              type="button"
              className="flex w-full items-center gap-4 rounded-2xl border! border-solid! border-[var(--color-border-neutral)]! bg-transparent p-6! text-left hover:bg-[var(--color-background-neutral)]"
              onClick={() => onSelect({ type: 'policy', id: cardPolicy.id })}
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[var(--color-background-neutral)]">
                <Lock size={24} />
              </span>
              <span className="flex-1">
                <span className="block font-semibold">{cardPolicy.name}</span>
                <span className={`mt-1 block text-sm ${secondary}`}>
                  Receipt requirements, spend controls and automatic card locking
                </span>
                <span className={`mt-3 block text-xs ${secondary}`}>
                  {cards.length} associated cards · Business-wide
                </span>
              </span>
              <ChevronRight size={24} />
            </button>
          )}
        </>
      )}
      <p role="status" className={`mt-4 text-sm ${secondary}`}>
        {notice}
      </p>
      <Modal
        open={editor !== null}
        title={editor === 'edit' ? 'Edit card-spending category' : 'Create card-spending category'}
        onClose={() => setEditor(null)}
        body={
          <form onSubmit={saveBudget} className="flex flex-col gap-5">
            <p className={`m-0! text-sm ${secondary}`}>
              Categories group card spending with monthly limits. This sample is kept for your current prototype
              session.
            </p>
            <label className="flex flex-col gap-2 text-sm font-semibold" htmlFor="budget-name">
              Category name
              <Input
                id="budget-name"
                required
                maxLength={60}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="For example, team travel"
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-semibold" htmlFor="budget-limit">
              Monthly category limit ({currency})
              <Input
                id="budget-limit"
                required
                type="number"
                min={1}
                max={10000000}
                step="0.01"
                value={limit}
                onChange={(event) => setLimit(event.target.value)}
              />
            </label>
            <div className="flex justify-end gap-3">
              <Button v2 size="sm" priority="secondary-neutral" onClick={() => setEditor(null)}>
                Cancel
              </Button>
              <Button v2 size="sm" priority="primary" type="submit">
                {editor === 'edit' ? 'Save changes' : 'Create category'}
              </Button>
            </div>
          </form>
        }
      />
    </div>
  )
}
