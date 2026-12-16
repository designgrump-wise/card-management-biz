import type { ReactNode } from 'react';
import { Display, Typography } from '@transferwise/components';
import './EmptyState.css';

/**
 * The centred whole-page surface a tab draws when it has nothing to list.
 *
 * One component for three pages because the reference draws them the same way
 * (`Downloads/Send only/Screenshot 2026-09-30 at 07.50.01.png` for Cards,
 * `…07.50.10.png` for Transactions, `…07.50.32.png` for Recipients): an illustration,
 * an optional heading in Wise Sans display caps, optional body copy, optional rows,
 * then an optional full-width action.
 *
 * The heading is uppercased in CSS rather than shouted in the translation catalogue,
 * so a translator still writes a sentence and every language gets the same treatment.
 */
export function EmptyState({
  illustration,
  heading,
  body,
  children,
  action,
  headingType = Typography.DISPLAY_MEDIUM,
  bodyType = 'large',
  className,
}: {
  illustration?: ReactNode;
  heading?: string;
  /**
   * Neptune Display size. Prod's Cards upsell sets the heading in display-medium (474×88,
   * two 44px lines) and Recipients' empty state in display-small
   * (`recipients-page/.../EmptyState.tsx`: `<Display type="display-small">`).
   */
  headingType?: typeof Typography.DISPLAY_MEDIUM | typeof Typography.DISPLAY_SMALL;
  body?: string;
  /** The body's Neptune text class: `np-text-body-large` (default) or `np-text-body-default`. */
  bodyType?: 'large' | 'default';
  /** Rows between the copy and the action. */
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`empty-state${className ? ` ${className}` : ''}`}>
      {illustration && <div className="empty-state__illustration">{illustration}</div>}
      {/* Neptune's Display renders an h1, as prod's does on both pages (snapshot: heading level=1). */}
      {heading && <Display type={headingType} className="empty-state__heading">{heading}</Display>}
      {body && <p className={`np-text-body-${bodyType} empty-state__body`}>{body}</p>}
      {children && <div className="empty-state__rows">{children}</div>}
      {action && <div className="empty-state__action">{action}</div>}
    </div>
  );
}
