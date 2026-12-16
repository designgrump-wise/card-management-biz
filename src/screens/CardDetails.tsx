import { useState, type ReactNode } from 'react'
import {
  Button,
  CardContainer,
  CardWidget,
  CircularButton,
  Input,
  ListItem,
  Modal,
  Switch,
} from '@transferwise/components'
import { cardDetailTransactions, type CardDetail } from '@shared/data/card-details'
import { formatCardMoney } from '@shared/data/credit-account'
import { CardLimitProgress } from '../components/CardLimitProgress'
import { CardLimitModal } from '../components/CardLimitModal'
import { SubscriptionCardArtwork } from '../components/SubscriptionCardArtwork'
import { TransactionAvatarContent } from '../components/TransactionAvatarContent'
import { useLanguage } from '../context/Language'
import './CardDetails.css'

const assetPathPrefix = '/assets/card-details'
const assets = {
  texture: `${assetPathPrefix}/c8dbb.webp`,
  logo: `${assetPathPrefix}/2c76e.svg`,
  shadow: `${assetPathPrefix}/87375.svg`,
  overlay: `${assetPathPrefix}/6bc97.svg`,
  overlay1: `${assetPathPrefix}/17bbb.svg`,
  pin: `${assetPathPrefix}/18135.svg`,
  card: `${assetPathPrefix}/712cd.svg`,
  freeze: `${assetPathPrefix}/fc043.svg`,
  edit: `${assetPathPrefix}/996a0.svg`,
  lock: `${assetPathPrefix}/32504.svg`,
  cog: `${assetPathPrefix}/a2155.svg`,
  unlock: `${assetPathPrefix}/2836f.svg`,
  label: `${assetPathPrefix}/5eaf0.svg`,
  replace: `${assetPathPrefix}/450d8.svg`,
  transactions: `${assetPathPrefix}/9a526.svg`,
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
  spendingLinks,
}: {
  card: CardDetail
  onUpdate: (changes: Partial<CardDetail>) => void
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
  const transaction = cardDetailTransactions[selectedTransaction]
  const closeDialog = () => setDialog(null)
  const openEdit = (type: 'limit' | 'label' | 'vendor') => {
    setDraft(
      type === 'limit' ? String(card.limit) : type === 'label' ? card.title : (card.vendor ?? ''),
    )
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
    transaction: transaction.merchant,
  }

  return (
    <div className="card-detail">
      <h1 className="card-detail__title">{card.title}</h1>
      <div className="card-detail__layout">
        <CardContainer className="card-detail__hero" spotlight="active">
          <div className={`card-detail__artwork${frozen ? ' card-detail__artwork--frozen' : ''}`}>
            {!card.subscriptionId && (
              <img className="card-detail__shadow" src={assets.shadow} alt="" />
            )}
            {card.subscriptionId ? (
              <SubscriptionCardArtwork merchant={card.vendor} />
            ) : card.image ? (
              <img
                className="card-detail__card-image"
                src={card.image}
                alt={`Wise ${card.type} card ending ${card.lastFour}`}
              />
            ) : (
              <div
                className="card-detail__digital-card"
                role="img"
                aria-label="Wise purple digital business card"
              >
                <img className="card-detail__texture" src={assets.texture} alt="" />
                <img className="card-detail__logo" src={assets.logo} alt="" />
                <span
                  className="card-detail__overlays"
                  style={{ maskImage: `url("${assets.overlay}"), url("${assets.overlay1}")` }}
                />
              </div>
            )}
            {frozen && <span className="card-detail__frozen-label">Card frozen</span>}
          </div>
          <div className="card-detail__actions">
            <CircularButton
              icon={
                <span style={{ display: 'block', inlineSize: 32, blockSize: 32, flexShrink: 0 }}>
                  <img src={assets.pin} alt="" style={{ borderRadius: 0, objectFit: 'contain' }} />
                </span>
              }
              onClick={() => setDialog('pin')}
            >
              Show pin
            </CircularButton>
            <CircularButton
              icon={
                <span style={{ display: 'block', inlineSize: 32, blockSize: 32, flexShrink: 0 }}>
                  <img src={assets.card} alt="" style={{ borderRadius: 0, objectFit: 'contain' }} />
                </span>
              }
              onClick={() => setDialog('details')}
            >
              Card details
            </CircularButton>
            <CircularButton
              icon={
                <span style={{ display: 'block', inlineSize: 32, blockSize: 32, flexShrink: 0 }}>
                  <img
                    src={assets.freeze}
                    alt=""
                    style={{ borderRadius: 0, objectFit: 'contain' }}
                  />
                </span>
              }
              onClick={() => {
                onUpdate({ status: frozen ? 'active' : 'frozen' })
                setNotice(frozen ? 'Card unfrozen.' : 'Card frozen. New payments are paused.')
              }}
            >
              {frozen ? 'Unfreeze card' : 'Freeze card'}
            </CircularButton>
          </div>
          <dl className="card-detail__facts">
            <div>
              <dt>Spending from</dt>
              <dd>{accountName}</dd>
            </div>
            <div>
              <dt>Card type</dt>
              <dd>{card.type === 'physical' ? 'Physical' : 'Digital'}{card.fundingType === 'credit' ? ' credit' : ''}</dd>
            </div>
            {card.lastFour && (
              <div>
                <dt>Card number</dt>
                <dd>•••• {card.lastFour}</dd>
              </div>
            )}
          </dl>
          <span className="sr-only" role="status">
            {notice}
          </span>
        </CardContainer>

        <div className="card-detail__panels">
          {spendingLinks}
          <CardWidget
            className="card-detail__panel"
            header={{
              title: 'Card limit',
              as: 'h2',
              action: (
                <Button
                  v2
                  size="sm"
                  priority="secondary-neutral"
                  className="card-detail__update"
                  addonEnd={{ type: 'icon', value: <img src={assets.edit} alt="" /> }}
                  onClick={() => openEdit('limit')}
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
                icon={
                  <span style={{ display: 'block', inlineSize: 18, blockSize: 18, flexShrink: 0 }}>
                    <img
                      src={assets.lock}
                      alt=""
                      style={{ borderRadius: 0, objectFit: 'contain' }}
                    />
                  </span>
                }
                value={card.vendor ?? 'Not set'}
                onClick={() => openEdit('vendor')}
              />
            </ul>
          </CardWidget>

          <CardWidget className="card-detail__panel" header={{ title: 'Manage card', as: 'h2' }}>
            <ul className="wds-list list-unstyled m-y-0">
              <DetailRow
                title="Card controls"
                icon={
                  <span style={{ display: 'block', inlineSize: 18, blockSize: 18, flexShrink: 0 }}>
                    <img
                      src={assets.cog}
                      alt=""
                      style={{ borderRadius: 0, objectFit: 'contain' }}
                    />
                  </span>
                }
                onClick={() => setDialog('controls')}
              />
              <DetailRow
                title="Unblock PIN"
                icon={
                  <span style={{ display: 'block', inlineSize: 18, blockSize: 18, flexShrink: 0 }}>
                    <img
                      src={assets.unlock}
                      alt=""
                      style={{ borderRadius: 0, objectFit: 'contain' }}
                    />
                  </span>
                }
                onClick={() => setDialog('unblock')}
              />
              <DetailRow
                title="Card label"
                icon={
                  <span style={{ display: 'block', inlineSize: 18, blockSize: 18, flexShrink: 0 }}>
                    <img
                      src={assets.label}
                      alt=""
                      style={{ borderRadius: 0, objectFit: 'contain' }}
                    />
                  </span>
                }
                onClick={() => openEdit('label')}
              />
              <DetailRow
                title="Replace card"
                icon={
                  <span style={{ display: 'block', inlineSize: 18, blockSize: 18, flexShrink: 0 }}>
                    <img
                      src={assets.replace}
                      alt=""
                      style={{ borderRadius: 0, objectFit: 'contain' }}
                    />
                  </span>
                }
                onClick={() => setDialog('replace')}
              />
            </ul>
          </CardWidget>

          <CardWidget
            className="card-detail__panel"
            header={{
              title: (
                <span className="card-detail__transactions-title">
                  Transactions <img src={assets.transactions} alt="" />
                </span>
              ),
              as: 'h2',
            }}
          >
            <ul className="wds-list list-unstyled m-y-0">
              {cardDetailTransactions.map((item, index) => (
                <DetailRow
                  key={index}
                  transaction
                  title={index > 0 ? (card.vendor ?? item.merchant) : item.merchant}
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
                          merchant={index > 0 ? (card.vendor ?? item.merchant) : item.merchant}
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
                  <dd>{card.type === 'physical' ? 'Physical' : 'Digital'}{card.fundingType === 'credit' ? ' credit' : ''}</dd>
                  <dt>Spending from</dt>
                  <dd>{accountName}</dd>
                </dl>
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
