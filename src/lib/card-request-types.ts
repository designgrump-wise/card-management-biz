export interface CardRequest {
  id: string;
  applicantName: string;
  applicantEmail: string;
  department?: string | null;
  purpose: string;
  cardName: string;
  cardType: 'digital' | 'physical';
  accountName: 'Current account' | 'Travel' | 'Design ops' | 'Engineering';
  currency: 'GBP' | 'EUR' | 'USD';
  monthlyLimit: number;
  onlinePayments?: boolean | null;
  cashWithdrawals?: boolean | null;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string | null;
  reviewedAt?: string | null;
  reviewedBy?: string | null;
  updatedAt: string;
  createdAt: string;
}

export type CardRequestWithIdentity = CardRequest & {
  applicantAvatarUrl: string | null;
};
