import { useState, type ReactNode } from "react"
import {
  AvatarView,
  Body,
  Button,
  CardContainer,
  List,
  ListItem,
  Modal,
  SelectInput,
  Switch,
  Title,
  useSnackbar,
} from "@transferwise/components"
import "./Integrations.css"

const assetPathPrefix = "/assets/integrations"
const assets = {
  avatarInteraction: `${assetPathPrefix}/ab049.png`,
  avatar: `${assetPathPrefix}/3c1d6.png`,
  avatarBorder: `${assetPathPrefix}/3db25.svg`,
  currency: `${assetPathPrefix}/80fc1.png`,
  currencyMask: `${assetPathPrefix}/37ba9.svg`,
  currencyBorder: `${assetPathPrefix}/8e60f.svg`,
  currencyExchange: `${assetPathPrefix}/4cdab.svg`,
  check: `${assetPathPrefix}/716df.svg`,
  bank: `${assetPathPrefix}/ad16b.svg`,
  clock: `${assetPathPrefix}/3e8b8.svg`,
  reload: `${assetPathPrefix}/04d82.svg`,
  fees: `${assetPathPrefix}/e2815.svg`,
  documents: `${assetPathPrefix}/e8ee5.svg`,
  external: `${assetPathPrefix}/850e1.svg`,
  expenses: `${assetPathPrefix}/9c535.svg`,
  book: `${assetPathPrefix}/45867.svg`,
  lightning: `${assetPathPrefix}/c42d7.svg`,
  autoSync: `${assetPathPrefix}/e5b30.svg`,
  externalSmall: `${assetPathPrefix}/ad923.svg`,
  bills: `${assetPathPrefix}/3b751.svg`,
  billsReload: `${assetPathPrefix}/cf477.svg`,
  invoices: `${assetPathPrefix}/58241.svg`,
  link: `${assetPathPrefix}/a3576.svg`,
  copy: `${assetPathPrefix}/2b29c.svg`,
  helpExternal: `${assetPathPrefix}/ee8c6.svg`,
  chevronUp: `${assetPathPrefix}/c6693.svg`,
  chevronDown: `${assetPathPrefix}/37291.svg`,
  positive: `${assetPathPrefix}/bb0cd.svg`,
  negative: `${assetPathPrefix}/b94f5.svg`,
}

const paymentLink = "wise.com/pay/business/berrydesignltd?[amount]&[currency]"
const currencyCodes = ["GBP", "EUR", "USD", "AUD", "CAD", "NZD", "JPY", "CHF"]
const categories = [
  "200 - Office supplies",
  "Travel",
  "Software",
  "Meals and entertainment",
]
const helpLinks = [
  {
    label: "My Wise currencies aren’t syncing with Xero",
    href: "https://wise.com/help/contact/flows/general/managing-my-connection-with-xero/my-wise-currencies-arent-syncing-with-xero?previousFlows=wise-business%2Cmanaging-accounting-softwares",
  },
  {
    label: "Why isn’t my Wise account syncing with Xero",
    href: "https://wise.com/help/articles/2960350/why-isnt-my-wise-account-syncing-with-xero",
  },
  {
    label: "Syncing via Open Banking",
    href: "https://wise.com/help/contact/flows/general/managing-accounting-softwares/syncing-via-open-banking?previousFlows=wise-business",
  },
]

type Dialog = "currencies" | "sync" | "categories" | "defaults" | "status" | "bank-help" | "bills-help" | null

function IconAvatar({
  src,
  featured = false,
}: {
  src: string
  featured?: boolean
}) {
  return (
    <AvatarView
      size={48}
      className={`integrations-page__icon${
        featured ? " integrations-page__icon--featured" : ""
      }`}
    >
      {featured ? (
        <span
          className="integrations-page__featured-glyph"
          style={{ maskImage: `url("${src}")` }}
          aria-hidden="true"
        />
      ) : (
        <img src={src} alt="" />
      )}
    </AvatarView>
  )
}

function IntegrationRow({
  title,
  subtitle,
  icon,
  control,
  inverted = false,
  className = "",
}: {
  title: string
  subtitle: string
  icon: string
  control: ReactNode
  inverted?: boolean
  className?: string
}) {
  return (
    <ListItem
      className={`integrations-page__row ${className}`}
      title={title}
      subtitle={subtitle}
      inverted={inverted}
      media={
        <ListItem.AvatarView size={48} className="integrations-page__icon">
          <img src={icon} alt="" />
        </ListItem.AvatarView>
      }
      control={control}
    />
  )
}

