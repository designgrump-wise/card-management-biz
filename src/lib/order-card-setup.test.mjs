import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  chooseSetupOption,
  confirmSetupSection,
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

test('a radio choice and Continue both unlock exactly one new section', () => {
  let setup = initialSetup
  assert.equal(choose(setup, 'type', 'credit'), setup)
  for (const [section, next] of [['use', 'type'], ['type', 'format'], ['format', 'details']]) {
    assert.equal(setupProgress(setup, false).hasNextSection, true)
    const selected = choose(setup, section, setup[section])
    assert.deepEqual(selected, confirmSetupSection(setup))
    assert.equal(selected.stage, next)
    setup = selected
  }
  const progress = setupProgress(setup, false)
  assert.equal(progress.hasNextSection, false)
  assert.equal(progress.showAccount, true)
  assert.equal(progress.detailsLocked, false)
  assert.equal(confirmSetupSection(setup), setup)
})

test('credit skips the account picker and still offers team physical designs', () => {
  const type = choose(initialSetup, 'use', 'online')
  assert.equal(choose(type, 'format', 'physical'), type)
  const digital = choose(type, 'type', 'credit')
  assert.equal(setupProgress(digital, false).showAccount, false)
  assert.equal(setupProgress(digital, false).hasNextSection, false)
  const travel = choose(digital, 'use', 'travel')
  assert.equal(travel.format, 'physical')
  assert.equal(setupProgress(travel, true).hasNextSection, false)
  assert.equal(setupProgress(travel, false).hasNextSection, true)
  const confirmed = confirmSetupSection(travel)
  assert.equal(setupProgress(confirmed, false).showDesigns, true)
  assert.equal(setupProgress(confirmed, true).showDesigns, false)
  assert.equal(setupProgress(choose(confirmed, 'type', 'debit'), false).showAccount, true)
})

test('editing an unlocked choice preserves progress and subscriptions stay digital', () => {
  const type = choose(initialSetup, 'use', 'travel')
  const format = choose(type, 'type', 'debit')
  const custom = choose(format, 'format', 'digital')
  assert.deepEqual(choose(custom, 'use', 'travel'), custom)
  const physical = choose(custom, 'format', 'physical')
  const subscription = choose(physical, 'use', 'subscriptions')
  assert.equal(subscription.stage, 'details')
  assert.equal(subscription.format, 'digital')
  assert.equal(choose(subscription, 'format', 'physical'), subscription)
  assert.equal(setupProgress(subscription, false).showDesigns, false)
  assert.equal(initialSetup.stage, 'use')
})
