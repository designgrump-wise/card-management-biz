'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  Button,
  Checkbox,
  IconButton,
  Input,
  Modal,
  SearchInput,
  SelectInput,
  Size,
  Table,
  Tag,
  TextArea,
} from '@transferwise/components'
import { CardWise, Check, ChevronRight, RequestReceive } from '@transferwise/icons'
import type { CardRequest, CardRequestWithIdentity } from '@/lib/card-request-types'
import { EmptyState } from '../components/EmptyState'
import { CardholderAvatar } from '../components/CardholderAvatar'
import { LoadingSkeleton } from '../components/LoadingSkeleton'
import { requestAccounts, requestCurrencies, type RequestStatus } from '@/lib/card-request-options'
import { loadCardRequestQueue } from '@/lib/card-request-client'
import {
  reviewPrototypeRequest,
  type RequestFilter,
  type RequestQueue,
} from '@/lib/prototype-card-requests'
import { useLanguage } from '../context/Language'
import type { TranslationKey } from '../translations/en'

const filters: RequestFilter[] = ['pending', 'approved', 'rejected', 'all']
const secondary = 'text-[var(--color-content-secondary)]'
const border = 'border-[var(--color-border-neutral)]'

function RequestStatusTag({ status }: { status: RequestStatus }) {
  const { t } = useLanguage()
  return (
    <Tag
      size="large"
      sentiment={status === 'approved' ? 'success' : status === 'rejected' ? 'negative' : 'neutral'}
      label={t(`requests.${status}`)}
    />
  )
}

