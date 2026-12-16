import { useRef, useState, type ComponentType, type ReactNode } from "react"
import { createPortal } from "react-dom"
import {
  AvatarView,
  Button,
  SearchInput,
  SelectInput,
  SelectInputTriggerButton,
  Size,
  SlidingPanel,
  Tag,
  Tooltip,
} from "@transferwise/components"
import {
  ArrowDown,
  ArrowUp,
  CardDetail,
  ChevronDown,
  ChevronRight,
  Team,
} from "@transferwise/icons"
import { getCardStatus, type CardDetail as CardRecord } from "@shared/data/card-details"
import { formatCardMoney } from "@shared/data/credit-account"
import { davidListerAvatar } from "@shared/data/user-avatars"
import { useLanguage } from "../context/Language"
import { usePrototypeNames } from "../context/PrototypeNames"
import { BusinessCardPanel } from "../components/BusinessCardPanel"
import { CardholderAvatar } from "../components/CardholderAvatar"
import { CardLimitProgress } from "../components/CardLimitProgress"
import "./BusinessCards.css"

type BusinessCard = CardRecord & {
  holder: string
  image: string
  lastFour: string
  account: string
  team: "mine" | "team"
}

const sortColumns = [
  { value: "card", label: "Card" },
  { value: "holder", label: "Card holder" },
  { value: "status", label: "Status" },
  { value: "account", label: "Account/Group" },
  { value: "limit", label: "Limit" },
] as const
type SortColumn = (typeof sortColumns)[number]["value"]

const limitSortOptions = [
  { value: "amount-desc", label: "Limit amount — highest first", metric: "amount", direction: "desc" },
  { value: "amount-asc", label: "Limit amount — lowest first", metric: "amount", direction: "asc" },
  { value: "percentage-desc", label: "% of limit used — highest first", metric: "percentage", direction: "desc" },
  { value: "percentage-asc", label: "% of limit used — lowest first", metric: "percentage", direction: "asc" },
] as const

function getLimitUsage(card: BusinessCard) {
  return card.limit > 0 ? Math.max(0, card.spent) / card.limit : 0
}

const tableAssetPath = "/assets/business-cards"
const statusLabels: Record<CardRecord["status"], string> = {
  active: "Ready to use",
  frozen: "Frozen",
  blocked: "Spending blocked",
  ordered: "Ordered",
  inactive: "Inactive",
  compromised: "Compromised",
}

function getCardLabel(card: BusinessCard) {
  // Unnamed cards receive a generated type title in the shared record.
  const cardName = card.title.trim()
  const defaultTitle = `${card.type === "physical" ? "Physical" : "Digital"}${card.fundingType === "credit" ? " credit" : ""} card`
  return cardName && cardName !== defaultTitle ? cardName : `•••• ${card.lastFour}`
}

function AccountIcon({ card }: { card: BusinessCard }) {
  const kind =
    card.accountNameKey === "home.currentAccount" || card.fundingType === "credit"
      ? "main"
      : /engineering/i.test(card.account)
        ? "engineering"
        : /travel/i.test(card.account)
          ? "travel"
          : "group"
  const icons = {
    main: "a8f0e.svg",
    engineering: "73b38.svg",
    travel: "7f6c3.svg",
    group: "42597.svg",
  }

  return (
    <AvatarView
      size={24}
      className={`business-cards__account-icon business-cards__account-icon--${kind}`}
      aria-hidden="true"
    >
      <span className="business-cards__account-icon-image">
        <img src={`${tableAssetPath}/${icons[kind]}`} alt="" />
      </span>
    </AvatarView>
  )
}

function CardFilter({
  label,
  value,
  options,
  onChange,
  icon,
}: {
  label: string
  value: string
  options: readonly {
    value: string
    label: string
  }[]
  onChange: (value: string) => void
  icon?: ReactNode
}) {
  return (
    <SelectInput
      size="sm"
      value={value}
      items={options.map((option) => ({ type: "option", value: option.value }))}
      renderValue={(selected) =>
        options.find((option) => option.value === selected)?.label ?? label
      }
      onChange={onChange}
      renderTrigger={({ content }) => (
        <SelectInputTriggerButton
          as={Button}
          v2
          size="sm"
          priority="secondary-neutral"
          addonStart={icon ? { type: "icon", value: icon } : undefined}
          addonEnd={{ type: "icon", value: <ChevronDown size={16} /> }}
          aria-label={label}
        >
          {content}
        </SelectInputTriggerButton>
      )}
    />
  )
}

