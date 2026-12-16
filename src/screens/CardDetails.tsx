import { useState, type ReactNode } from 'react'
import {
  Button,
  CardWidget,
  CircularButton,
  Input,
  ListItem,
  Modal,
  Switch,
} from '@transferwise/components'
import { CardDetail as CardDetailIcon, Dial, Edit, Freeze } from '@transferwise/icons'
import {
  cardDetailTransactions,
  cardStatusLabels,
  getCardStatus,
  type CardDetail,
} from '@shared/data/card-details'
import { formatCardMoney } from '@shared/data/credit-account'
import { CardLimitProgress } from '../components/CardLimitProgress'
import { CardLimitModal } from '../components/CardLimitModal'
import { CardThumbnail } from '../components/CardThumbnail'
import { SubscriptionCardArtwork } from '../components/SubscriptionCardArtwork'
import { TransactionAvatarContent } from '../components/TransactionAvatarContent'
import { useLanguage } from '../context/Language'
import './CardDetails.css'

const assetPathPrefix = '/assets/card-details'
const assets = {
  lock: `${assetPathPrefix}/32504.svg`,
  cog: `${assetPathPrefix}/a2155.svg`,
  unlock: `${assetPathPrefix}/2836f.svg`,
  label: `${assetPathPrefix}/5eaf0.svg`,
  replace: `${assetPathPrefix}/450d8.svg`,
  avatarMask: `${assetPathPrefix}/2bf41.svg`,
  avatarBorder: `${assetPathPrefix}/5c50a.svg`,
  alert: `${assetPathPrefix}/58241.svg`,
}

type Dialog =
  | 'pin'
  | 'details'
  | 'limit'
  | 'vendor'
  | 'controls'
  | 'unblock'
  | 'label'
  | 'replace'
  | 'transaction'
  | null

function DetailRow({
  title,
  icon,
  value,
  subtitle,
  onClick,
  transaction = false,
}: {
  title: string
  icon: ReactNode
  value?: ReactNode
  subtitle?: string
  onClick: () => void
  transaction?: boolean
}) {
  return (
    <ListItem
      className={`card-detail__row${transaction ? ' card-detail__row--transaction' : ''}`}
      title={title}
      subtitle={subtitle}
      valueTitle={value}
      media={<ListItem.AvatarView size={32}>{icon}</ListItem.AvatarView>}
      control={<ListItem.Navigation hideIndicator onClick={onClick} />}
    />
  )
}

