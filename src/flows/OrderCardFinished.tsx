'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Image from '@/components/PrototypeImage'
import { Button, IconButton, Modal } from '@transferwise/components'
import { Check, Clock, Cross } from '@transferwise/icons'
import { CardL, type OrderCardArtwork } from '../components/WiseCardArtwork'
import { useLanguage } from '../context/Language'
import { DEFAULT_SELF_DESIGN, selfCardArtwork } from './OrderCardDesign'

type CardArtworkProps = {
  cardFormat: 'digital' | 'physical'
  cardType: 'debit' | 'credit'
  artwork?: OrderCardArtwork
}

const progressKeys = [
  'orderCard.confirmationStep.ordered',
  'orderCard.confirmationStep.limitSet',
  'orderCard.confirmationStep.controlsSet',
  'orderCard.confirmationStep.readyToUse',
] as const

function CardArtwork({ cardFormat, cardType, artwork }: CardArtworkProps) {
  const { t } = useLanguage()
  return (
    <div className="order-card-confirmation__card relative aspect-[298/188] w-full">
      <CardL artwork={artwork ?? selfCardArtwork(cardFormat, DEFAULT_SELF_DESIGN)} />
      {artwork?.format !== 'subscription' && (
        <span className="order-card-confirmation__entrance absolute bottom-3.5 left-[18px] text-[10px] leading-none font-semibold tracking-[0.12em] text-[#9fe870] uppercase">
          {t(`orderCard.cardType.${cardType}`)}
        </span>
      )}
    </div>
  )
}

