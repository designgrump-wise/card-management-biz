export const requestCurrencies = ['GBP', 'EUR', 'USD'] as const
export const requestAccounts = ['Current account', 'Travel', 'Design ops', 'Engineering'] as const
export const requestStatuses = ['pending', 'approved', 'rejected'] as const

export type RequestStatus = typeof requestStatuses[number]
