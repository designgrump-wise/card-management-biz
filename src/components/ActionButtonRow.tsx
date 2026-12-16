import { Button } from '@transferwise/components';
import type { AccountType } from '@shared/data/account-registry';
import { useLanguage } from '../context/Language';
import { useShimmer } from '../context/Shimmer';
import { ShimmerActionButtonRow } from './ActionButtonRow.shimmer';
import { GetPaidDropdown } from './GetPaidDropdown';
import './ActionButtonRow.css';

export function ActionButtonRow({ accountType = 'personal', onAddMoney, onSend, onRequest, onPaymentLink }: { accountType?: AccountType; onAddMoney?: () => void; onSend?: () => void; onRequest?: () => void; onPaymentLink?: () => void } = {}) {
  const { t } = useLanguage();
  const { shimmerMode } = useShimmer();

  if (shimmerMode) return (
    <div className="action-button-row">
      <div className="action-button-row__scroll">
        <ShimmerActionButtonRow />
      </div>
    </div>
  );

  const isBusiness = accountType === 'business';

  return (
    <div className="action-button-row">
      <div className="action-button-row__scroll">
        <Button v2 size="md" priority="primary" onClick={onSend}>{t('common.send')}</Button>
        <Button v2 size="md" priority="secondary" onClick={onAddMoney}>{t('common.addMoney')}</Button>
        {/* Consumers request straight from the button; only Get paid has a menu. */}
        {isBusiness ? (
          <GetPaidDropdown size="md" onPaymentLink={onPaymentLink} />
        ) : (
          <Button v2 size="md" priority="secondary" onClick={onRequest}>{t('common.request')}</Button>
        )}
        {!isBusiness && (
          <Button v2 size="md" priority="secondary">{t('actions.upload')}</Button>
        )}
        {isBusiness && (
          <Button v2 size="md" priority="secondary">{t('actions.payInvoice')}</Button>
        )}
      </div>
    </div>
  );
}