export function CardDetails({
  card,
  onUpdate,
  onOpenTransactions,
  spendingLinks,
}: {
  card: CardDetail
  onUpdate: (changes: Partial<CardDetail>) => void
  onOpenTransactions: () => void
  spendingLinks?: ReactNode
}) {
  const { t } = useLanguage()
  const currency = card.currency ?? 'GBP'
  const money = (value: number) => formatCardMoney(value, currency)
  const [dialog, setDialog] = useState<Dialog>(null)
  const frozen = card.status === 'frozen'
  const [draft, setDraft] = useState('')
  const [onlinePayments, setOnlinePayments] = useState(true)
  const [contactless, setContactless] = useState(true)
  const [selectedTransaction, setSelectedTransaction] = useState(0)
  const [notice, setNotice] = useState('')
  const accountName = card.accountName ?? t((card.accountNameKey ?? 'home.currentAccount') as any)
  const remaining = Math.max(0, card.limit - card.spent)
  const cardType = `${card.type === 'physical' ? 'Physical' : 'Digital'}${card.fundingType === 'credit' ? ' credit' : ''}`
  const transactions = cardDetailTransactions.map((item, index) => ({
    ...item,
    vendor: index > 0 && card.vendor !== item.merchant ? card.vendor : undefined,
  }))
  const transaction = transactions[selectedTransaction]
  const closeDialog = () => setDialog(null)
  const openEdit = (type: 'label' | 'vendor') => {
    setDraft(type === 'label' ? card.title : (card.vendor ?? ''))
    setDialog(type)
  }
  const save = () => {
    if (dialog === 'label' && draft.trim()) onUpdate({ title: draft.trim() })
    else if (dialog === 'vendor') onUpdate({ vendor: draft.trim() || undefined })
    else return
    closeDialog()
  }
  const titles: Record<Exclude<Dialog, null>, string> = {
    pin: 'Show pin',
    details: 'Card details',
    limit: 'Update card limit',
    vendor: 'Vendor lock',
    controls: 'Card controls',
    unblock: 'Unblock PIN',
    label: 'Card label',
    replace: 'Replace card',
    transaction: transaction.vendor ?? transaction.merchant,
  }

  return (
    <div className="card-detail">
      <header className="card-detail__header">
        <div className="card-detail__identity">
          <div className={`card-detail__thumbnail${frozen ? ' card-detail__thumbnail--frozen' : ''}`}>
            {card.subscriptionId ? (
              <SubscriptionCardArtwork size="medium" merchant={card.vendor} />
            ) : (
              <CardThumbnail image={card.image ?? '/assets/business-card-styles/green.webp'} />
            )}
          </div>
          <div className="card-detail__heading">
            <p className="card-detail__status">
              {cardStatusLabels[getCardStatus(card)]}{card.holder && ` · ${card.holder}`}
            </p>
            <h1 className="card-detail__title">{card.title}</h1>
          </div>
        </div>
        <div className="card-detail__actions">
          <CircularButton icon={<Dial size={24} />} onClick={() => setDialog('pin')}>
            Show pin
          </CircularButton>
          <CircularButton icon={<CardDetailIcon size={24} />} onClick={() => setDialog('details')}>
            Card details
          </CircularButton>
          <CircularButton
            icon={<Freeze size={24} />}
            onClick={() => {
              onUpdate({ status: frozen ? 'active' : 'frozen' })
              setNotice(frozen ? 'Card unfrozen.' : 'Card frozen. New payments are paused.')
            }}
          >
            {frozen ? 'Unfreeze card' : 'Freeze card'}
          </CircularButton>
        </div>
        <span className="sr-only" role="status">{notice}</span>
      </header>

      <div className="card-detail__layout">
        <div className="card-detail__panels">
          <CardWidget
            className="card-detail__panel"
            spotlight="active"
            header={{ title: 'Card details', as: 'h2' }}
          >
            <div className="card-detail__facts">
              <ListItem as="div" title="Spending from" valueTitle={accountName} paddingY={8} />
              <ListItem as="div" title="Card type" valueTitle={cardType} paddingY={8} />
            </div>
          </CardWidget>

          <CardWidget
            className="card-detail__panel"
            spotlight="active"
            header={{ title: 'Manage card', as: 'h2' }}
          >
            <ul className="wds-list list-unstyled m-y-0">
              <DetailRow
                title="Card controls"
                icon={<img src={assets.cog} alt="" />}
                onClick={() => setDialog('controls')}
              />
              <DetailRow
                title="Unblock PIN"
                icon={<img src={assets.unlock} alt="" />}
                onClick={() => setDialog('unblock')}
              />
              <DetailRow
                title="Card label"
                icon={<img src={assets.label} alt="" />}
                onClick={() => openEdit('label')}
              />
              <DetailRow
                title="Replace card"
                icon={<img src={assets.replace} alt="" />}
                onClick={() => setDialog('replace')}
              />
            </ul>
          </CardWidget>
        </div>

        <div className="card-detail__panels">
          <CardWidget
            className="card-detail__panel"
            spotlight="active"
            header={{
              title: 'Card limit',
              as: 'h2',
              action: (
                <Button
                  v2
                  size="sm"
                  priority="secondary-neutral"
                  className="card-detail__update"
                  addonEnd={{ type: 'icon', value: <Edit size={16} /> }}
                  onClick={() => setDialog('limit')}
                >
                  Update
                </Button>
              ),
            }}
          >
            <div className="card-detail__limit">
              <p>{money(card.limit)} / month</p>
              <CardLimitProgress
                id={`detail-limit-${card.id}`}
                spent={card.spent}
                limit={card.limit}
                currency={currency}
              />
              <span>{remaining.toLocaleString('en-GB')} {currency} to go</span>
            </div>
            <ul className="wds-list list-unstyled m-y-0">
              <DetailRow
                title="Vendor lock"
                icon={<img src={assets.lock} alt="" />}
                value={card.vendor ?? 'Not set'}
                onClick={() => openEdit('vendor')}
              />
            </ul>
          </CardWidget>

          <CardWidget
            className="card-detail__panel"
            spotlight="active"
            header={{
              title: 'Recent transactions',
              as: 'h2',
              titleAction: { onClick: onOpenTransactions },
            }}
          >
            <ul className="wds-list list-unstyled m-y-0">
              {transactions.map((item, index) => (
                <DetailRow
                  key={index}
                  transaction
                  title={item.vendor ?? item.merchant}
                  subtitle={item.subtitle}
                  value={`${item.amount.toFixed(2)} ${currency}`}
                  icon={
                    <span className="card-detail__transaction-avatar">
                      <span
                        className="card-detail__avatar-image"
                        style={
                          item.receiptMissing
                            ? { maskImage: `url("${assets.avatarMask}")` }
                            : undefined
                        }
                      >
                        <TransactionAvatarContent
                          merchant={item.vendor}
                          logo={`${assetPathPrefix}/${item.image}`}
                          size={32}
                        />
                        <img
                          className="card-detail__avatar-border"
                          src={assets.avatarBorder}
                          alt=""
                        />
                      </span>
                      {item.receiptMissing && (
                        <span className="card-detail__receipt-badge">
                          <img src={assets.alert} alt="" />
                        </span>
                      )}
                    </span>
                  }
                  onClick={() => {
                    setSelectedTransaction(index)
                    setDialog('transaction')
                  }}
                />
              ))}
            </ul>
          </CardWidget>
        </div>
      </div>

      {dialog === 'limit' && <CardLimitModal card={card} onUpdate={onUpdate} onClose={closeDialog} />}
      <Modal
        open={dialog !== null && dialog !== 'limit'}
        onClose={closeDialog}
        title={dialog ? titles[dialog] : ''}
        body={
          <div className="card-detail__dialog">
            {(dialog === 'label' || dialog === 'vendor') && (
              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  save()
                }}
              >
                <label htmlFor="card-detail-edit">
                  {dialog === 'label'
                      ? 'Card label'
                      : 'Only allow payments to this vendor'}
                </label>
                <Input
                  id="card-detail-edit"
                  type="text"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  maxLength={80}
                />
                <Button
                  v2
                  type="submit"
                  priority="primary"
                  block
                  disabled={dialog === 'label' && !draft.trim()}
                >
                  Save changes
                </Button>
              </form>
            )}
            {dialog === 'pin' && (
              <>
                <p className="card-detail__demo-note">Prototype PIN — not a real card PIN</p>
                <p className="card-detail__pin">4829</p>
              </>
            )}
            {dialog === 'details' && (
              <>
                <p className="card-detail__demo-note">Demo card details</p>
                <dl>
                  <dt>Cardholder</dt>
                  <dd>{card.holder ?? card.title}</dd>
                  <dt>Card number</dt>
                  <dd>•••• •••• •••• {card.lastFour ?? '4829'}</dd>
                  <dt>Card type</dt>
                  <dd>{cardType}</dd>
                  <dt>Spending from</dt>
                  <dd>{accountName}</dd>
                </dl>
                {spendingLinks}
              </>
            )}
            {dialog === 'controls' && (
              <>
                <div className="card-detail__control">
                  <span id="online-payments-label">Online payments</span>
                  <Switch
                    aria-labelledby="online-payments-label"
                    checked={onlinePayments}
                    onClick={() => setOnlinePayments(!onlinePayments)}
                  />
                </div>
                <div className="card-detail__control">
                  <span id="contactless-label">Contactless payments</span>
                  <Switch
                    aria-labelledby="contactless-label"
                    checked={contactless}
                    onClick={() => setContactless(!contactless)}
                  />
                </div>
                <p className="card-detail__demo-note">
                  These controls apply to this prototype only.
                </p>
              </>
            )}
            {dialog === 'unblock' && (
              <>
                <p>Your PIN isn’t blocked. You can keep using your card.</p>
                <Button v2 priority="primary" block onClick={closeDialog}>
                  Got it
                </Button>
              </>
            )}
            {dialog === 'replace' && (
              <>
                <p>
                  For this prototype, you can preview card management without replacing a real card.
                </p>
                <Button v2 priority="secondary-neutral" block onClick={closeDialog}>
                  Keep this card
                </Button>
              </>
            )}
            {dialog === 'transaction' && (
              <>
                <p className="card-detail__transaction-amount">
                  {transaction.amount.toFixed(2)} {currency}
                </p>
                <dl>
                  <dt>Card</dt>
                  <dd className="flex items-center gap-2">
                    {card.subscriptionId && <SubscriptionCardArtwork size="small" />}
                    <span>•••• {card.lastFour ?? '4829'}</span>
                  </dd>
                  <dt>Status</dt>
                  <dd>Completed</dd>
                  <dt>Receipt</dt>
                  <dd>{transaction.receiptMissing ? 'Receipt needed' : 'No receipt requested'}</dd>
                </dl>
              </>
            )}
          </div>
        }
      />
    </div>
  )
}