export function BusinessCards({
  cards: cardDetails,
  onUpdateCard,
  onNavigateCard,
  CardThumbnail,
  renderSpendingLinks,
}: {
  cards: CardRecord[]
  onUpdateCard: (cardId: string, changes: Partial<CardRecord>) => void
  onNavigateCard?: (cardId: string) => void
  CardThumbnail: ComponentType<{ image: string }>
  renderSpendingLinks?: (card: CardRecord) => ReactNode
}) {
  const { t, language } = useLanguage()
  const { consumerName } = usePrototypeNames()
  const [team, setTeam] = useState("all")
  const [cardType, setCardType] = useState("all")
  const [status, setStatus] = useState("all")
  const [search, setSearch] = useState("")
  const [sortBy, setSortBy] = useState<SortColumn>("limit")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc")
  const [limitSortMetric, setLimitSortMetric] = useState<"amount" | "percentage">("percentage")
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const cards: BusinessCard[] = cardDetails.flatMap((card) =>
    !card.subscriptionId && card.lastFour && card.image ? [{
      ...card,
      holder: card.holder ?? consumerName,
      image: card.image,
      lastFour: card.lastFour,
      status: getCardStatus(card),
      account: card.accountName ?? t((card.accountNameKey ?? "home.currentAccount") as any),
      team: card.holder === consumerName ? "mine" as const : "team" as const,
    }] : [],
  )
  const selectedCard = cards.find((card) => card.id === selectedCardId) ?? null
  const visibleCards = cards.filter(
    (card) =>
      (team === "all" || card.team === team) &&
      (cardType === "all" || card.type === cardType) &&
      (status === "all" || card.status === status) &&
      [card.holder, card.title, card.lastFour, card.account]
        .some((value) => value.toLowerCase().includes(search.trim().toLowerCase())),
  ).sort((a, b) => {
    const textValue = (card: BusinessCard) => {
      switch (sortBy) {
        case "card": return getCardLabel(card)
        case "holder": return card.holder
        case "status": return statusLabels[card.status]
        default: return card.account
      }
    }
    const comparison = sortBy === "limit"
      ? limitSortMetric === "percentage" ? getLimitUsage(a) - getLimitUsage(b) : a.limit - b.limit
      : textValue(a).localeCompare(textValue(b), language, { sensitivity: "base", numeric: true })
    return sortDirection === "asc" ? comparison : -comparison
  })
  const sortLabel = sortBy === "limit" && limitSortMetric === "percentage"
    ? "% of limit used"
    : sortColumns.find((column) => column.value === sortBy)!.label
  const orderLabel = sortBy === "limit"
    ? sortDirection === "desc" ? "Highest first" : "Lowest first"
    : sortDirection === "asc" ? "A–Z" : "Z–A"
  const handleSort = (column: SortColumn) => {
    setSortBy(column)
    setSortDirection(column === sortBy
      ? sortDirection === "asc" ? "desc" : "asc"
      : column === "limit" ? "desc" : "asc")
  }
  const rows = visibleCards.map((card) => {
    const money = (value: number) => formatCardMoney(value, card.currency)
    const cardLabel = getCardLabel(card)
    const sentiment =
      card.status === "blocked" || card.status === "frozen"
        ? "warning"
        : card.status === "compromised"
          ? "negative"
          : card.status === "ordered"
            ? "proposition"
            : "neutral"
    const overlayIcon =
      card.status === "frozen"
        ? "3a371.svg"
        : card.status === "blocked"
          ? "f72cf.svg"
          : card.status === "compromised"
            ? "279c8.svg"
            : null
    return {
      id: card.id,
      label: cardLabel,
      cells: [
        {
          className: "business-cards__cell business-cards__cell--card",
          children: (
            <div className="business-cards__card">
              <div className="business-cards__thumbnail">
                <CardThumbnail image={card.image} />
                {overlayIcon && (
                  <span className="business-cards__card-overlay" aria-hidden="true">
                    <img src={`${tableAssetPath}/${overlayIcon}`} alt="" />
                  </span>
                )}
              </div>
              <div>
                <span className="business-cards__card-label">
                  {cardLabel}
                </span>
                <span className="business-cards__secondary">
                  {card.type === "physical" ? "Physical" : "Digital"}{card.fundingType === "credit" ? " credit" : ""} card
                </span>
              </div>
            </div>
          ),
        },
        {
          className: "business-cards__cell business-cards__cell--holder",
          children: (
            <div className="business-cards__holder">
              <CardholderAvatar
                size={32}
                imgSrc={card.holderImage ?? (card.team === "mine" ? davidListerAvatar : undefined)}
                profileName={card.holder}
                className="business-cards__holder-avatar"
                aria-hidden="true"
              />
              <span className="business-cards__holder-label">
                {card.holder}
              </span>
            </div>
          ),
        },
        {
          className: "business-cards__cell business-cards__cell--status",
          children: (
            <Tag
              label={statusLabels[card.status]}
              size="large"
              sentiment={sentiment}
              className="business-cards__status"
            />
          ),
        },
        {
          className: "business-cards__cell business-cards__cell--account",
          children: (
            <div className="business-cards__account">
              <AccountIcon card={card} />
              <span className="business-cards__account-label">{card.account}</span>
            </div>
          ),
        },
        {
          className: "business-cards__cell business-cards__cell--limit",
          children: (
            <Tooltip
              position="left"
              label={`${money(card.spent)} spent of ${money(card.limit)}`}
            >
              <div className="business-cards__limit">
                <CardLimitProgress
                  id={`card-limit-${card.id}`}
                  spent={card.spent}
                  limit={card.limit}
                  currency={card.currency}
                />
                <label
                  htmlFor={`card-limit-${card.id}`}
                  className="business-cards__secondary"
                >
                  Monthly limit: {money(card.limit)}
                </label>
              </div>
            </Tooltip>
          ),
        },
      ],
    }
  })

  return (
    <div className={`business-cards${selectedCard ? " business-cards--panel-open" : ""}`}>
      <div className="business-cards__toolbar flex-wrap">
        <div className="business-cards__filters">
          <CardFilter
            label="Team"
            value={team}
            onChange={setTeam}
            icon={<Team size={16} />}
            options={[
              { value: "all", label: "Team" },
              { value: "mine", label: "My cards" },
              { value: "team", label: "Team cards" },
            ]}
          />
          <CardFilter
            label="Card type"
            value={cardType}
            onChange={setCardType}
            icon={<CardDetail size={16} />}
            options={[
              { value: "all", label: "Card type" },
              { value: "physical", label: "Physical" },
              { value: "digital", label: "Digital" },
            ]}
          />
          <CardFilter
            label="Status"
            value={status}
            onChange={setStatus}
            options={[
              { value: "all", label: "Status" },
              ...[
                "active",
                "frozen",
                "blocked",
                "ordered",
                "inactive",
                "compromised",
              ].map((value) => ({
                value,
                label: statusLabels[value as CardRecord["status"]],
              })),
            ]}
          />
        </div>
        <div className="business-cards__search">
          <SearchInput
            className="business-cards__search-input"
            aria-label="Search cards or team members"
            placeholder="Search cards or team members"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            size={Size.SMALL}
          />
        </div>
      </div>
      <span className="sr-only" role="status">
        Sorted by {sortLabel}, {orderLabel.toLowerCase()}.
      </span>
      <div className="business-cards__table-wrap">
        <div
          role="region"
          aria-label="Business cards"
          tabIndex={0}
          className="np-table-outer-container np-table-outer-container--full-width business-cards__table"
        >
          <div className="np-table-container">
            <div className="np-table-inner-container">
              <table className="np-table" aria-label="Business cards">
                <thead>
                  <tr>
                    {sortColumns.map(({ value, label }) => {
                      const active = sortBy === value
                      const nextDirection = active
                        ? sortDirection === "asc" ? "descending" : "ascending"
                        : value === "limit" ? "descending" : "ascending"
                      return (
                        <th
                          key={value}
                          scope="col"
                          aria-sort={active ? sortDirection === "asc" ? "ascending" : "descending" : "none"}
                          aria-description={value === "limit" && active ? `Sorted by ${limitSortMetric === "percentage" ? "percentage of limit used" : "limit amount"}` : undefined}
                          className={`np-table-header np-table-header--left business-cards__header--${value} w-[calc((100%_-_40px)/5)] min-w-0! p-0!`}
                        >
                          {value === "limit" ? (
                            <SelectInput
                              size="sm"
                              value={active ? `${limitSortMetric}-${sortDirection}` : undefined}
                              items={limitSortOptions.map(option => ({ type: "option", value: option.value }))}
                              renderValue={selected => limitSortOptions.find(option => option.value === selected)?.label}
                              onChange={selected => {
                                const option = limitSortOptions.find(option => option.value === selected)
                                if (!option) return
                                setSortBy("limit")
                                setLimitSortMetric(option.metric)
                                setSortDirection(option.direction)
                              }}
                              renderTrigger={() => (
                                <SelectInputTriggerButton
                                  aria-label={`Sort Limit column${active ? `, ${limitSortMetric === "percentage" ? "percentage used" : "amount"}, ${sortDirection === "asc" ? "lowest" : "highest"} first` : ""}`}
                                  className="flex min-h-[60px] w-full cursor-pointer items-center gap-1.5 rounded-[inherit] border-0 bg-transparent px-2! py-3! text-left font-semibold text-inherit hover:bg-[var(--color-background-screen-hover)] focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[var(--color-interactive-primary)]"
                                >
                                  {label}
                                  <span aria-hidden="true" className={`flex shrink-0 ${active ? "opacity-100" : "opacity-40"}`}>
                                    {active && sortDirection === "asc" ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
                                  </span>
                                  <span aria-hidden="true" className="ml-auto flex shrink-0">
                                    <ChevronDown size={16} />
                                  </span>
                                </SelectInputTriggerButton>
                              )}
                            />
                          ) : <button
                            type="button"
                            onClick={() => handleSort(value)}
                            aria-label={`Sort by ${label}, ${nextDirection}`}
                            className="flex min-h-[60px] w-full cursor-pointer items-center gap-1.5 rounded-[inherit] border-0 bg-transparent px-2! py-4! text-left font-semibold text-inherit hover:bg-[var(--color-background-screen-hover)] focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[var(--color-interactive-primary)]"
                          >
                            {label}
                            <span aria-hidden="true" className={`flex shrink-0 ${active ? "opacity-100" : "opacity-40"}`}>
                              {active && sortDirection === "asc" ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
                            </span>
                          </button>}
                        </th>
                      )
                    })}
                    <th scope="col" className="np-table-header np-table-header--action">
                      <span className="sr-only">Action</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.length ? rows.map((row) => (
                    <tr
                      key={row.id}
                      className="np-table-row np-table-row--clickable cursor-pointer"
                      onClick={() => setSelectedCardId(row.id)}
                    >
                      {row.cells.map((cell, index) => (
                        <td key={index} className={`np-table-cell np-table-cell--left ${cell.className}`}>
                          {cell.children}
                        </td>
                      ))}
                      <td className="np-table-cell np-table-cell--action">
                        <button
                          type="button"
                          ref={selectedCard?.id === row.id ? triggerRef : undefined}
                          aria-label={`View ${row.label} card details`}
                          aria-expanded={selectedCard?.id === row.id}
                          className="cursor-pointer border-0 p-0! focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-interactive-primary)]"
                        >
                          <ChevronRight size={16} />
                        </button>
                      </td>
                    </tr>
                  )) : (
                    <tr className="np-table-row">
                      <td colSpan={6} className="np-table-cell np-text-body-default-bold">
                        {t("common.noResultsFound")}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      {createPortal(
        <SlidingPanel
          className="business-card-panel"
          open={selectedCard !== null}
          position="right"
          slidingPanelPositionFixed
        >
          {selectedCard && (
            <BusinessCardPanel
              key={selectedCard.id}
              card={selectedCard}
              onUpdate={(changes) => onUpdateCard(selectedCard.id, changes)}
              onClose={() => {
                triggerRef.current?.focus({ preventScroll: true })
                setSelectedCardId(null)
              }}
              onNavigateCard={onNavigateCard}
              spendingLinks={renderSpendingLinks?.(selectedCard)}
            />
          )}
        </SlidingPanel>,
        document.body,
      )}
    </div>
  )
}
