import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  chooseSetupOption,
  initialSetup,
  orderSteps,
} from './order-card-setup.ts'

const funding = { defaultDebitAccountId: 'current', creditAvailable: true }
const choose = (setup, section, value, options = funding) =>
  chooseSetupOption(setup, { section, value }, options)

test('one setup step replaces type and use, with design only for eligible self orders', () => {
  const standard = ['cardholder', 'setup', 'limits', 'controls', 'review']
  assert.deepEqual(orderSteps(false, false), standard)
  assert.deepEqual(orderSteps(false, true), standard)
  assert.deepEqual(orderSteps(true, true), standard)
  assert.deepEqual(orderSteps(true, false), [
    'cardholder', 'setup', 'design', 'limits', 'controls', 'review',
  ])
})

test('a new order waits for a use before applying any recommendations', () => {
  assert.deepEqual(initialSetup, {
    use: null,
    type: null,
    format: null,
    debitAccountId: null,
    designs: [],
  })
  assert.equal(choose(initialSetup, 'type', 'credit'), initialSetup)
  assert.equal(choose(initialSetup, 'format', 'physical'), initialSetup)
})

test('each use selects the current account, debit and the suggested format together', () => {
  const formats = {
    everyday: 'digital',
    online: 'digital',
    subscriptions: 'digital',
    travel: 'physical',
    other: 'physical',
  }
  for (const [use, format] of Object.entries(formats)) {
    const setup = choose(initialSetup, 'use', use)
    assert.equal(setup.use, use)
    assert.equal(setup.type, 'debit')
    assert.equal(setup.debitAccountId, 'current')
    assert.equal(setup.format, format)
    if (format === 'physical') assert.deepEqual(setup.designs, ['standard'])
  }
})

test('a changed use updates the format and keeps the chosen account or credit line', () => {
  const digital = choose(initialSetup, 'use', 'everyday')
  const group = choose(digital, 'account', 'design')
  const travel = choose(group, 'use', 'travel')
  assert.equal(travel.format, 'physical')
  assert.equal(travel.debitAccountId, 'design')
  const credit = choose(travel, 'type', 'credit')
  const subscription = choose(credit, 'use', 'subscriptions')
  assert.equal(subscription.type, 'credit')
  assert.equal(subscription.format, 'digital')
  assert.equal(choose(subscription, 'format', 'physical'), subscription)
  assert.equal(choose(subscription, 'type', 'debit').debitAccountId, 'design')
})

test('manual edits survive revisiting the same use and switching between formats', () => {
  const digital = choose(initialSetup, 'use', 'online')
  const physical = choose(digital, 'format', 'physical')
  assert.equal(choose(physical, 'use', 'online'), physical)
  assert.deepEqual(physical.designs, ['standard'])
  const empty = choose(physical, 'design', 'standard')
  assert.deepEqual(empty.designs, [])
  const signature = choose(empty, 'design', 'signature')
  const edited = choose(signature, 'format', 'digital')
  assert.deepEqual(choose(edited, 'format', 'physical').designs, ['signature'])
  assert.deepEqual(choose(signature, 'use', 'travel').designs, ['signature'])
  assert.equal(choose(physical, 'account', null).debitAccountId, null)
  assert.deepEqual(initialSetup.designs, [])
})

test('recommendations respect the available funding options', () => {
  const debitOnly = { defaultDebitAccountId: 'group', creditAvailable: false }
  const debit = choose(initialSetup, 'use', 'online', debitOnly)
  assert.equal(debit.debitAccountId, 'group')
  assert.equal(choose(debit, 'type', 'credit', debitOnly), debit)
  const creditOnly = { defaultDebitAccountId: null, creditAvailable: true }
  const credit = choose(initialSetup, 'use', 'travel', creditOnly)
  assert.equal(credit.type, 'credit')
  assert.equal(credit.debitAccountId, null)
})
