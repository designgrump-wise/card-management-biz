import type { ReactNode } from 'react'
import { CardWidget } from '@transferwise/components'

export function OrderCardSection({
  titleId,
  title,
  action,
  className,
  children,
}: {
  titleId: string
  title: string
  action?: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <CardWidget
      as="section"
      spotlight="active"
      aria-labelledby={titleId}
      className={className}
      header={{
        as: 'h2',
        title: <span id={titleId}>{title}</span>,
        action,
      }}
    >
      {children}
    </CardWidget>
  )
}
