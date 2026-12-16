import { useRef, useState, type ChangeEvent, type ReactNode } from "react"
import {
  Body,
  Button,
  CardContainer,
  DefinitionList,
  Display,
  ListItem,
  Modal,
  SelectInput,
  TextArea,
  Title,
  Tooltip,
  useSnackbar,
} from "@transferwise/components"
import { Flag } from "@wise/art"
import {
  categoryBudgets,
  spendCategories,
  type SpendCategory,
} from "@shared/data/budgets-data"
import type { Transaction } from "@shared/data/transactions"
import { useTransactionActivity } from "../context/TransactionActivity"
import { TransactionAvatarContent } from "../components/TransactionAvatarContent"
import "./TransactionDetails.css"

const assetPathPrefix = "/assets/transaction-details"
const assets = {
  amazon: `${assetPathPrefix}/2247b.png`,
  sourceMask: `${assetPathPrefix}/ab4e1.svg`,
  wise: `${assetPathPrefix}/6348c.svg`,
  flagMask: `${assetPathPrefix}/9b9cf.svg`,
  flag: `${assetPathPrefix}/60ed8.svg`,
  avatarBorder: `${assetPathPrefix}/be919.svg`,
  arrow: `${assetPathPrefix}/03606.svg`,
  split: `${assetPathPrefix}/ee65a.svg`,
  help: `${assetPathPrefix}/dbb80.svg`,
  rateHelp: `${assetPathPrefix}/b2dbd.svg`,
  category: `${assetPathPrefix}/ae606.svg`,
  upload: `${assetPathPrefix}/18c67.svg`,
  note: `${assetPathPrefix}/5eaf0.svg`,
}

type Dialog = "category" | "note" | "receipt" | "split" | "help" | null

type DetailRow = {
  label: string
  value: ReactNode
}

function DetailsCard({
  title,
  rows,
  payment = false,
}: {
  title: string
  rows: DetailRow[]
  payment?: boolean
}) {
  return (
    <CardContainer
      padding="md"
      className={`transaction-details__card${
        payment ? " transaction-details__card--payment" : ""
      }`}
    >
      <Title as="h2" type="title-body">
        {title}
      </Title>
      <DefinitionList
        layout="HORIZONTAL_JUSTIFIED"
        definitions={rows.map((row) => ({
          key: row.label,
          title: row.label,
          value: row.value,
        }))}
      />
    </CardContainer>
  )
}

function DetailAction({
  title,
  subtitle,
  icon,
  onClick,
  category = false,
}: {
  title: string
  subtitle: string
  icon: string
  onClick: () => void
  category?: boolean
}) {
  return (
    <ListItem
      as="div"
      spotlight={category ? undefined : "inactive"}
      className={`transaction-details__action ${
        category
          ? "transaction-details__action--category"
          : "transaction-details__action--prompt"
      }`}
      title={title}
      subtitle={subtitle}
      media={
        <ListItem.AvatarView
          size={32}
          className="transaction-details__action-avatar"
        >
          <img src={icon} alt="" />
        </ListItem.AvatarView>
      }
      control={<ListItem.Navigation onClick={onClick} />}
    />
  )
}

