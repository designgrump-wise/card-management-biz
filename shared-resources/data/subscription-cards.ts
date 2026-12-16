export type SubscriptionCard = {
  id: string;
  detailId: string;
  name: string;
  lastFour: string;
  merchant: string;
  monthlyLimit: number;
  spent: number;
  paymentDueThisWeek?: boolean;
};

export const subscriptionCards: SubscriptionCard[] = [
  {
    id: 'password-manager',
    detailId: '65000001',
    name: 'Password manager',
    lastFour: '1234',
    merchant: '1Password',
    monthlyLimit: 150,
    spent: 130.42,
    paymentDueThisWeek: true,
  },
  {
    id: 'aws',
    detailId: '65000002',
    name: 'AWS',
    lastFour: '5678',
    merchant: 'Amazon',
    monthlyLimit: 2500,
    spent: 1842.67,
    paymentDueThisWeek: true,
  },
];
