import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import {
  AvatarView,
  Button,
  FlowNavigation,
  ListItem,
  SearchInput,
  Size,
} from '@transferwise/components'
import { Search } from '@transferwise/icons'
import { useLanguage } from '../context/Language'
import { usePrototypeNames } from '../context/PrototypeNames'
import { GROUP_IDS } from '@shared/data/account-registry'
import { companyStaff } from '@shared/data/company-staff'
import { davidListerAvatar } from '@shared/data/user-avatars'
import type { OrderCardArtwork } from '../components/WiseCardArtwork'
import { cardholderAvatarBackground } from '../components/CardholderAvatar'
import { useVisibleAccounts } from '../hooks/useAccountRegistry'
import { useActiveJars } from '../hooks/useDatasetData'
import type { TranslationKey } from '../translations/en'
import {
  STEP_LABELS,
  chooseSetupOption,
  confirmSetupSection,
  initialSetup,
  orderSteps,
  setupProgress,
  type OrderStep,
  type SetupChoice,
} from '../lib/order-card-setup'
import { OrderCardLimits, type SpendLimit } from './OrderCardLimits'
import { OrderCardControls, type CardControls } from './OrderCardControls'
import { OrderCardSummary } from './OrderCardSummary'
import { OrderCardFinished } from './OrderCardFinished'
import { CARD_USES, CardSetupChoices, type CardDesign } from './OrderCardChoices'
import { DEFAULT_SELF_DESIGN, OrderCardDesign, selfCardArtwork } from './OrderCardDesign'
import './OrderCardFlow.css'

type Cardholder = {
  id: string
  name: string
  email: string
  imgSrc?: string
}

type Props = {
  onClose: () => void
  avatarUrl?: string
  initials: string
  personalAvatarUrl?: string
}

const SELF_ID = 'tm-self'
const SELF_EMAIL = 'david.lister@example.com'
const DEFAULT_LIMITS: SpendLimit[] = [
  { id: 0, amount: '1000', frequency: 'Monthly', currency: 'GBP' },
]
const DEFAULT_CONTROLS: CardControls = {
  mobileWallet: true,
  atmWithdrawals: true,
  overseasPayments: true,
  onlinePayments: true,
  clickToPay: false,
  non3dPayments: true,
  magneticStripe: false,
  contactless: true,
}

const TEAM_MEMBERS: Cardholder[] = companyStaff
  .map((member) => ({
    id: `tm-${member.name.toLowerCase().replace(/\s+/g, '-')}`,
    name: member.name,
    email: member.email,
    imgSrc: member.imgSrc,
  }))
  .sort((a, b) => a.name.localeCompare(b.name))

const LIMIT_PERIODS: Record<string, string> = {
  Monthly: 'month',
  Daily: 'day',
  'Per transaction': 'transaction',
}

function matches(member: Cardholder, query: string): boolean {
  return member.name.toLowerCase().includes(query) || member.email.toLowerCase().includes(query)
}

function CardholderOption({
  member,
  selected,
  onToggle,
}: {
  member: Cardholder
  selected: boolean
  onToggle: (id: string) => void
}) {
  const { t } = useLanguage()

  return (
    <ListItem
      paddingY={8}
      className="order-card-picker__option min-h-[72px] rounded-[var(--radius-medium)]! border-0!"
      title={
        <span className="block font-['Inter:Semi_Bold'] text-base font-semibold not-italic leading-6 tracking-[-0.176px]">
          {member.name}
          {selected && <span className="sr-only">, {t('orderCard.selected')}</span>}
        </span>
      }
      subtitle={
        <span className="block truncate font-['Inter:Regular'] text-sm font-normal not-italic leading-[21.7px] tracking-[-0.084px]">
          {member.email}
        </span>
      }
      media={
        <ListItem.AvatarView
          size={48}
          imgSrc={member.imgSrc}
          profileName={member.name}
          style={{ backgroundColor: cardholderAvatarBackground(member.name) }}
          className="order-card-avatar [&_img]:scale-80 [&_img]:object-contain!"
        />
      }
      control={<ListItem.Checkbox checked={selected} onChange={() => onToggle(member.id)} />}
    />
  )
}

