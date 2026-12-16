'use client'

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import Image from '@/components/PrototypeImage'
import {
  Button, CardContainer, CardWidget, CircularButton, IconButton, Input, ListItem, Modal,
} from '@transferwise/components'
import { Cross } from '@transferwise/icons'
import type { CardDetail } from '@shared/data/card-details'
import { formatCardMoney } from '@shared/data/credit-account'
import { CardLimitProgress } from './CardLimitProgress'
import { CardLimitModal } from './CardLimitModal'
import './BusinessCardPanel.css'

const assetPathPrefix = '/assets/card-details'
type Dialog = 'pin' | 'details' | 'limit' | 'vendor' | null

function PanelIcon({ name, size, label = '' }: { name: string; size: 16 | 18 | 28; label?: string }) {
  return <span className={`business-card-selection__icon business-card-selection__icon--${size}`}>
    <Image src={`${assetPathPrefix}/${name}`} alt={label} width={size} height={size} loading="eager" />
  </span>
}

export function BusinessCardPanel({ card, onUpdate, onClose, onNavigateCard, spendingLinks }: {
  card: CardDetail & { holder: string; image: string; lastFour: string; account: string }
  onUpdate: (changes: Partial<CardDetail>) => void
  onClose: () => void
  onNavigateCard?: (cardId: string) => void
  spendingLinks?: ReactNode
}) {
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const [dialog, setDialog] = useState<Dialog>(null)
  const currency = card.currency ?? 'GBP'
  const money = (value: number) => formatCardMoney(value, currency)
  const [draft, setDraft] = useState('')
  const [notice, setNotice] = useState('')
  const frozen = card.status === 'frozen'
  const remaining = Math.max(0, card.limit - card.spent)
  const titles = {
    pin: 'Show pin', details: 'Card details', limit: 'Update card limit', vendor: 'Vendor lock',
  }

  useEffect(() => {
    closeButtonRef.current?.focus()
  }, [])

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !dialog) onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [dialog, onClose])

  const edit = (type: 'limit' | 'vendor') => {
    setDraft(type === 'limit' ? String(card.limit) : card.vendor ?? '')
    setDialog(type)
  }
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (dialog === 'vendor') {
      onUpdate({ vendor: draft.trim() || undefined })
      setNotice('Vendor lock updated.')
    } else return
    setDialog(null)
  }

  return <CardContainer as="section" padding="none" className="business-card-selection" aria-label={`${card.title}, card ending ${card.lastFour}`}>
    <div className="business-card-panel__close">
      <IconButton ref={closeButtonRef} size={32} priority="minimal" aria-label="Close card panel" onClick={onClose}>
        <Cross size={16} />
      </IconButton>
    </div>
    <div className={`business-card-selection__preview${frozen ? ' business-card-selection__preview--frozen' : ''}`}>
      <Image className="business-card-selection__shadow" src="/assets/card-panel/448bf.svg" width={368} height={318} alt="" loading="eager" />
      <Image
        className="business-card-selection__image"
        src={card.image}
        width={298}
        height={188}
        sizes="(max-width: 350px) 85vw, 298px"
        alt={`Wise ${card.type} card ending ${card.lastFour}`}
      />
      {frozen && <span className="business-card-selection__frozen">Card frozen</span>}
    </div>
    <div className="business-card-selection__actions">
      <CircularButton icon={<PanelIcon name="18135.svg" size={28} label="Show pin" />} onClick={() => setDialog('pin')}>Show pin</CircularButton>
      <CircularButton icon={<PanelIcon name="712cd.svg" size={28} label="Card details" />} onClick={() => setDialog('details')}>Card details</CircularButton>
      <CircularButton icon={<PanelIcon name="fc043.svg" size={28} label={frozen ? 'Unfreeze card' : 'Freeze card'} />} onClick={() => {
        onUpdate({ status: frozen ? 'active' : 'frozen' })
        setNotice(frozen ? 'Card unfrozen in this prototype.' : 'Card frozen in this prototype. New payments are paused.')
      }}>{frozen ? 'Unfreeze card' : 'Freeze card'}</CircularButton>
    </div>

    <Button
      v2
      as="a"
      href={`/cards/${card.id}`}
      size="sm"
      priority="secondary-neutral"
      onClick={event => {
        if (!onNavigateCard || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        onNavigateCard(card.id)
      }}
    >
      View card details
    </Button>

    <CardWidget className="business-card-selection__limit-card" header={{
      title: 'Card limit', as: 'h3',
      action: <Button v2 size="sm" priority="secondary-neutral" className="business-card-selection__update" addonEnd={{ type: 'icon', value: <PanelIcon name="996a0.svg" size={16} /> }} onClick={() => edit('limit')}>Update</Button>,
    }}>
      <div className="business-card-selection__limit">
        <p className="business-card-selection__amount">{money(card.limit)} / month</p>
        <CardLimitProgress id={`selected-limit-${card.id}`} spent={card.spent} limit={card.limit} currency={currency} />
        <p className="business-card-selection__remaining">{remaining.toLocaleString('en-GB')} {currency} to go</p>
      </div>
      <ul className="wds-list list-unstyled m-y-0 business-card-selection__vendor-list">
        <ListItem
          className="business-card-selection__vendor"
          title="Vendor lock"
          valueTitle={<span className="business-card-selection__vendor-value">{card.vendor || 'Not set'}<PanelIcon name="36577.svg" size={16} /></span>}
          paddingY={12}
          media={<ListItem.AvatarView size={32}><PanelIcon name="32504.svg" size={18} /></ListItem.AvatarView>}
          control={<ListItem.Navigation hideIndicator onClick={() => edit('vendor')} />}
        />
      </ul>
    </CardWidget>
    {spendingLinks}
    <span className="sr-only" role="status">{notice}</span>
    {dialog === 'limit' && <CardLimitModal card={card} onClose={() => setDialog(null)} onUpdate={changes => {
      onUpdate(changes)
      setNotice('Card limit updated.')
    }} />}
    <Modal open={dialog !== null && dialog !== 'limit'} onClose={() => setDialog(null)} title={dialog ? titles[dialog] : ''} body={
      <div className="business-card-selection__dialog">
        {dialog === 'vendor' && <form onSubmit={save} className="flex flex-col gap-4">
          <label htmlFor="selected-card-edit">Only allow payments to this vendor</label>
          <Input id="selected-card-edit" type="text" value={draft} onChange={event => setDraft(event.target.value)} maxLength={80} />
          <p>Leave this blank to remove the vendor lock.</p>
          <Button v2 type="submit" priority="primary" block>Save changes</Button>
        </form>}
        {dialog === 'pin' && <><p>Prototype PIN — not a real card PIN</p><p className="business-card-selection__pin">4829</p></>}
        {dialog === 'details' && <><p>Demo card details</p><dl>
          <dt>Cardholder</dt><dd>{card.holder}</dd>
          <dt>Card number</dt><dd>•••• •••• •••• {card.lastFour}</dd>
          <dt>Card type</dt><dd>{card.type === 'physical' ? 'Physical' : 'Digital'}{card.fundingType === 'credit' ? ' credit' : ''}</dd>
          <dt>Spending from</dt><dd>{card.account}</dd>
        </dl></>}
      </div>
    } />
  </CardContainer>
}
