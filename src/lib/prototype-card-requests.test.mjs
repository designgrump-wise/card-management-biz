import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  buildRequestQueue,
  getPrototypeRequestQueue,
  reviewPrototypeRequest,
} from './prototype-card-requests.ts'

// Test-only inputs represent the existing fictional directory, not app data.
const source = ['Hal Emmerich', 'Kristine Kochanski', 'Roy Campbell'].map((name, index) => ({
  id: `existing-request-${index}`,
  applicantName: name,
  applicantEmail: `${name.toLowerCase().replaceAll(' ', '.')}@shellcorp.com`,
  applicantAvatarUrl: `/portraits/${index}.jpg`,
  cardName: ['Engineering tools', 'Design subscriptions', 'Supplier visits'][index],
  purpose: 'Existing request purpose',
  department: 'Team',
  cardType: 'digital',
  accountName: 'Current account',
  currency: 'GBP',
  monthlyLimit: 500,
  onlinePayments: true,
  cashWithdrawals: false,
  status: 'pending',
  createdAt: `2026-12-01T0${index}:00:00.000Z`,
  updatedAt: '2026-12-01T06:00:00.000Z',
}))

test('signed-out and editor views use identical CMS people, portraits, requests and counts', () => {
  const publicQueue = getPrototypeRequestQueue(source, 'pending')
  const editorQueue = buildRequestQueue(source, 'pending', '', 1, 'cms')
  assert.deepEqual(publicQueue.docs, editorQueue.docs)
  assert.deepEqual(publicQueue.counts, editorQueue.counts)
  assert.equal(publicQueue.docs[0].applicantName, 'Hal Emmerich')
  assert.equal(publicQueue.docs[0].applicantAvatarUrl, '/portraits/0.jpg')
  assert.equal(getPrototypeRequestQueue(source, 'all', 'kochanski').totalDocs, 1)
  assert.equal(getPrototypeRequestQueue([], 'pending').totalDocs, 0)
})

test('review actions remain local, survive navigation and never rename people', () => {
  const before = structuredClone(source)
  const [first, second] = getPrototypeRequestQueue(source, 'pending').docs
  assert.deepEqual(reviewPrototypeRequest({ ...first, action: 'approve', rejectionReason: '' }), {
    ok: true,
  })
  assert.equal(getPrototypeRequestQueue(source, 'pending').counts.pending, 2)
  assert.equal(getPrototypeRequestQueue(source, 'approved').totalDocs, 1)
  assert.equal(buildRequestQueue(source, 'pending', '', 1, 'cms').totalDocs, 3)
  assert.deepEqual(reviewPrototypeRequest({ ...first, action: 'approve', rejectionReason: '' }), {
    ok: false,
    error: 'conflict',
  })
  assert.deepEqual(reviewPrototypeRequest({ ...second, action: 'reject', rejectionReason: ' ' }), {
    ok: false,
    error: 'reasonRequired',
  })
  assert.deepEqual(
    reviewPrototypeRequest({ ...second, action: 'save', monthlyLimit: 0, rejectionReason: '' }),
    { ok: false, error: 'invalidSetup' },
  )
  assert.deepEqual(
    reviewPrototypeRequest({
      ...second,
      action: 'save',
      cardName: 'Updated setup',
      monthlyLimit: 600,
      rejectionReason: '',
    }),
    { ok: true },
  )
  const updated = getPrototypeRequestQueue(source, 'pending').docs.find(
    (doc) => doc.id === second.id,
  )
  assert.equal(updated.cardName, 'Updated setup')
  assert.equal(updated.monthlyLimit, 600)
  assert.equal(updated.applicantName, second.applicantName)
  assert.deepEqual(
    reviewPrototypeRequest({
      ...updated,
      action: 'reject',
      rejectionReason: 'Use the shared card.',
    }),
    { ok: true },
  )
  assert.equal(
    getPrototypeRequestQueue(source, 'rejected').docs[0].rejectionReason,
    'Use the shared card.',
  )
  assert.deepEqual(source, before)
})

test('new CMS identity, portrait, and request updates take precedence over local changes', () => {
  const changed = source.map((request) => ({
    ...request,
    applicantAvatarUrl: '/portraits/replaced.jpg',
    updatedAt: '2026-12-02T06:00:00.000Z',
  }))
  const queue = getPrototypeRequestQueue(changed, 'pending')
  assert.equal(queue.totalDocs, 3)
  assert.equal(queue.docs[0].applicantAvatarUrl, '/portraits/replaced.jpg')
  assert.deepEqual(
    queue.docs.map((doc) => doc.applicantName),
    source.map((doc) => doc.applicantName),
  )
})