export function OrderCardFlow({ onClose, avatarUrl, initials, personalAvatarUrl }: Props) {
  const { t, language } = useLanguage()
  const { consumerName } = usePrototypeNames()
  const accounts = useVisibleAccounts('business')
  const jars = useActiveJars('business')
  const [query, setQuery] = useState('')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [spendingAccountId, setSpendingAccountId] = useState<string | null>(GROUP_IDS.currentAccount)
  const [activeStep, setActiveStep] = useState<OrderStep>('cardholder')
  const [finished, setFinished] = useState<{ fromWallet?: DOMRect } | null>(null)
  const [cardLift, setCardLift] = useState(0)
  const reduceMotion = useReducedMotion()
  const [setup, setSetup] = useState(initialSetup)
  const { type: cardType, use: cardUse, format: cardFormat } = setup
  const [cardDesigns, setCardDesigns] = useState<CardDesign[]>(['standard'])
  const [selfDesign, setSelfDesign] = useState(DEFAULT_SELF_DESIGN)
  const [vendor, setVendor] = useState('')
  const [customLabel, setCustomLabel] = useState<string | null>(null)
  const [reuseSetup, setReuseSetup] = useState(false)
  const [controls, setControls] = useState<CardControls>(DEFAULT_CONTROLS)
  const isSubscription = cardUse === 'subscriptions'
  const hasPhysicalControls = cardFormat === 'physical' && !isSubscription
  const effectiveControls = {
    ...controls,
    mobileWallet: !isSubscription && controls.mobileWallet,
    atmWithdrawals: !isSubscription && controls.atmWithdrawals,
    magneticStripe: hasPhysicalControls && controls.magneticStripe,
    contactless: hasPhysicalControls && controls.contactless,
  }
  const [limits, setLimits] = useState<SpendLimit[]>(DEFAULT_LIMITS)
  const searchRef = useRef<HTMLInputElement>(null)
  const flowRef = useRef<HTMLDivElement>(null)
  const reviewRef = useRef<HTMLElement>(null)
  const summaryScrollRef = useRef<HTMLDivElement>(null)
  const walletCardRef = useRef<HTMLDivElement>(null)
  const isReview = activeStep === 'review'
  const isFinished = finished !== null

  useEffect(() => {
    if (activeStep !== 'cardholder') return
    const timer = window.setTimeout(() => searchRef.current?.focus(), 400)
    return () => window.clearTimeout(timer)
  }, [activeStep])

  useLayoutEffect(() => {
    if (flowRef.current) flowRef.current.scrollTop = 0
    if (isReview && !isFinished) {
      if (summaryScrollRef.current) summaryScrollRef.current.scrollTop = 0
      reviewRef.current?.focus({ preventScroll: true })
    }
  }, [activeStep, isReview, isFinished])

  const self = useMemo<Cardholder>(
    () => ({
      id: SELF_ID,
      name: consumerName,
      email: SELF_EMAIL,
      imgSrc: personalAvatarUrl || davidListerAvatar,
    }),
    [consumerName, personalAvatarUrl],
  )
  const normalizedQuery = query.trim().toLowerCase()
  const showSelf = !normalizedQuery || matches(self, normalizedQuery)
  const filteredTeam = useMemo(
    () => TEAM_MEMBERS.filter((member) => matches(member, normalizedQuery)),
    [normalizedQuery],
  )
  const hasResults = showSelf || filteredTeam.length > 0
  const selectedMembers = [self, ...TEAM_MEMBERS].filter((member) =>
    selectedIds.includes(member.id),
  )
  const spendingAccounts = [
    ...accounts.map((account) => ({
      id: account.id,
      label: t(account.nameKey as TranslationKey),
      typeLabel: t(
        account.subPageType === 'account'
          ? 'orderCard.accountType.account'
          : 'orderCard.accountType.group',
      ),
      isCredit: account.subPageType === 'credit-account',
    })),
    ...jars.map((jar) => ({
      id: jar.id,
      label: t(jar.nameKey as TranslationKey),
      typeLabel: t('orderCard.accountType.jar'),
      isCredit: false,
    })),
  ]
  const debitAccounts = spendingAccounts.filter((account) => !account.isCredit)
  const debitAccount = debitAccounts.find((account) => account.id === spendingAccountId)
  const creditAccount = spendingAccounts.find((account) => account.isCredit)
  const selectedAccount = cardType === 'credit' ? creditAccount : debitAccount
  const singleMember = selectedMembers.length === 1 ? selectedMembers[0] : undefined
  const isSelf = singleMember?.id === SELF_ID
  const selectedUse = CARD_USES.find((use) => use.id === cardUse)
  const selectedUseLabel = selectedUse ? t(selectedUse.labelKey) : ''
  const cardholderNames = new Intl.ListFormat(language, {
    style: 'short',
    type: 'conjunction',
  }).format(selectedMembers.map(({ name }) => name.trim().split(/\s+/)[0]))
  const suggestedLabel = !selectedMembers.length
    ? t('orderCard.summary.newCard')
    : vendor && cardUse === 'subscriptions'
      ? t('orderCard.label.subscription', { vendor })
      : selectedUseLabel && cardUse !== 'other'
        ? t('orderCard.label.use', {
            name: cardholderNames,
            use:
              language === 'de'
                ? selectedUseLabel
                : selectedUseLabel.charAt(0).toLocaleLowerCase(language) +
                  selectedUseLabel.slice(1),
          })
        : t('orderCard.label.card', { name: cardholderNames })
  const cardLabel = (isSubscription && customLabel?.trim()) || suggestedLabel
  const visibleSteps = orderSteps(isSelf, isSubscription)
  const stepIndex = visibleSteps.indexOf(activeStep)
  const steps = visibleSteps.map((step, index) => ({
    label: t(STEP_LABELS[step]),
    onClick: index < stepIndex && !cardLift ? () => setActiveStep(step) : undefined,
  }))
  const titleKeys = {
    cardholder: 'orderCard.title',
    setup: 'orderCard.setupTitle',
    design: 'orderCard.cardDesignTitle',
    limits: 'orderCard.cardLimitsTitle',
    controls: 'orderCard.controls.title',
  } as const
  const limitsValid = limits.every(
    (limit) => Number.isFinite(Number(limit.amount)) && Number(limit.amount) > 0,
  )
  const formatValid =
    (!isSubscription || cardFormat === 'digital') &&
    (isSelf || cardFormat === 'digital' || cardDesigns.length > 0)
  const progress = setupProgress(setup, isSelf)
  const confirmingChoice = activeStep === 'setup' && progress.hasNextSection
  const continueDisabled =
    !selectedMembers.length ||
    (activeStep !== 'cardholder' && !confirmingChoice && (!selectedAccount || !formatValid)) ||
    ((activeStep === 'limits' || activeStep === 'controls' || isReview) && !limitsValid)

  const chooseSetup = (choice: SetupChoice) => {
    setSetup((current) => chooseSetupOption(current, choice))
    if (choice.section === 'use' && choice.value !== cardUse) {
      setControls((current) => ({
        ...current,
        mobileWallet: choice.value !== 'subscriptions',
        atmWithdrawals: choice.value !== 'subscriptions' && choice.value !== 'online',
      }))
    }
  }
  const limitSummary = limits
    .filter((limit) => Number.isFinite(Number(limit.amount)) && Number(limit.amount) > 0)
    .map(
      (limit) =>
        `${new Intl.NumberFormat('en-GB', { style: 'currency', currency: limit.currency, maximumFractionDigits: 2 }).format(Number(limit.amount)).replace(/\.00$/, '')}/${LIMIT_PERIODS[limit.frequency] ?? limit.frequency}`,
    )
    .join(', ')
  const design = isSelf
    ? selfDesign
    : {
        ...DEFAULT_SELF_DESIGN,
        physicalDesign: cardDesigns.at(-1) ?? DEFAULT_SELF_DESIGN.physicalDesign,
      }
  const artwork: OrderCardArtwork = isSubscription
    ? { format: 'subscription' }
    : selfCardArtwork(cardFormat, design)

  const toggleMember = (id: string) => {
    if (selectedIds.length === 1 && selectedIds.includes(id)) {
      setSpendingAccountId(GROUP_IDS.currentAccount)
      setActiveStep('cardholder')
    }
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((selectedId) => selectedId !== id) : [...current, id],
    )
  }
  const goBack = () => {
    setCardLift(0)
    if (activeStep === 'cardholder') onClose()
    else setActiveStep(visibleSteps[stepIndex - 1])
  }
  const continueFlow = () => {
    if (continueDisabled) return
    if (activeStep === 'setup') {
      const next = confirmSetupSection(setup)
      setSetup(next)
      if (confirmingChoice) {
        requestAnimationFrame(() => {
          const section = flowRef.current?.querySelector<HTMLElement>(
            `[data-setup-section="${next.stage}"]`,
          )
          section?.focus({ preventScroll: true })
        })
        return
      }
    }
    setActiveStep(visibleSteps[stepIndex + 1])
  }
  const finishOrder = () => {
    if (continueDisabled || cardLift) return
    const card = walletCardRef.current?.getBoundingClientRect()
    const scrollArea = summaryScrollRef.current?.getBoundingClientRect()
    if (
      reduceMotion ||
      !card?.width ||
      !scrollArea ||
      card.top + 54 <= Math.max(0, scrollArea.top) ||
      card.top >= Math.min(window.innerHeight, scrollArea.bottom)
    ) {
      setFinished({})
      return
    }
    // Stop above the pocket rim before handing the card to the success screen.
    setCardLift(card.height - 26)
  }
  const landCard = () => {
    const fromWallet = walletCardRef.current?.getBoundingClientRect()
    setCardLift(0)
    setFinished({ fromWallet })
  }
  const startAnother = (reuse: boolean) => {
    setQuery('')
    setSelectedIds([])
    setActiveStep('cardholder')
    setFinished(null)
    setReuseSetup(reuse)
    setCustomLabel(null)
    if (reuse) return
    setSpendingAccountId(GROUP_IDS.currentAccount)
    setSetup(initialSetup)
    setCardDesigns(['standard'])
    setSelfDesign(DEFAULT_SELF_DESIGN)
    setVendor('')
    setControls(DEFAULT_CONTROLS)
    setLimits(DEFAULT_LIMITS)
  }
  const flowAvatar = avatarUrl ? (
    <AvatarView size={40} imgSrc={avatarUrl} />
  ) : (
    <AvatarView size={40}>{initials}</AvatarView>
  )

  if (finished) {
    return (
      <OrderCardFinished
        cardFormat={cardFormat}
        cardType={cardType}
        cardCount={selectedMembers.length}
        artwork={artwork}
        fromWallet={finished.fromWallet}
        recipientNames={selectedMembers.filter(({ id }) => id !== SELF_ID).map(({ name }) => name)}
        onClose={onClose}
        onStartNew={() => startAnother(false)}
        onReuse={() => startAnother(true)}
      />
    )
  }

  return (
    <div ref={flowRef} className="order-card-flow">
      <FlowNavigation
        activeStep={stepIndex}
        steps={steps}
        onClose={onClose}
        avatar={flowAvatar}
        onGoBack={goBack}
      />
      {!isReview ? (
        <div className="order-card-flow__main" data-step={activeStep}>
          <div key={activeStep} className="order-card-flow__main-inner">
            <div className="order-card-flow__heading">
              <div className="order-card-flow__heading-copy">
                <h1 id="order-card-title" className="np-text-title-screen order-card-flow__title">
                  <span
                    className={
                      activeStep !== 'cardholder'
                        ? "block font-['Inter:Semi_Bold'] text-[30px] font-semibold not-italic leading-[34.5px] tracking-[-0.63px]"
                        : undefined
                    }
                  >
                    {activeStep === 'limits'
                      ? isSelf
                        ? t('orderCard.limits.headingSelf')
                        : t('orderCard.limits.headingNamed', { names: cardholderNames })
                      : t(titleKeys[activeStep])}
                  </span>
                </h1>
                {activeStep === 'cardholder' && (
                  <p className="np-text-body-default order-card-flow__subtitle">
                    {t('orderCard.cardholderDescription')}
                  </p>
                )}
              </div>
            </div>
            {activeStep === 'cardholder' ? (
              <section className="order-card-picker" aria-labelledby="order-card-title">
                <div className="order-card-picker__search">
                  <SearchInput
                    ref={searchRef}
                    shape="pill"
                    size={Size.MEDIUM}
                    placeholder={t('orderCard.searchPlaceholder')}
                    aria-label={t('orderCard.searchPlaceholder')}
                    value={query}
                    onChange={(value) => setQuery(value.target.value)}
                  />
                </div>
                {hasResults ? (
                  <ul className="wds-list list-unstyled order-card-picker__list gap-0!">
                    {(showSelf ? [self, ...filteredTeam] : filteredTeam).map((member) => (
                      <CardholderOption
                        member={
                          member.id === SELF_ID
                            ? { ...member, name: t('orderCard.myselfName', { name: member.name }) }
                            : member
                        }
                        selected={selectedIds.includes(member.id)}
                        onToggle={toggleMember}
                        key={member.id}
                      />
                    ))}
                  </ul>
                ) : (
                  <div className="order-card-picker__empty" role="status">
                    <span className="order-card-picker__empty-icon" aria-hidden="true">
                      <Search size={24} />
                    </span>
                    <p className="np-text-body-large-bold m-b-0">{t('common.noResultsFound')}</p>
                    <p className="np-text-body-default order-card-picker__empty-sub">
                      {t('orderCard.noResultsSub')}
                    </p>
                  </div>
                )}
              </section>
            ) : (
              <section className="order-card-stage" aria-labelledby="order-card-title">
                {activeStep === 'setup' && (
                  <CardSetupChoices
                    setup={setup}
                    progress={progress}
                    onChoose={chooseSetup}
                    accounts={debitAccounts}
                    accountId={debitAccount?.id ?? null}
                    onAccountChange={setSpendingAccountId}
                    creditAvailable={Boolean(creditAccount)}
                    designPermissions={
                      isSelf ? undefined : { designs: cardDesigns, onChange: setCardDesigns }
                    }
                  />
                )}
                {activeStep === 'design' && (
                  <OrderCardDesign
                    format={cardFormat}
                    design={selfDesign}
                    onChange={setSelfDesign}
                  />
                )}
                {activeStep === 'limits' && (
                  <OrderCardLimits
                    limits={limits}
                    onLimitsChange={setLimits}
                    showVendorLock={isSubscription}
                    vendor={vendor}
                    onVendorChange={setVendor}
                    isSelf={isSelf}
                    cardholderName={singleMember?.name.trim().split(/\s+/)[0]}
                  />
                )}
                {activeStep === 'controls' && (
                  <OrderCardControls
                    controls={effectiveControls}
                    onToggle={(key) =>
                      setControls((current) => ({ ...current, [key]: !current[key] }))
                    }
                    isSubscription={isSubscription}
                    hasPhysicalControls={hasPhysicalControls}
                    cardLabel={customLabel ?? suggestedLabel}
                    onCardLabelChange={setCustomLabel}
                    onResetCardLabel={customLabel === null ? undefined : () => setCustomLabel(null)}
                  />
                )}
              </section>
            )}
          </div>
          <div className="order-card-flow__footer">
            {reuseSetup && activeStep === 'cardholder' ? (
              <div className="grid grid-cols-2 gap-3">
                <Button
                  v2
                  size="lg"
                  priority="secondary"
                  block
                  disabled={continueDisabled}
                  onClick={continueFlow}
                >
                  {t('orderCard.continue')}
                </Button>
                <Button
                  v2
                  size="lg"
                  priority="primary"
                  block
                  disabled={continueDisabled || !selectedAccount || !limitsValid || !formatValid}
                  onClick={() => setActiveStep('review')}
                >
                  {t('orderCard.skipToReview')}
                </Button>
              </div>
            ) : (
              <Button
                v2
                size="lg"
                priority="primary"
                block
                disabled={continueDisabled}
                onClick={continueFlow}
              >
                {t(activeStep === 'controls' ? 'common.review' : 'orderCard.continue')}
              </Button>
            )}
          </div>
        </div>
      ) : (
        <section
          ref={reviewRef}
          tabIndex={-1}
          aria-label={t('orderCard.review.title')}
          className="order-card-summary outline-none"
          inert={cardLift > 0 ? '' : undefined}
        >
          <div ref={summaryScrollRef} className="order-card-summary__scroll">
            <div className="order-card-summary__inner">
              <OrderCardSummary
                members={selectedMembers}
                cardLabel={cardLabel}
                account={selectedAccount}
                type={cardType}
                use={cardUse}
                format={cardFormat}
                spendLimit={limitSummary || undefined}
                vendor={isSubscription ? vendor.trim() || undefined : undefined}
                controls={effectiveControls}
                artwork={artwork}
                walletCardRef={walletCardRef}
                cardLift={cardLift}
                onCardLiftComplete={landCard}
                onEditAccount={() => setActiveStep('setup')}
                onEditLimits={() => setActiveStep('limits')}
                onEditControls={() => setActiveStep('controls')}
              />
            </div>
          </div>
          <div className="sticky bottom-0 z-1 shrink-0 border-t border-[var(--color-border-neutral)] bg-[var(--color-background-screen)] px-4 pt-4 pb-6">
            <div className="order-card-summary__inner">
              <Button
                v2
                size="lg"
                priority="primary"
                block
                disabled={continueDisabled || cardLift > 0}
                onClick={finishOrder}
              >
                {t(
                  cardFormat === 'digital'
                    ? 'orderCard.review.createCard'
                    : 'orderCard.review.orderCard',
                )}
              </Button>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