function FeatureCard({
  title,
  subtitle,
  icon,
  control,
  children,
  footer,
  nodeId,
}: {
  title: string
  subtitle: string
  icon: string
  control: ReactNode
  children: ReactNode
  footer: ReactNode
  nodeId: string
}) {
  return (
    <section
      className="integrations-page__feature"
      aria-label={title}
      data-node-id={nodeId}
    >
      <header className="integrations-page__feature-heading">
        <IconAvatar src={icon} featured />
        <div className="integrations-page__feature-copy">
          <Title as="h2" type="title-body">
            {title}
          </Title>
          <Body>{subtitle}</Body>
        </div>
        {control}
      </header>
      <CardContainer padding="md" className="integrations-page__card">
        <List>{children}</List>
      </CardContainer>
      {footer}
    </section>
  )
}

function HelpFooter({
  children,
  onClick,
  href,
  small = false,
}: {
  children: ReactNode
  onClick?: () => void
  href?: string
  small?: boolean
}) {
  const content = (
    <>
      <span>{children}</span>
      <img src={small ? assets.externalSmall : assets.external} alt="" />
    </>
  )
  return href ? (
    <a
      className="integrations-page__help-footer"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {content}
    </a>
  ) : (
    <button
      type="button"
      className="integrations-page__help-footer"
      onClick={onClick}
    >
      {content}
    </button>
  )
}