export function OrderCardFinished({
  cardFormat,
  cardType,
  artwork,
  fromWallet,
  cardCount,
  recipientNames,
  onClose,
  onStartNew,
  onReuse,
}: CardArtworkProps & {
  fromWallet?: DOMRect
  cardCount: number
  recipientNames: string[]
  onClose: () => void
  onStartNew: () => void
  onReuse: () => void
}) {
  const { t } = useLanguage()
  const [showCreateAgain, setShowCreateAgain] = useState(false)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const needsActivation = recipientNames.length > 0
  const firstName = recipientNames[0]?.trim().split(/\s+/)[0] ?? ''
  const namedCardholder = cardCount === 1 && needsActivation
  const activationStatus =
    recipientNames.length === 1
      ? t('orderCard.confirmationStep.namedCardholder', { name: firstName })
      : t('orderCard.confirmationStep.teamActivation')

  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true })
  }, [])

  useLayoutEffect(() => {
    const card = cardRef.current
    if (!card || !fromWallet || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      return

    const destination = card.getBoundingClientRect()
    const x = fromWallet.x + fromWallet.width / 2 - (destination.x + destination.width / 2)
    const y = fromWallet.y + fromWallet.height / 2 - (destination.y + destination.height / 2)
    const scale = fromWallet.width / destination.width
    // Invert the final layout before paint so the first frame matches the lifted card.
    const flight = card.animate(
      [
        { transform: `translate(${x}px, ${y}px) rotate(-2.02deg) scale(${scale})` },
        { transform: 'translate(0, 0) rotate(0deg) scale(1)' },
      ],
      { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    )
    return () => flight.cancel()
  }, [fromWallet])

  return (
    <section
      aria-labelledby="order-card-finished-title"
      data-from-wallet={fromWallet ? '' : undefined}
      className="fixed inset-0 z-100 overflow-y-auto bg-[var(--color-background-screen)] text-center"
    >
      <IconButton
        priority="tertiary"
        aria-label={t('orderCard.finished.close')}
        onClick={onClose}
        className="order-card-confirmation__entrance absolute top-4 right-4 z-3 sm:top-6 sm:right-6"
      >
        <Cross size={24} />
      </IconButton>
      <div className="flex min-h-full flex-col items-center gap-2 px-4 pt-6 pb-8 sm:justify-center sm:p-8">
        <div aria-hidden="true" className="relative aspect-[368/244] w-full max-w-[368px] shrink-0">
          <Image
            src="/assets/order-card-finished/confetti-business.webp"
            width={1000}
            height={1000}
            alt=""
            loading="eager"
            className="order-card-confirmation__entrance pointer-events-none absolute top-[30%] -left-[8%] z-2 w-[46%] [block-size:auto]!"
          />
          <div
            ref={cardRef}
            className="absolute inset-x-[9.51%] top-[2.87%] z-1 [--order-card-float-delay:600ms]"
          >
            <CardArtwork cardFormat={cardFormat} cardType={cardType} artwork={artwork} />
          </div>
        </div>
        <div className="order-card-confirmation__entrance flex w-full max-w-[680px] flex-col items-center">
          <h1
            id="order-card-finished-title"
            ref={titleRef}
            tabIndex={-1}
            className="np-text-title-section m-0! outline-none"
          >
            {namedCardholder
              ? t('orderCard.confirmationStep.cardSetUp', { name: firstName })
              : t('orderCard.confirmationTitle', { count: cardCount })}
          </h1>
          <p className="np-text-body-large mt-3! mb-6! text-[var(--color-content-secondary)]">
            {needsActivation
              ? t('orderCard.confirmationDescription')
              : t('orderCard.confirmationDescriptionSelf')}
          </p>
          <div
            role="group"
            aria-label={t('orderCard.confirmationProgressLabel')}
            className="relative mb-6 grid w-full max-w-96 gap-4 text-left sm:max-w-none sm:grid-cols-4 sm:gap-0 sm:text-center"
          >
            <div
              aria-hidden="true"
              className="absolute inset-x-[12.5%] top-3.5 h-1 overflow-hidden rounded-full bg-[var(--color-border-neutral)] max-sm:hidden"
            >
              <div
                className={`order-card-confirmation__progress-line h-full origin-left rounded-full bg-[var(--color-interactive-accent)] ${needsActivation ? 'w-2/3' : 'w-full'}`}
              />
            </div>
            {progressKeys.map((key, index) => {
              const isLast = index === progressKeys.length - 1
              const complete = !isLast || !needsActivation
              return (
                <div
                  key={key}
                  className="relative grid min-w-0 grid-cols-[32px_1fr] items-center gap-x-3 gap-y-1 sm:flex sm:flex-col"
                >
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className={`absolute start-3.5 top-4 -bottom-8 w-1 sm:hidden ${
                        needsActivation && index === progressKeys.length - 2
                          ? 'bg-[var(--color-border-neutral)]'
                          : 'bg-[var(--color-interactive-accent)]'
                      }`}
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className={`relative row-span-2 flex size-8 items-center justify-center self-start rounded-full border-2 sm:mb-1 sm:self-auto ${
                      complete
                        ? 'border-[var(--color-interactive-accent)] bg-[var(--color-interactive-accent)] text-[var(--color-interactive-control)]'
                        : 'border-[var(--color-border-neutral)] bg-[var(--color-background-screen)] text-[var(--color-content-secondary)]'
                    }`}
                  >
                    {complete ? <Check size={16} /> : <Clock size={16} />}
                  </span>
                  <span className="np-text-body-default-bold">{t(key)}</span>
                  {isLast && (
                    <span className="np-text-body-default whitespace-pre-line text-[var(--color-content-secondary)]">
                      {complete ? t('orderCard.confirmationStep.complete') : activationStatus}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
          <div className="grid w-full max-w-96 gap-2 sm:grid-cols-2">
            <Button
              v2
              size="lg"
              priority="secondary"
              block
              onClick={() => setShowCreateAgain(true)}
            >
              {t('orderCard.orderAgain')}
            </Button>
            <Button v2 size="lg" priority="primary" block onClick={onClose}>
              {t('orderCard.done')}
            </Button>
          </div>
          <p className="mt-4! mb-0! text-xs text-[var(--color-content-secondary)]">
            {t('orderCard.finished.previewNote')}
          </p>
        </div>
      </div>

      <Modal
        open={showCreateAgain}
        onClose={() => setShowCreateAgain(false)}
        size="md"
        scroll="content"
        title={t('orderCard.orderAgain')}
        body={
          <div className="flex flex-col items-center gap-6 py-2 text-center">
            <div aria-hidden="true" className="w-full max-w-[min(240px,80%)]">
              <CardArtwork cardFormat={cardFormat} cardType={cardType} artwork={artwork} />
            </div>
            <p className="np-text-body-default m-0! text-[var(--color-content-secondary)]">
              {t('orderCard.orderAgainDescription')}
            </p>
          </div>
        }
        footer={
          <div className="flex w-full flex-wrap justify-end gap-2">
            <Button v2 size="md" priority="secondary" onClick={onStartNew}>
              {t('orderCard.orderFromBeginning')}
            </Button>
            <Button v2 size="md" priority="primary" onClick={onReuse}>
              {t('orderCard.orderWithSameSetup')}
            </Button>
          </div>
        }
      />
    </section>
  )
}
