import { type ReactNode } from 'react';
import { ListItem } from '@transferwise/components';
import { useShimmer } from '../context/Shimmer';
import { ShimmerActivitySummary } from './Shimmer';
import type { Transaction } from '@shared/data/transactions';
import { useTransactionActivity } from '../context/TransactionActivity';
import { TransactionAvatarContent } from './TransactionAvatarContent';

type Props = {
  transaction?: Transaction;
  icon?: ReactNode;
  imgSrc?: string;
  name: string;
  subtitle?: string;
  amount: string;
  amountSub?: string;
  isPositive?: boolean;
};

export function ActivitySummary({ transaction, imgSrc, name, subtitle, amount, amountSub, isPositive }: Props) {
  const { shimmerMode } = useShimmer();
  const { openTransaction } = useTransactionActivity();

  if (shimmerMode) return <ShimmerActivitySummary />;

  return (
    <ListItem
      title={name}
      subtitle={subtitle}
      media={
        <ListItem.AvatarView size={48} style={{ backgroundColor: 'var(--color-background-neutral)', border: 'none' }}>
          <TransactionAvatarContent merchant={name} logo={imgSrc} />
        </ListItem.AvatarView>
      }
      valueTitle={
        isPositive ? (
          <span style={{ color: 'var(--color-sentiment-positive)' }}>{amount}</span>
        ) : (
          amount
        )
      }
      valueSubtitle={amountSub}
      control={transaction ? <ListItem.Navigation onClick={() => openTransaction(transaction)} /> : undefined}
    />
  );
}