function RequestReview({
  request,
  onClose,
  onSuccess,
}: {
  request: CardRequestWithIdentity
  onClose: () => void
  onSuccess: (action: string) => void
}) {
  const { t, language } = useLanguage()
  const form = useRef<HTMLFormElement>(null)
  const [editing, setEditing] = useState(false)
  const [stage, setStage] = useState<'review' | 'approve' | 'reject'>('review')
  const [draft, setDraft] = useState({
    cardName: request.cardName,
    cardType: request.cardType,
    accountName: request.accountName,
    currency: request.currency,
    monthlyLimit: String(request.monthlyLimit),
    onlinePayments: Boolean(request.onlinePayments),
    cashWithdrawals: Boolean(request.cashWithdrawals),
  })
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const writable = request.status === 'pending'
  const money = new Intl.NumberFormat(language, {
    style: 'currency',
    currency: draft.currency,
  }).format(Number(draft.monthlyLimit))
  const accountLabel = (value: string) => t(`requests.account.${value}` as TranslationKey)

  const submit = (action: 'save' | 'approve' | 'reject') => {
    if (!form.current?.reportValidity()) return
    setError('')
    try {
      const input = {
        id: request.id,
        updatedAt: request.updatedAt,
        action,
        ...draft,
        monthlyLimit: Number(draft.monthlyLimit),
        rejectionReason: reason,
      }
      const result = reviewPrototypeRequest(input)
      if (!result.ok) {
        const known = ['invalid', 'invalidSetup', 'reasonRequired', 'conflict', 'saveFailed']
        setError(
          t(
            `requests.error.${known.includes(result.error) ? result.error : 'saveFailed'}` as TranslationKey,
          ),
        )
        return
      }
      onSuccess(action)
    } catch {
      setError(t('requests.error.saveFailed'))
    }
  }
  const detail = (label: string, value: string) => (
    <div className={`flex justify-between gap-6 border-b ${border} py-3 last:border-0`}>
      <dt className={secondary}>{label}</dt>
      <dd className="m-0 text-right font-semibold">{value}</dd>
    </div>
  )
  const cancelEdit = () => {
    setDraft({
      cardName: request.cardName,
      cardType: request.cardType,
      accountName: request.accountName,
      currency: request.currency,
      monthlyLimit: String(request.monthlyLimit),
      onlinePayments: Boolean(request.onlinePayments),
      cashWithdrawals: Boolean(request.cashWithdrawals),
    })
    setEditing(false)
    setError('')
  }

  return (
    <Modal
      open
      size="lg"
      title={t(
        stage === 'approve'
          ? 'requests.approveTitle'
          : stage === 'reject'
            ? 'requests.rejectTitle'
            : 'requests.reviewTitle',
      )}
      onClose={onClose}
      disableDimmerClickToClose
      body={
        <form
          ref={form}
          onSubmit={(event: FormEvent) => {
            event.preventDefault()
            submit(editing ? 'save' : stage === 'reject' ? 'reject' : 'approve')
          }}
          className="flex flex-col gap-6"
        >
          <div className="flex items-center gap-4">
            <CardholderAvatar
              size={56}
              profileName={request.applicantName}
              imgSrc={request.applicantAvatarUrl}
            />
            <div className="min-w-0 flex-1">
              <h3 className="np-text-title-subsection m-0">{request.applicantName}</h3>
              <p className={`m-0 mt-1 break-all text-sm ${secondary}`}>{request.applicantEmail}</p>
              {request.department && (
                <p className={`m-0 mt-1 text-sm ${secondary}`}>{request.department}</p>
              )}
            </div>
            <RequestStatusTag status={request.status} />
          </div>

          {stage !== 'review' ? (
            <>
              <p className={`m-0 ${secondary}`}>
                {t(
                  stage === 'approve'
                    ? 'requests.approveDescription'
                    : 'requests.rejectDescription',
                  { name: request.applicantName },
                )}
              </p>
              <div className={`rounded-2xl border ${border} px-5 py-1`}>
                <dl className="m-0">
                  {detail(t('requests.cardName'), draft.cardName)}
                  {detail(t('requests.monthlyLimit'), money)}
                  {detail(t('requests.account'), accountLabel(draft.accountName))}
                </dl>
              </div>
              {stage === 'reject' && (
                <label
                  className="flex flex-col gap-2 text-sm font-semibold"
                  htmlFor="request-rejection"
                >
                  {t('requests.rejectionReason')}
                  <TextArea
                    id="request-rejection"
                    required
                    maxLength={500}
                    rows={4}
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    placeholder={t('requests.reasonPlaceholder')}
                  />
                  <span className={`font-normal ${secondary}`}>{t('requests.reasonHint')}</span>
                </label>
              )}
              <p className={`m-0 text-sm ${secondary}`}>{t('requests.decisionNote')}</p>
            </>
          ) : (
            <>
              <section className="rounded-2xl bg-[var(--color-background-neutral)] p-5">
                <h4 className="m-0 mb-2 text-sm font-semibold">{t('requests.purpose')}</h4>
                <p className="m-0 whitespace-pre-wrap text-sm leading-6">{request.purpose}</p>
                <p className={`m-0 mt-3 text-xs ${secondary}`}>
                  {t('requests.requestedOn', {
                    date: new Intl.DateTimeFormat(language, { dateStyle: 'long' }).format(
                      new Date(request.createdAt),
                    ),
                  })}
                </p>
              </section>
              <section>
                <div className={`mb-1 flex items-center justify-between border-b ${border} pb-3`}>
                  <h4 className="np-text-title-group m-0">{t('requests.cardSetup')}</h4>
                  {writable && !editing && (
                    <Button v2 size="sm" priority="tertiary" onClick={() => setEditing(true)}>
                      {t('requests.edit')}
                    </Button>
                  )}
                </div>
                {editing ? (
                  <fieldset
                    className="m-0 grid grid-cols-1 gap-4 border-0 p-0 pt-4 sm:grid-cols-2"
                  >
                    <label
                      htmlFor="request-card-name"
                      className="flex flex-col gap-2 text-sm font-semibold sm:col-span-2"
                    >
                      {t('requests.cardName')}
                      <Input
                        id="request-card-name"
                        required
                        minLength={2}
                        maxLength={60}
                        value={draft.cardName}
                        onChange={(event) => setDraft({ ...draft, cardName: event.target.value })}
                      />
                    </label>
                    <div className="flex flex-col gap-2 text-sm font-semibold">
                      <label htmlFor="request-card-type">{t('requests.cardType')}</label>
                      <SelectInput
                        id="request-card-type"
                        value={draft.cardType}
                        items={['digital', 'physical'].map((value) => ({
                          type: 'option' as const,
                          value,
                        }))}
                        renderValue={(value) => t(`requests.${value}` as TranslationKey)}
                        onChange={(value) =>
                          setDraft({
                            ...draft,
                            cardType: value as CardRequest['cardType'],
                            cashWithdrawals: value === 'digital' ? false : draft.cashWithdrawals,
                          })
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-2 text-sm font-semibold">
                      <label htmlFor="request-account">{t('requests.account')}</label>
                      <SelectInput
                        id="request-account"
                        value={draft.accountName}
                        items={requestAccounts.map((value) => ({ type: 'option' as const, value }))}
                        renderValue={accountLabel}
                        onChange={(value) => setDraft({ ...draft, accountName: value })}
                      />
                    </div>
                    <label
                      htmlFor="request-limit"
                      className="flex flex-col gap-2 text-sm font-semibold"
                    >
                      {t('requests.monthlyLimit')}
                      <Input
                        id="request-limit"
                        type="number"
                        required
                        min={1}
                        max={1000000}
                        step="0.01"
                        value={draft.monthlyLimit}
                        onChange={(event) =>
                          setDraft({ ...draft, monthlyLimit: event.target.value })
                        }
                      />
                    </label>
                    <div className="flex flex-col gap-2 text-sm font-semibold">
                      <label htmlFor="request-currency">{t('requests.currency')}</label>
                      <SelectInput
                        id="request-currency"
                        value={draft.currency}
                        items={requestCurrencies.map((value) => ({
                          type: 'option' as const,
                          value,
                        }))}
                        onChange={(value) => setDraft({ ...draft, currency: value })}
                      />
                    </div>
                    <div className="flex flex-col gap-4 pt-2 sm:col-span-2">
                      <Checkbox
                        label={t('requests.onlinePayments')}
                        checked={draft.onlinePayments}
                        onChange={(value) => setDraft({ ...draft, onlinePayments: value })}
                      />
                      <Checkbox
                        label={t('requests.cashWithdrawals')}
                        checked={draft.cashWithdrawals}
                        disabled={draft.cardType === 'digital'}
                        onChange={(value) => setDraft({ ...draft, cashWithdrawals: value })}
                      />
                    </div>
                  </fieldset>
                ) : (
                  <dl className="m-0 text-sm">
                    {detail(t('requests.cardName'), draft.cardName)}
                    {detail(t('requests.cardType'), t(`requests.${draft.cardType}`))}
                    {detail(t('requests.account'), accountLabel(draft.accountName))}
                    {detail(t('requests.monthlyLimit'), money)}
                    {detail(
                      t('requests.onlinePayments'),
                      t(draft.onlinePayments ? 'requests.enabled' : 'requests.disabled'),
                    )}
                    {detail(
                      t('requests.cashWithdrawals'),
                      t(draft.cashWithdrawals ? 'requests.enabled' : 'requests.disabled'),
                    )}
                  </dl>
                )}
              </section>
              {!writable && (
                <section className={`rounded-2xl border ${border} p-5 text-sm`}>
                  <h4 className="m-0 mb-2 font-semibold">{t('requests.decision')}</h4>
                  <p className={`m-0 ${secondary}`}>
                    {request.reviewedAt &&
                      new Intl.DateTimeFormat(language, {
                        dateStyle: 'long',
                        timeStyle: 'short',
                      }).format(new Date(request.reviewedAt))}
                    {request.reviewedBy && ` · ${request.reviewedBy}`}
                  </p>
                  {request.rejectionReason && (
                    <p className="m-0 mt-3 whitespace-pre-wrap">{request.rejectionReason}</p>
                  )}
                </section>
              )}
            </>
          )}
          {error && (
            <div
              className="rounded-xl bg-[var(--color-background-negative)] p-4 text-sm"
              role="alert"
            >
              {error}
            </div>
          )}
          <div className={`flex flex-wrap items-center justify-end gap-3 border-t ${border} pt-5`}>
            {!writable ? (
              <Button v2 size="sm" priority="primary" onClick={onClose}>
                {t('requests.close')}
              </Button>
            ) : editing ? (
              <>
                <Button
                  v2
                  size="sm"
                  priority="secondary-neutral"
                  onClick={cancelEdit}
                >
                  {t('requests.cancel')}
                </Button>
                <Button v2 size="sm" priority="primary" type="submit">
                  {t('requests.save')}
                </Button>
              </>
            ) : stage === 'review' ? (
              <>
                <Button
                  v2
                  size="sm"
                  priority="secondary-neutral"
                  onClick={() => {
                    setStage('reject')
                    setError('')
                  }}
                >
                  {t('requests.reject')}
                </Button>
                <Button
                  v2
                  size="sm"
                  priority="primary"
                  addonStart={{ type: 'icon', value: <Check size={16} /> }}
                  onClick={() => {
                    setStage('approve')
                    setError('')
                  }}
                >
                  {t('requests.approve')}
                </Button>
              </>
            ) : (
              <>
                <Button
                  v2
                  size="sm"
                  priority="secondary-neutral"
                  onClick={() => {
                    setStage('review')
                    setError('')
                  }}
                >
                  {t('requests.back')}
                </Button>
                <Button
                  v2
                  size="sm"
                  priority="primary"
                  disabled={stage === 'reject' && !reason.trim()}
                  type="submit"
                >
                  {t(stage === 'approve' ? 'requests.confirmApprove' : 'requests.confirmReject')}
                </Button>
              </>
            )}
          </div>
        </form>
      }
    />
  )
}

export function CardRequests({
  embedded = false,
  onPendingCountChange,
}: {
  embedded?: boolean
  onPendingCountChange?: (count: number) => void
}) {
  const { t, language } = useLanguage()
  const [filter, setFilter] = useState<RequestFilter>('pending')
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [page, setPage] = useState(1)
  const [queue, setQueue] = useState<RequestQueue | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState<CardRequestWithIdentity | null>(null)
  const [refresh, setRefresh] = useState(0)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search)
      setPage(1)
    }, 250)
    return () => window.clearTimeout(timer)
  }, [search])

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')
    loadCardRequestQueue({
      status: filter,
      search: debouncedSearch,
      page,
      signal: controller.signal,
    })
      .then((result) => {
        if (!controller.signal.aborted) setQueue(result)
      })
      .catch((failure: Error) => {
        if (failure.name !== 'AbortError') {
          setError('loadFailed')
          setQueue(null)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [filter, debouncedSearch, page, refresh])

  const counts = queue?.counts
  const total = counts ? counts.pending + counts.approved + counts.rejected : 0
  const pending = counts?.pending ?? 0
  const reset = () => {
    setSearch('')
    setDebouncedSearch('')
    setPage(1)
  }

  useEffect(() => {
    if (counts) onPendingCountChange?.(counts.pending)
  }, [counts, onPendingCountChange])

  return (
    <div className="flex min-w-0 flex-col">
      {!embedded && (
        <header className="mb-8">
          <h1 className="np-text-title-screen m-0">{t('nav.cardRequests')}</h1>
        </header>
      )}

      <div
        className={`flex gap-6 overflow-x-auto border-b ${border}`}
        role="tablist"
        aria-label={t('requests.filterLabel')}
      >
        {filters.map((value, index) => (
          <button
            key={value}
            id={`request-tab-${value}`}
            type="button"
            role="tab"
            aria-selected={filter === value}
            aria-controls="request-results"
            tabIndex={filter === value ? 0 : -1}
            className={`flex shrink-0 items-center gap-2 border-0 border-b-2 bg-transparent px-0! pb-4! pt-2! text-sm font-semibold ${filter === value ? 'border-[var(--color-interactive-primary)] text-[var(--color-interactive-primary)]' : `border-transparent ${secondary}`}`}
            onClick={() => {
              setFilter(value)
              setPage(1)
            }}
            onKeyDown={(event) => {
              const next =
                event.key === 'Home'
                  ? 0
                  : event.key === 'End'
                    ? 3
                    : event.key === 'ArrowRight'
                      ? (index + 1) % 4
                      : event.key === 'ArrowLeft'
                        ? (index + 3) % 4
                        : -1
              if (next >= 0) {
                event.preventDefault()
                setFilter(filters[next])
                setPage(1)
                document.getElementById(`request-tab-${filters[next]}`)?.focus()
              }
            }}
          >
            {t(`requests.${value}`)}
            {counts && (
              <span className="rounded-full bg-[var(--color-background-neutral)] px-2 py-0.5 text-xs">
                {value === 'all' ? total : counts[value]}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 py-6">
        <p className={`m-0 text-sm ${secondary}`} />
        <div className="w-full sm:max-w-xs">
          <SearchInput
            size={Size.SMALL}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t('requests.search')}
            aria-label={t('requests.search')}
          />
        </div>
      </div>

      <div
        id="request-results"
        role="tabpanel"
        aria-labelledby={`request-tab-${filter}`}
        aria-busy={loading}
      >
        {notice && (
          <div
            role="status"
            className="mb-5 flex items-center gap-3 rounded-xl bg-[var(--color-background-positive)] px-4 py-3 text-sm"
          >
            <Check size={24} />
            {notice}
          </div>
        )}
        <LoadingSkeleton
          name="card-request-results"
          loading={loading}
          label={t('requests.loading')}
        >
          {error ? (
            <div
              className={`flex flex-col items-center gap-4 rounded-2xl border ${border} px-6 py-16 text-center`}
            >
              <RequestReceive size={32} />
              <h2 className="np-text-title-subsection m-0">{t('requests.loadErrorTitle')}</h2>
              <p className={`m-0 max-w-md ${secondary}`}>{t('requests.error.loadFailed')}</p>
              <Button
                v2
                size="sm"
                priority="secondary-neutral"
                onClick={() => setRefresh((value) => value + 1)}
              >
                {t('requests.retry')}
              </Button>
            </div>
          ) : !queue?.docs.length ? (
            <EmptyState
              illustration={
                <span
                  className="flex size-16 items-center justify-center rounded-full bg-[var(--color-background-neutral)]"
                  aria-hidden="true"
                >
                  {search ? <CardWise size={32} /> : <Check size={32} />}
                </span>
              }
              heading={t(search ? 'requests.noResults' : filter === 'pending' ? 'requests.caughtUp' : 'requests.noHistory')}
              body={t(search ? 'requests.noResultsHint' : 'requests.emptyHint')}
              action={search ? (
                <Button v2 size="sm" priority="secondary-neutral" onClick={reset}>
                  {t('requests.clearSearch')}
                </Button>
              ) : undefined}
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table
                  fullWidth
                  className="min-w-[860px] [&_*]:font-[family-name:var(--wds-font-family-regular)]!"
                  data={{
                    headers: [
                      { header: t('requests.requestedBy') },
                      { header: t('requests.card') },
                      { header: t('requests.account') },
                      { header: t('requests.limit') },
                      { header: t('requests.requested') },
                      { header: t('requests.status') },
                      { header: '' },
                    ],
                    rows: queue.docs.map((request) => ({
                      id: request.id,
                      cells: [
                        {
                          children: (
                            <div className="flex items-center gap-3">
                              <CardholderAvatar
                                size={40}
                                profileName={request.applicantName}
                                imgSrc={request.applicantAvatarUrl}
                              />
                              <div>
                                <span className="np-text-body-default-bold block">
                                  {request.applicantName}
                                </span>
                                <span className={`np-text-body-default block ${secondary}`}>
                                  {request.department || request.applicantEmail}
                                </span>
                              </div>
                            </div>
                          ),
                        },
                        {
                          children: (
                            <div>
                              <span className="np-text-body-default-bold block">
                                {request.cardName}
                              </span>
                              <span className={`np-text-body-default block ${secondary}`}>
                                {t(`requests.${request.cardType}`)}
                              </span>
                            </div>
                          ),
                        },
                        {
                          children: (
                            <span className="np-text-body-default-bold">
                              {t(`requests.account.${request.accountName}` as TranslationKey)}
                            </span>
                          ),
                        },
                        {
                          children: (
                            <div>
                              <span className="np-text-body-default-bold block tabular-nums">
                                {new Intl.NumberFormat(language, {
                                  style: 'currency',
                                  currency: request.currency,
                                  maximumFractionDigits: 0,
                                }).format(request.monthlyLimit)}
                              </span>
                              <span className={`np-text-body-default block ${secondary}`}>
                                {t('requests.perMonth')}
                              </span>
                            </div>
                          ),
                        },
                        {
                          children: (
                            <span className={`np-text-body-default whitespace-nowrap ${secondary}`}>
                              {new Intl.DateTimeFormat(language, {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              }).format(new Date(request.createdAt))}
                            </span>
                          ),
                        },
                        { children: <RequestStatusTag status={request.status} /> },
                        {
                          children: (
                            <IconButton
                              size={40}
                              priority="minimal"
                              aria-label={t('requests.reviewPerson', {
                                name: request.applicantName,
                              })}
                              onClick={() => setSelected(request)}
                            >
                              <ChevronRight size={24} />
                            </IconButton>
                          ),
                        },
                      ],
                    })),
                  }}
                />
              </div>
              <div
                className={`mt-5 flex items-center justify-between gap-4 border-t ${border} pt-5`}
              >
                <p className={`m-0 text-sm ${secondary}`}>
                  {t('requests.results', { count: queue.totalDocs, page, pages: queue.totalPages })}
                </p>
                {queue.totalPages > 1 && (
                  <div className="flex gap-2">
                    <Button
                      v2
                      size="sm"
                      priority="secondary-neutral"
                      disabled={page <= 1}
                      onClick={() => setPage((value) => value - 1)}
                    >
                      {t('requests.previous')}
                    </Button>
                    <Button
                      v2
                      size="sm"
                      priority="secondary-neutral"
                      disabled={page >= queue.totalPages}
                      onClick={() => setPage((value) => value + 1)}
                    >
                      {t('requests.next')}
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </LoadingSkeleton>
      </div>
      {selected && (
        <RequestReview
          key={selected.id}
          request={selected}
          onClose={() => setSelected(null)}
          onSuccess={(action) => {
            setSelected(null)
            setNotice(
              t(
                action === 'save'
                  ? 'requests.saved'
                  : action === 'approve'
                    ? 'requests.approvedNotice'
                    : 'requests.rejectedNotice',
              ),
            )
            setRefresh((value) => value + 1)
          }}
        />
      )}
    </div>
  )
}
