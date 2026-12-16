import { IconButton } from '@transferwise/components';
import { BarChart, Eye, EyeShut } from '@transferwise/icons';
import { useLanguage } from '../context/Language';
import { useShimmer } from '../context/Shimmer';
import { ShimmerTotalBalanceHeader } from './TotalBalanceHeader.shimmer';
import './TotalBalanceHeader.css';

export function TotalBalanceHeader({ amount, currency, onInsightsClick, variant = 'personal', balanceHidden = false, onToggleBalance }: { amount: string; currency: string; onInsightsClick?: () => void; variant?: 'personal' | 'business'; balanceHidden?: boolean; onToggleBalance?: () => void }) {
  const { t } = useLanguage();
  const { shimmerMode } = useShimmer();

  if (shimmerMode) return (
    <div className="total-balance-header">
      <ShimmerTotalBalanceHeader />
    </div>
  );

  return (
    <div className="total-balance-header">
      <div className="np-text-body-large" style={{ marginBottom: 0 }}>{t('balance.totalBalance')}</div>
      <div className="total-balance-header__amount">
        <h2 className="np-text-title-subsection" style={{ margin: 0 }}>
          {balanceHidden ? '****' : amount} {currency}
        </h2>
        {onToggleBalance && (
          <IconButton
            size={32}
            priority="tertiary"
            aria-label={balanceHidden ? t('balance.showBalance') : t('balance.hideBalance')}
            onClick={onToggleBalance}
          >
            {balanceHidden ? <Eye size={16} /> : <EyeShut size={16} />}
          </IconButton>
        )}
        {variant !== 'business' && (
          <IconButton
            size={32}
            priority="tertiary"
            aria-label={t('balance.balanceBreakdown')}
            onClick={onInsightsClick}
          >
            <BarChart size={16} />
          </IconButton>
        )}
      </div>
    </div>
  );
}
