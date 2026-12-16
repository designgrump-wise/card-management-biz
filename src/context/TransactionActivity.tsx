import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react"
import type { Transaction } from "@shared/data/transactions"
import type { SpendCategory } from "@shared/data/budgets-data"
import { scrollAppToTop } from "../utils/appScroll"

type TransactionRecord = {
  category?: SpendCategory
  note?: string
  receipt?: File | null
}

// Use source fields, not the display index, so list filters and budget views share edits.
export function transactionKey(transaction: Transaction) {
  return JSON.stringify([
    transaction.name,
    transaction.dateISO ?? transaction.date,
    transaction.currency,
    transaction.amount,
    transaction.accountId ?? "",
    transaction.spendGroup ?? "",
  ])
}

const emptyRecord: TransactionRecord = {}

type TransactionActivityValue = {
  selectedTransaction: Transaction | null
  openTransaction: (transaction: Transaction) => void
  closeTransaction: () => void
  getRecord: (transaction: Transaction) => TransactionRecord
  updateRecord: (transaction: Transaction, patch: TransactionRecord) => void
  applyCategory: (transaction: Transaction) => Transaction
}

const TransactionActivityContext =
  createContext<TransactionActivityValue | null>(null)

export function TransactionActivityProvider({
  children,
}: {
  children: ReactNode
}) {
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null)
  const [records, setRecords] = useState<Record<string, TransactionRecord>>({})

  const openTransaction = useCallback((transaction: Transaction) => {
    setSelectedTransaction(transaction)
    scrollAppToTop()
  }, [])
  const closeTransaction = useCallback(() => setSelectedTransaction(null), [])
  const getRecord = useCallback(
    (transaction: Transaction) =>
      records[transactionKey(transaction)] ?? emptyRecord,
    [records],
  )
  const updateRecord = useCallback(
    (transaction: Transaction, patch: TransactionRecord) => {
      const key = transactionKey(transaction)
      setRecords((current) => ({
        ...current,
        [key]: { ...current[key], ...patch },
      }))
    },
    [],
  )
  const applyCategory = useCallback(
    (transaction: Transaction): Transaction => {
      const category = records[transactionKey(transaction)]?.category
      return category ? { ...transaction, category } : transaction
    },
    [records],
  )

  return (
    <TransactionActivityContext.Provider
      value={{
        selectedTransaction,
        openTransaction,
        closeTransaction,
        getRecord,
        updateRecord,
        applyCategory,
      }}
    >
      {children}
    </TransactionActivityContext.Provider>
  )
}

export function useTransactionActivity() {
  const value = useContext(TransactionActivityContext)
  if (!value)
    throw new Error("Transaction activity must be used within its provider.")
  return value
}