export function TransactionDetails({
  transaction,
  onViewBudget,
}: {
  transaction: Transaction
  onViewBudget: (category: SpendCategory) => void
}) {
  const { getRecord, updateRecord } = useTransactionActivity()
  const record = getRecord(transaction)
  const category = record.category ?? transaction.category ?? "General"
  const [dialog, setDialog] = useState<Dialog>(null)
  const [draftCategory, setDraftCategory] = useState<SpendCategory>(category)
  const [draftNote, setDraftNote] = useState(record.note ?? "")
  const [people, setPeople] = useState(2)
  const [receiptError, setReceiptError] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)
  const snackbar = useSnackbar()
  const amount = transaction.amount.replace(/^[+\-−]\s*/, "")
  const numericAmount = Number(amount.replace(/[^0-9.]/g, ""))
  const minorUnits = Math.round(numericAmount * 100)
  const shares = Array.from(
    { length: people },
    (_, index) =>
      (Math.floor(minorUnits / people) +
        (index < minorUnits % people ? 1 : 0)) /
      100,
  )
  const date = transaction.dateISO
    ? new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(`${transaction.dateISO}T12:00:00Z`))
    : transaction.date
  const merchantImage =
    transaction.name === "Amazon" ? assets.amazon : transaction.imgSrc
  const dialogTitle = {
    category: "Change category",
    note: record.note ? "Edit note" : "Add a note",
    receipt: "Transaction receipt",
    split: "Split this transaction",
    help: "About this transaction",
  }

  function selectReceipt(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return
    if (!["application/pdf", "image/jpeg", "image/png"].includes(file.type)) {
      setReceiptError("Choose a PDF, JPEG or PNG file.")
      return
    }
    if (file.size >= 5_000_000) {
      setReceiptError("Choose a file smaller than 5MB.")
      return
    }
    setReceiptError("")
    updateRecord(transaction, { receipt: file })
    snackbar({
      text: "Receipt attached for this preview. It isn’t uploaded to a server.",
    })
  }

  async function copySplit() {
    try {
      await navigator.clipboard.writeText(
        [
          `${transaction.name}: ${amount}`,
          ...shares.map(
            (share, index) =>
              `Person ${index + 1}: ${share.toFixed(2)} ${transaction.currency}`,
          ),
        ].join("\n"),
      )
      snackbar({ text: "Split breakdown copied. No money has been moved." })
      setDialog(null)
    } catch {
      snackbar({
        text: "Couldn’t copy the breakdown. You can read the amounts in this dialog.",
      })
    }
  }

  return (
    <section
      className="transaction-details"
      aria-labelledby="transaction-details-amount"
      data-node-id="2045:4106"
    >
      <header className="transaction-details__hero">
        <div className="transaction-details__summary">
          <Display
            as="h1"
            type="display-number-small"
            className="transaction-details__amount"
            id="transaction-details-amount"
          >
            {amount}
          </Display>
          <div
            className="transaction-details__route"
            aria-label={`${transaction.currency} account to ${transaction.name}`}
          >
            <span className="transaction-details__chip">
              <span
                className="transaction-details__source-avatars"
                aria-hidden="true"
              >
                <span
                  className="transaction-details__wise"
                  style={{ maskImage: `url("${assets.sourceMask}")` }}
                >
                  <img src={assets.wise} alt="" />
                </span>
                <span className="transaction-details__flag">
                  {transaction.currency === "GBP" ? (
                    <span
                      className="transaction-details__flag-content"
                      style={{ maskImage: `url("${assets.flagMask}")` }}
                    >
                      <img src={assets.flag} alt="" />
                    </span>
                  ) : (
                    <Flag
                      code={transaction.currency}
                      intrinsicSize={24}
                      loading="eager"
                    />
                  )}
                  <img
                    className="transaction-details__avatar-border"
                    src={assets.avatarBorder}
                    alt=""
                  />
                </span>
              </span>
            </span>
            <img src={assets.arrow} alt="" />
            <span className="transaction-details__chip transaction-details__chip--merchant">
              <span
                className="transaction-details__merchant-avatar"
                aria-hidden="true"
              >
                <TransactionAvatarContent merchant={transaction.name} logo={merchantImage} size={24} />
                <img
                  className="transaction-details__avatar-border"
                  src={assets.avatarBorder}
                  alt=""
                />
              </span>
              <span>{transaction.name}</span>
            </span>
          </div>
        </div>
        <div className="transaction-details__hero-actions">
          <Button
            v2
            size="sm"
            priority="primary"
            onClick={() => setDialog("split")}
            addonStart={{
              type: "icon",
              value: <img src={assets.split} alt="" />,
            }}
          >
            Split this transaction
          </Button>
          <Button
            v2
            size="sm"
            priority="secondary-neutral"
            className="transaction-details__help"
            aria-label="Help with this transaction"
            onClick={() => setDialog("help")}
          >
            <img src={assets.help} alt="" />
          </Button>
        </div>
      </header>

      <div className="transaction-details__columns">
        <div className="transaction-details__facts">
          <DetailsCard
            title="Transaction details"
            rows={[
              { label: "Date", value: date },
              { label: "Merchant", value: transaction.name },
              { label: "Location", value: "Not provided" },
              { label: "Card", value: "Not provided" },
              { label: "Authorised via", value: "Not provided" },
            ]}
          />
          <DetailsCard
            title="How you paid"
            payment
            rows={[
              {
                label: transaction.accountName ?? "Current account",
                value: amount,
              },
              {
                label: "ECB Rate",
                value: (
                  <span className="transaction-details__rate">
                    Not provided
                    <Tooltip label="Any comparison with the European Central Bank rate will appear here when exchange-rate details are available.">
                      <button
                        type="button"
                        aria-label="About the ECB rate"
                        className="transaction-details__rate-help"
                      >
                        <img src={assets.rateHelp} alt="" />
                      </button>
                    </Tooltip>
                  </span>
                ),
              },
              { label: "Transaction number", value: "Not provided" },
            ]}
          />
        </div>
        <CardContainer
          padding="md"
          className="transaction-details__organise"
          data-node-id="2045:4144"
        >
          <DetailAction
            category
            title={category}
            subtitle="Change category"
            icon={assets.category}
            onClick={() => {
              setDraftCategory(category)
              setDialog("category")
            }}
          />
          <div className="transaction-details__prompts">
            <DetailAction
              title={record.receipt ? "Receipt attached" : "Upload receipt"}
              subtitle={
                record.receipt?.name ?? "PDF, JPEG or PNG less than 5MB"
              }
              icon={assets.upload}
              onClick={() =>
                record.receipt
                  ? setDialog("receipt")
                  : inputRef.current?.click()
              }
            />
            <DetailAction
              title={record.note ? "Edit note" : "Add a note"}
              subtitle={record.note || "What was this for?"}
              icon={assets.note}
              onClick={() => {
                setDraftNote(record.note ?? "")
                setDialog("note")
              }}
            />
          </div>
          <input
            ref={inputRef}
            type="file"
            className="sr-only"
            accept="application/pdf,image/jpeg,image/png"
            aria-label="Attach a transaction receipt for this preview"
            onChange={selectReceipt}
          />
          {receiptError && (
            <Body className="transaction-details__error" role="alert">
              {receiptError}
            </Body>
          )}
        </CardContainer>
      </div>

      <Modal
        open={dialog !== null}
        title={dialog ? dialogTitle[dialog] : ""}
        onClose={() => setDialog(null)}
        body={
          <div className="transaction-details__dialog">
            {dialog === "category" && (
              <>
                <Body>
                  This is the category used in Team spend. Changing it
                  moves this transaction’s spend between categories in
                  this preview.
                </Body>
                <SelectInput
                  value={draftCategory}
                  items={spendCategories.map((value) => ({
                    type: "option" as const,
                    value,
                  }))}
                  onChange={setDraftCategory}
                  UNSAFE_triggerButtonProps={{
                    id: "transaction-budget-category",
                    "aria-label": "Category",
                    "aria-labelledby": undefined,
                    "aria-describedby": undefined,
                    "aria-invalid": undefined,
                  }}
                />
                <Body className="transaction-details__muted">
                  Monthly category limit:{" "}
                  {new Intl.NumberFormat("en-GB", {
                    style: "currency",
                    currency: "GBP",
                    maximumFractionDigits: 0,
                  }).format(
                    categoryBudgets.find(
                      (budget) => budget.category === draftCategory,
                    )?.monthlyLimit ?? 0,
                  )}
                </Body>
              </>
            )}
            {dialog === "note" && (
              <>
                <label htmlFor="transaction-note">What was this for?</label>
                <TextArea
                  id="transaction-note"
                  rows={4}
                  maxLength={1000}
                  value={draftNote}
                  onChange={(event) => setDraftNote(event.target.value)}
                  placeholder="Add details about this transaction"
                />
                <Body className="transaction-details__muted">
                  Notes are kept in this preview until you reload.
                </Body>
              </>
            )}
            {dialog === "receipt" && (
              <>
                <Body type="body-default-bold">{record.receipt?.name}</Body>
                <Body>
                  This receipt is attached locally for this preview only. It has
                  not been uploaded and will be cleared on reload.
                </Body>
                <Button
                  v2
                  size="sm"
                  priority="secondary-neutral"
                  onClick={() => inputRef.current?.click()}
                >
                  Replace receipt
                </Button>
                <Button
                  v2
                  size="sm"
                  priority="tertiary"
                  sentiment="negative"
                  onClick={() => {
                    updateRecord(transaction, { receipt: null })
                    setDialog(null)
                  }}
                >
                  Remove receipt
                </Button>
              </>
            )}
            {dialog === "split" && (
              <>
                <Body>
                  Divide {amount} equally. This creates a breakdown only; no
                  payment requests are sent.
                </Body>
                <SelectInput
                  value={people}
                  items={[2, 3, 4, 5, 6].map((value) => ({
                    type: "option" as const,
                    value,
                  }))}
                  renderValue={(value) => `${value} people`}
                  onChange={setPeople}
                  UNSAFE_triggerButtonProps={{
                    id: "transaction-split-people",
                    "aria-label": "Number of people",
                    "aria-labelledby": undefined,
                    "aria-describedby": undefined,
                    "aria-invalid": undefined,
                  }}
                />
                <DefinitionList
                  layout="HORIZONTAL_JUSTIFIED"
                  definitions={shares.map((share, index) => ({
                    key: String(index),
                    title: `Person ${index + 1}`,
                    value: `${share.toFixed(2)} ${transaction.currency}`,
                  }))}
                />
              </>
            )}
            {dialog === "help" && (
              <Body>
                Review your transaction, assign its Team spend category,
                add a receipt or leave a note. Missing payment details are shown
                as “Not provided” rather than filled with example data. Category
                changes, receipts and notes are kept only for this preview.
              </Body>
            )}
          </div>
        }
        footer={
          <div className="transaction-details__dialog-actions">
            {dialog === "category" ? (
              <>
                <Button
                  v2
                  size="md"
                  priority="secondary-neutral"
                  onClick={() => {
                    updateRecord(transaction, { category: draftCategory })
                    setDialog(null)
                    onViewBudget(draftCategory)
                  }}
                >
                  View category
                </Button>
                <Button
                  v2
                  size="md"
                  onClick={() => {
                    updateRecord(transaction, { category: draftCategory })
                    setDialog(null)
                  }}
                >
                  Save category
                </Button>
              </>
            ) : dialog === "note" ? (
              <Button
                v2
                size="md"
                onClick={() => {
                  updateRecord(transaction, { note: draftNote.trim() })
                  setDialog(null)
                }}
              >
                Save note
              </Button>
            ) : dialog === "split" ? (
              <Button v2 size="md" onClick={copySplit}>
                Copy split breakdown
              </Button>
            ) : (
              <Button v2 size="md" onClick={() => setDialog(null)}>
                Done
              </Button>
            )}
          </div>
        }
      />
    </section>
  )
}
