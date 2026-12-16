import { CalendarReload, FastFlag } from '@transferwise/icons'
import './SubscriptionCardArtwork.css'

type SubscriptionCardProps = {
  size?: 'large' | 'medium' | 'small'
  merchant?: string
}

export function SubscriptionCardArtwork({ size = 'large', merchant }: SubscriptionCardProps) {
  return (
    <span
      className={`subscription-card-art subscription-card-art--${size}`}
      role="img"
      aria-label={merchant ? `Wise subscription card locked to ${merchant}` : 'Wise subscription card'}
      data-subscription-card-size={size}
    >
      {size !== 'small' && (
        <span className="subscription-card-art__calendar" aria-hidden="true">
          <CalendarReload size={24} />
        </span>
      )}
      {size === 'large' && <span className="subscription-card-art__label">Subscription</span>}
      {size === 'medium' && (
        <span className="subscription-card-art__flag" aria-hidden="true">
          <FastFlag size={16} />
        </span>
      )}
    </span>
  )
}
