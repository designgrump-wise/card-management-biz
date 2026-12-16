import { CardWidget, ListItem } from '@transferwise/components'
import { BarChart, Lock } from '@transferwise/icons'
import type { CardDetail } from '@shared/data/card-details'
import {
  budgetForCard,
  cardPolicy,
  type CardBudget,
  type SpendingSelection,
} from '../data/card-spending'

export function CardSpendingLinks({
  card,
  onOpen,
  budgets,
}: {
  card: CardDetail
  onOpen: (selection: SpendingSelection) => void
  budgets?: CardBudget[]
}) {
  const originalBudget = budgetForCard(card)
  const budget = budgets?.find((item) => item.id === originalBudget.id) ?? originalBudget
  return (
    <CardWidget
      as="section"
      header={{ title: 'Card spending', as: 'h2' }}
      aria-label="Card spending"
    >
      {[
        {
          type: 'budget' as const,
          id: budget.id,
          label: 'Category',
          name: budget.name,
          icon: <BarChart size={24} />,
        },
        {
          type: 'policy' as const,
          id: cardPolicy.id,
          label: 'Policy',
          name: cardPolicy.name,
          icon: <Lock size={24} />,
        },
      ].map((item) => (
        <ListItem
          key={item.type}
          as="div"
          inverted
          title={item.name}
          subtitle={item.label}
          media={<ListItem.AvatarView size={32}>{item.icon}</ListItem.AvatarView>}
          control={
            <ListItem.Navigation
              href={`/cards/${item.type === 'budget' ? 'budgets' : 'policies'}`}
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
                onOpen({ type: item.type, id: item.id })
              }}
            />
          }
        />
      ))}
    </CardWidget>
  )
}
