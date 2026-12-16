import { Progress } from '@transferwise/components';
import { isCardLimitReached, isCardLimitWarning } from '@shared/data/card-details';
import { formatCardMoney } from '@shared/data/credit-account';
import './CardLimitProgress.css';

export function CardLimitProgress({ id, spent, limit, currency = 'GBP' }: { id: string; spent: number; limit: number; currency?: string }) {
  const limitReached = isCardLimitReached(spent, limit);
  const warning = isCardLimitWarning(spent, limit);
  const state = limitReached ? 'alert' : warning ? 'warning' : undefined;
  return (
    <>
      <label className="sr-only" htmlFor={id}>
        {formatCardMoney(spent, currency)} spent of {formatCardMoney(limit, currency)} monthly limit
        {limitReached ? ' — limit reached, spending blocked' : warning ? ' — nearing limit' : ''}
      </label>
      <Progress
        id={id}
        className={`card-limit-progress${state ? ` card-limit-progress--${state}` : ''}`}
        progress={{ value: Math.max(0, spent), max: Math.max(1, limit) }}
      />
    </>
  );
}
