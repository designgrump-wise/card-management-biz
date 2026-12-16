import type { CardRequest } from '@/lib/card-request-types'
import type { CardRequestWithIdentity } from './card-request-types'
import type { RequestStatus } from './card-request-options'

export type RequestFilter = RequestStatus | 'all'
export type RequestQueue = {
  docs: CardRequestWithIdentity[]
  totalDocs: number
  totalPages: number
  counts: Record<RequestStatus, number>
  source: 'prototype' | 'cms'
}
export type RequestReviewInput = Pick<
  CardRequest,
  | 'id'
  | 'updatedAt'
  | 'cardName'
  | 'cardType'
  | 'accountName'
  | 'currency'
  | 'monthlyLimit'
  | 'onlinePayments'
  | 'cashWithdrawals'
> & {
  action: 'save' | 'approve' | 'reject'
  rejectionReason: string
}

// CMS records are the only source of people and requests. Only review/setup
// changes are local to this browser; a full reload discards them.
let requests: CardRequestWithIdentity[] = []
const edits = new Map<
  CardRequest['id'],
  {
    baseUpdatedAt: string
    data: Partial<CardRequest>
  }
>()

export function buildRequestQueue(
  documents: CardRequestWithIdentity[],
  filter: RequestFilter,
  search = '',
  page = 1,
  source: RequestQueue['source'] = 'prototype',
): RequestQueue {
  const query = search.trim().toLowerCase()
  const matching = documents.filter(
    (request) =>
      (filter === 'all' || request.status === filter) &&
      (!query ||
        [request.applicantName, request.applicantEmail, request.cardName].some((value) =>
          value.toLowerCase().includes(query),
        )),
  )
  matching.sort((a, b) =>
    filter === 'pending'
      ? Date.parse(a.createdAt) - Date.parse(b.createdAt)
      : Date.parse(b.updatedAt) - Date.parse(a.updatedAt),
  )
  return {
    docs: matching.slice((page - 1) * 20, page * 20).map((request) => ({ ...request })),
    totalDocs: matching.length,
    totalPages: Math.max(1, Math.ceil(matching.length / 20)),
    counts: {
      pending: documents.filter((request) => request.status === 'pending').length,
      approved: documents.filter((request) => request.status === 'approved').length,
      rejected: documents.filter((request) => request.status === 'rejected').length,
    },
    source,
  }
}

export function getPrototypeRequestQueue(
  documents: CardRequestWithIdentity[],
  filter: RequestFilter,
  search = '',
  page = 1,
): RequestQueue {
  requests = documents.map((document) => {
    const edit = edits.get(document.id)
    if (edit && edit.baseUpdatedAt === document.updatedAt) {
      // Never cache or override the directory's current name or portrait.
      return { ...document, ...edit.data }
    }
    edits.delete(document.id)
    return { ...document }
  })
  for (const id of edits.keys()) {
    if (!documents.some((document) => document.id === id)) edits.delete(id)
  }
  return buildRequestQueue(requests, filter, search, page)
}

export function reviewPrototypeRequest(input: RequestReviewInput) {
  const request = requests.find((item) => item.id === input.id)
  if (!request || request.status !== 'pending' || request.updatedAt !== input.updatedAt) {
    return { ok: false, error: 'conflict' } as const
  }
  const reason = input.rejectionReason.trim()
  if (input.action === 'reject' && (!reason || reason.length > 500)) {
    return { ok: false, error: 'reasonRequired' } as const
  }
  if (
    input.cardName.trim().length < 2 ||
    input.cardName.trim().length > 60 ||
    !Number.isFinite(input.monthlyLimit) ||
    input.monthlyLimit < 1 ||
    input.monthlyLimit > 1000000 ||
    (input.cardType === 'digital' && input.cashWithdrawals)
  ) {
    return { ok: false, error: 'invalidSetup' } as const
  }
  const updatedAt = new Date(Math.max(Date.now(), Date.parse(request.updatedAt) + 1)).toISOString()
  const data: Partial<CardRequest> = {
    cardName: input.cardName.trim(),
    cardType: input.cardType,
    accountName: input.accountName,
    currency: input.currency,
    monthlyLimit: input.monthlyLimit,
    onlinePayments: input.onlinePayments,
    cashWithdrawals: input.cashWithdrawals,
    updatedAt,
    status:
      input.action === 'approve' ? 'approved' : input.action === 'reject' ? 'rejected' : 'pending',
    rejectionReason: input.action === 'reject' ? reason : null,
    reviewedAt: input.action === 'save' ? null : updatedAt,
    reviewedBy: input.action === 'save' ? null : 'Business admin',
  }
  edits.set(request.id, {
    baseUpdatedAt: edits.get(request.id)?.baseUpdatedAt ?? request.updatedAt,
    data,
  })
  Object.assign(request, data)
  return { ok: true } as const
}