export function Integrations() {
  const snackbar = useSnackbar()
  const [dialog, setDialog] = useState<Dialog>(null)
  const [separatedFees, setSeparatedFees] = useState(true)
  const [documentSync, setDocumentSync] = useState(true)
  const [expenses, setExpenses] = useState(true)
  const [autoSync, setAutoSync] = useState(false)
  const [bills, setBills] = useState(false)
  const [invoices, setInvoices] = useState(false)
  const [connectedCurrencies, setConnectedCurrencies] = useState(
    currencyCodes.slice(0, 6),
  )
  const [bankSync, setBankSync] = useState("Today, 15:30 PM")
  const [billsSync, setBillsSync] = useState("Today, 15:30 PM")
  const [expenseHelp, setExpenseHelp] = useState<"link" | "open" | "closed">(
    "link",
  )
  const [category, setCategory] = useState(categories[0])
  const [suggestCategories, setSuggestCategories] = useState(true)

  function previewSync(feature: "bank" | "bills") {
    if (feature === "bank") setBankSync("Just now (preview)")
    else setBillsSync("Just now (preview)")
    snackbar({ text: "Demo sync complete. No data was sent to Xero." })
  }

  async function copyPaymentLink() {
    try {
      await navigator.clipboard.writeText(`https://${paymentLink}`)
      snackbar({ text: "Payment link copied" })
    } catch {
      snackbar({
        text: "Couldn’t copy the link. Select and copy the payment link above.",
      })
    }
  }

  const dialogTitles: Record<Exclude<Dialog, null>, string> = {
    currencies: "Currency settings",
    sync: "Sync settings",
    categories: "Expense categories",
    defaults: "Default categories",
    status: "Your Xero connection",
    "bank-help": "How the Wise–Xero integration works",
    "bills-help": "How Xero bill payments work with Wise",
  }
  const settingsDialog =
    dialog === "currencies" ||
    dialog === "sync" ||
    dialog === "categories" ||
    dialog === "defaults"
  const connectedCount = connectedCurrencies.length

  return (
    <section
      className="integrations-page"
      aria-labelledby="integrations-title"
      data-node-id="2022:18467"
    >
      <header className="integrations-page__heading">
        <Title as="h1" type="title-screen" id="integrations-title">
          Manage your Xero connection
        </Title>
        <Body>View your sync status and manage how Wise works with Xero</Body>
      </header>

      <CardContainer
        padding="none"
        className="integrations-page__connection"
        data-node-id="2022:18470"
      >
        <div className="integrations-page__connection-heading">
          <div
            className="integrations-page__business-avatar"
            aria-hidden="true"
          >
            <img
              className="integrations-page__avatar-interaction"
              src={assets.avatarInteraction}
              width="72"
              height="72"
              alt=""
            />
            <div className="integrations-page__business-avatar-layers">
              <img
                className="integrations-page__avatar-interaction"
                src={assets.avatarInteraction}
                width="72"
                height="72"
                alt=""
              />
              <img src={assets.avatar} width="72" height="72" alt="" />
              <img src={assets.avatarBorder} alt="" />
            </div>
          </div>
          <div className="integrations-page__business-copy">
            <Body>Connected to </Body>
            <Title as="h2" type="title-section">
              Offside Ltd
            </Title>
          </div>
          <button
            type="button"
            className="integrations-page__health"
            onClick={() => setDialog("status")}
          >
            <span className="integrations-page__health-icon">
              <img src={assets.check} alt="" />
            </span>
            <span>Up and running</span>
          </button>
        </div>
        <CardContainer padding="md" className="integrations-page__currencies">
          <List>
            <ListItem
              className="integrations-page__row"
              title="Your currencies"
              subtitle={`${connectedCount} connected · ${currencyCodes.length - connectedCount} not connected`}
              media={
                <ListItem.AvatarView
                  size={48}
                  className="integrations-page__currency-avatar"
                >
                  <span
                    className="integrations-page__currency-first"
                    style={{ maskImage: `url("${assets.currencyMask}")` }}
                  >
                    <img src={assets.currency} width="30" height="30" alt="" />
                    <img src={assets.currencyBorder} alt="" />
                  </span>
                  <span className="integrations-page__currency-second">
                    <img src={assets.currencyExchange} alt="" />
                  </span>
                </ListItem.AvatarView>
              }
              control={
                <ListItem.Button
                  priority="secondary-neutral"
                  partiallyInteractive
                  onClick={() => setDialog("currencies")}
                >
                  Currency settings
                </ListItem.Button>
              }
            />
          </List>
        </CardContainer>
      </CardContainer>

      <div className="integrations-page__features">
        <FeatureCard
          title="Bank feed"
          subtitle="Your Wise transactions are being sent to Xero."
          icon={assets.bank}
          nodeId="2022:18472"
          control={
            <Button
              v2
              size="sm"
              priority="secondary-neutral"
              onClick={() => setDialog("sync")}
            >
              Sync settings
            </Button>
          }
          footer={
            <HelpFooter onClick={() => setDialog("bank-help")}>
              How the Wise–Xero integration works
            </HelpFooter>
          }
        >
          <IntegrationRow
            title="Last sync"
            subtitle={bankSync}
            icon={assets.clock}
            control={
              <ListItem.Button
                partiallyInteractive
                priority="primary"
                onClick={() => previewSync("bank")}
                addonStart={{
                  type: "icon",
                  value: <img src={assets.reload} alt="" />,
                }}
              >
                Sync now
              </ListItem.Button>
            }
          />
          <IntegrationRow
            title="Separated fees"
            subtitle="Show Wise fees as separate transactions in your bank feed, so payments are easy to reconcile."
            icon={assets.fees}
            control={
              <ListItem.Switch
                checked={separatedFees}
                onClick={() => setSeparatedFees(!separatedFees)}
              />
            }
          />
          <IntegrationRow
            title="Document sync"
            subtitle="Sync documents attached to your transactions to Xero as Draft Bills."
            icon={assets.documents}
            control={
              <ListItem.Switch
                checked={documentSync}
                onClick={() => setDocumentSync(!documentSync)}
              />
            }
          />
        </FeatureCard>

        <FeatureCard
          title="Expenses"
          subtitle="Review card expenses, assign categories and sync directly in Wise using your Xero chart of accounts."
          icon={assets.expenses}
          nodeId="2022:18473"
          control={
            <Switch
              className="integrations-page__expenses-switch"
              aria-label="Expenses"
              checked={expenses}
              onClick={() => setExpenses(!expenses)}
            />
          }
          footer={
            expenseHelp === "link" ? (
              <HelpFooter small onClick={() => setExpenseHelp("open")}>
                How to add card receipts to your business transactions
              </HelpFooter>
            ) : (
              <div className="integrations-page__education">
                <button
                  type="button"
                  className="integrations-page__education-toggle"
                  aria-expanded={expenseHelp === "open"}
                  aria-controls="xero-expense-instructions"
                  onClick={() =>
                    setExpenseHelp(expenseHelp === "open" ? "closed" : "open")
                  }
                >
                  <span>How it works:</span>
                  <img
                    src={
                      expenseHelp === "open"
                        ? assets.chevronUp
                        : assets.chevronDown
                    }
                    alt=""
                  />
                </button>
                {expenseHelp === "open" && (
                  <div
                    id="xero-expense-instructions"
                    className="integrations-page__instructions"
                  >
                    <p>
                      <img src={assets.positive} alt="" />
                      <span>
                        Import your Xero Chart of accounts into Wise and sync it
                        every 4 hours
                      </span>
                    </p>
                    <p>
                      <img src={assets.positive} alt="" />
                      <span>
                        Define a custom{" "}
                        <span className="integrations-page__definition">
                          default account
                        </span>{" "}
                        and a{" "}
                        <span className="integrations-page__definition">
                          default vendor
                        </span>{" "}
                        for all card transactions
                      </span>
                    </p>
                    <p>
                      <img src={assets.positive} alt="" />
                      <span>
                        Review card transactions before they get synced to Xero:
                        you can assign the correct account and VAT rate
                      </span>
                    </p>
                    <p>
                      <img src={assets.negative} alt="" />
                      <span>
                        Bills and payments are not supported (
                        <em>Coming soon)</em>
                      </span>
                    </p>
                  </div>
                )}
              </div>
            )
          }
        >
          <IntegrationRow
            title="Expense categories"
            subtitle="Last update: Today, 15:30 PM"
            icon={assets.book}
            control={
              <ListItem.Button
                partiallyInteractive
                priority="secondary-neutral"
                onClick={() => setDialog("categories")}
              >
                Manage
              </ListItem.Button>
            }
          />
          <IntegrationRow
            title="Default categories"
            subtitle="Choose categories to automatically suggest for expenses"
            icon={assets.lightning}
            control={
              <ListItem.Button
                partiallyInteractive
                priority="secondary-neutral"
                onClick={() => setDialog("defaults")}
              >
                Change settings
              </ListItem.Button>
            }
          />
          <IntegrationRow
            className="integrations-page__row--auto-sync"
            title="Auto-sync expenses to Xero"
            subtitle="Expenses sync automatically when cardholders submit them with a receipt."
            icon={assets.autoSync}
            control={
              <ListItem.Switch
                checked={autoSync}
                onClick={() => setAutoSync(!autoSync)}
              />
            }
          />
        </FeatureCard>

        <FeatureCard
          title="Bills"
          subtitle="Sync unpaid bills from Xero. Bills paid in Wise will automatically be marked as paid in Xero."
          icon={assets.bills}
          nodeId="2022:18487"
          control={
            <Switch
              aria-label="Bills"
              checked={bills}
              onClick={() => setBills(!bills)}
            />
          }
          footer={
            <HelpFooter small onClick={() => setDialog("bills-help")}>
              How Xero bill payments work with Wise
            </HelpFooter>
          }
        >
          <IntegrationRow
            title="Last sync"
            subtitle={billsSync}
            icon={assets.clock}
            control={
              <ListItem.Button
                partiallyInteractive
                priority="primary"
                onClick={() => previewSync("bills")}
                addonStart={{
                  type: "icon",
                  value: <img src={assets.billsReload} alt="" />,
                }}
              >
                Sync now
              </ListItem.Button>
            }
          />
        </FeatureCard>

        <FeatureCard
          title="Invoices"
          subtitle="Get paid for your Xero invoices in Wise"
          icon={assets.invoices}
          nodeId="2022:18488"
          control={
            <Switch
              aria-label="Invoices"
              checked={invoices}
              onClick={() => setInvoices(!invoices)}
            />
          }
          footer={
            <HelpFooter href="https://wise.com/help/articles/4iGorON4Z8474o4yWi5dw5/how-to-add-a-wise-payment-link-to-invoices-in-xero">
              How to add a Wise payment link to invoices in Xero
            </HelpFooter>
          }
        >
          <IntegrationRow
            title={paymentLink}
            subtitle="Your custom payment link"
            inverted
            icon={assets.link}
            control={
              <ListItem.Button
                partiallyInteractive
                priority="secondary-neutral"
                onClick={copyPaymentLink}
                addonStart={{
                  type: "icon",
                  value: <img src={assets.copy} alt="" />,
                }}
              >
                Copy link
              </ListItem.Button>
            }
          />
        </FeatureCard>

        <section
          className="integrations-page__support"
          aria-labelledby="xero-help-title"
        >
          <Title as="h2" type="title-body" id="xero-help-title">
            Help with your Xero connection
          </Title>
          {helpLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>{link.label}</span>
              <span className="integrations-page__support-icon">
                <img src={assets.helpExternal} alt="" />
              </span>
            </a>
          ))}
        </section>
      </div>

      <Modal
        open={dialog !== null}
        title={dialog ? dialogTitles[dialog] : ""}
        onClose={() => setDialog(null)}
        body={
          <div className="integrations-page__modal">
            {settingsDialog && (
              <Body className="integrations-page__preview-note">
                Preview only. These settings reset when you leave this page and
                don’t change your Xero connection.
              </Body>
            )}
            {dialog === "currencies" &&
              currencyCodes.map((code) => (
                <div className="integrations-page__setting" key={code}>
                  <Body id={`xero-currency-${code}`}>{code}</Body>
                  <Switch
                    aria-labelledby={`xero-currency-${code}`}
                    checked={connectedCurrencies.includes(code)}
                    onClick={() =>
                      setConnectedCurrencies((current) =>
                        current.includes(code)
                          ? current.filter((currency) => currency !== code)
                          : [...current, code],
                      )
                    }
                  />
                </div>
              ))}
            {dialog === "sync" && (
              <>
                <Body>
                  Choose how Wise transactions appear in your Xero bank feed.
                </Body>
                <div className="integrations-page__setting">
                  <Body id="xero-fees-setting">Separated fees</Body>
                  <Switch
                    aria-labelledby="xero-fees-setting"
                    checked={separatedFees}
                    onClick={() => setSeparatedFees(!separatedFees)}
                  />
                </div>
                <div className="integrations-page__setting">
                  <Body id="xero-documents-setting">Document sync</Body>
                  <Switch
                    aria-labelledby="xero-documents-setting"
                    checked={documentSync}
                    onClick={() => setDocumentSync(!documentSync)}
                  />
                </div>
              </>
            )}
            {dialog === "categories" && (
              <>
                <Body>
                  Use your Xero chart of accounts to assign card expenses to
                  categories in Wise.
                </Body>
                {categories.map((name) => (
                  <Body key={name}>{name}</Body>
                ))}
              </>
            )}
            {dialog === "defaults" && (
              <>
                <div className="integrations-page__setting">
                  <Body id="xero-category-suggestions">
                    Automatically suggest categories
                  </Body>
                  <Switch
                    aria-labelledby="xero-category-suggestions"
                    checked={suggestCategories}
                    onClick={() => setSuggestCategories(!suggestCategories)}
                  />
                </div>
                <label htmlFor="xero-default-category">Default category</label>
                <SelectInput
                  value={category}
                  items={categories.map((value) => ({
                    type: "option" as const,
                    value,
                  }))}
                  onChange={setCategory}
                  UNSAFE_triggerButtonProps={{
                    id: "xero-default-category",
                    "aria-label": "Default category",
                    "aria-labelledby": undefined,
                    "aria-describedby": undefined,
                    "aria-invalid": undefined,
                  }}
                />
              </>
            )}
            {dialog === "status" && (
              <Body>
                This preview shows an active connection to Offside Ltd, with{" "}
                {connectedCount} currencies connected. No live Xero connection
                is configured.
              </Body>
            )}
            {dialog === "bank-help" && (
              <>
                <Body>
                  Your Wise transactions are sent to your Xero bank feed so you
                  can reconcile your payments.
                </Body>
                <Body>
                  Turn on separated fees to show Wise fees as separate
                  transactions. Document sync sends attached documents to Xero
                  as Draft Bills.
                </Body>
              </>
            )}
            {dialog === "bills-help" && (
              <Body>
                Sync unpaid bills from Xero. Bills paid in Wise will
                automatically be marked as paid in Xero.
              </Body>
            )}
          </div>
        }
        footer={
          <Button v2 size="md" onClick={() => setDialog(null)}>
            Done
          </Button>
        }
      />
    </section>
  )
}
