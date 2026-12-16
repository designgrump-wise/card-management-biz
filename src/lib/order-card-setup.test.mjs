import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  chooseSetupOption,
  initialSetup,
  orderSteps,
  setupProgress,
} from './order-card-setup.ts'

const choose = (setup, section, value) => chooseSetupOption(setup, { section, value })

test('one setup step replaces type and use, with design only for eligible self orders', () => {
  const standard = ['cardholder', 'setup', 'limits', 'controls', 'review']
  assert.deepEqual(orderSteps(false, false), standard)
  assert.deepEqual(orderSteps(false, true), standard)
  assert.deepEqual(orderSteps(true, true), standard)
  assert.deepEqual(orderSteps(true, false), [
    'cardholder', 'setup', 'design', 'limits', 'controls', 'review',
  ])
})

test('a fresh setup starts blank and each answer unlocks only the next section', () => {
  assert.deepEqual(initialSetup, { use: null, type: null, format: null })
  const locks = (setup, hasDebitAccount = false) => {
    const { typeLocked, formatLocked, detailsLocked } = setupProgress(setup, { hasDebitAccount })
    return [typeLocked, formatLocked, detailsLocked]
  }
  assert.deepEqual(locks(initialSetup), [true, true, true])
  assert.equal(setupProgress(initialSetup).showAccount, false)
  assert.equal(choose(initialSetup, 'type', 'credit'), initialSetup)
  assert.equal(choose(initialSetup, 'format', 'physical'), initialSetup)

  const use = choose(initialSetup, 'use', 'everyday')
  assert.deepEqual(locks(use), [false, true, true])
  assert.equal(use.type, null)
  assert.equal(setupProgress(use).nextSection, 'type')
  assert.equal(choose(use, 'format', 'digital'), use)

  const debit = choose(use, 'type', 'debit')
  assert.equal(setupProgress(debit).showAccount, true)
  assert.equal(setupProgress(debit).nextSection, 'account')
  assert.equal(setupProgress(debit, { hasDebitAccount: true }).nextSection, 'format')
  assert.deepEqual(locks(debit), [false, true, true])
  assert.deepEqual(locks(debit, true), [false, false, true])
  assert.equal(debit.format, null)
  const digital = choose(debit, 'format', 'digital')
  assert.deepEqual(locks(digital, true), [false, false, false])
  // Editing the account does not lock an already chosen format.
  assert.equal(setupProgress(digital).formatLocked, false)
})

test('credit skips the account picker and physical cards still need team design choices', () => {
  const travel = choose(initialSetup, 'use', 'travel')
  const credit = choose(travel, 'type', 'credit')
  const progress = setupProgress(credit)
  assert.equal(progress.showAccount, false)
  assert.equal(progress.nextSection, 'format')
  assert.equal(progress.formatLocked, false)
  assert.equal(progress.detailsLocked, true)
  const physical = choose(credit, 'format', 'physical')
  assert.equal(setupProgress(physical).showDesigns, true)
  assert.equal(setupProgress(physical).nextSection, 'details')
  assert.equal(setupProgress(physical, { isSelf: true }).showDesigns, false)
  assert.equal(setupProgress(choose(physical, 'type', 'debit')).showAccount, true)
})

test('suggestions never select a format, even when digital is the only option', () => {
  for (const use of ['everyday', 'online', 'travel', 'subscriptions', 'other']) {
    const setup = choose(choose(initialSetup, 'use', use), 'type', 'debit')
    assert.equal(setup.format, null)
    assert.equal(setupProgress(setup, { hasDebitAccount: true }).detailsLocked, true)
    assert.equal(choose(setup, 'format', 'digital').format, 'digital')
  }
})

test('edits keep compatible choices and clear an incompatible physical selection', () => {
  const use = choose(initialSetup, 'use', 'travel')
  const debit = choose(use, 'type', 'debit')
  const physical = choose(debit, 'format', 'physical')
  const online = choose(physical, 'use', 'online')
  assert.equal(online.format, 'physical')
  const subscription = choose(online, 'use', 'subscriptions')
  assert.deepEqual(subscription, { use: 'subscriptions', type: 'debit', format: null })
  assert.equal(choose(subscription, 'format', 'physical'), subscription)
  assert.equal(setupProgress(subscription, { hasDebitAccount: true }).showDesigns, false)
  assert.equal(setupProgress(subscription, { hasDebitAccount: true }).detailsLocked, true)
  const digital = choose(subscription, 'format', 'digital')
  assert.equal(choose(digital, 'use', 'travel').format, 'digital')
})
