import { useMemo, useState } from 'react';
import {
  AvatarView,
  Button,
  Progress,
  ProgressBar,
  SelectInput,
  SelectInputTriggerButton,
  useSnackbar,
} from '@transferwise/components';
import {
  Briefcase,
  ChevronDown,
  Download,
  EatingOut,
  Edit,
  Laptop,
  Marketing,
  Receipt,
  ShoppingBag,
  Transport,
  UpwardGraph,
} from '@transferwise/icons';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { businessTransactions } from '@shared/data/business-transactions';
import {
  categoryBudgets,
  getSpendTransactions,
  spendAccounts,
  spendByCategory,
  spendByDay,
  spendGroups,
  sumSpend,
  type SpendCategory,
} from '@shared/data/budgets-data';
import type { Transaction } from '@shared/data/transactions';
import './Budgets.css';
import { useTransactionActivity } from '../context/TransactionActivity';

const ANCHOR_DATE = new Date('2026-04-10T12:00:00Z');
const CATEGORY_APPEARANCE = {
  Travel: { icon: Transport, tone: 'green' },
  'Office Supplies': { icon: ShoppingBag, tone: 'blue' },
  Software: { icon: Laptop, tone: 'orange' },
  Marketing: { icon: Marketing, tone: 'maroon' },
  Meals: { icon: EatingOut, tone: 'forest' },
  'Professional Services': { icon: Briefcase, tone: 'blue' },
  'Taxes & Fees': { icon: Receipt, tone: 'orange' },
  General: { icon: Receipt, tone: 'neutral' },
} satisfies Record<SpendCategory, { icon: typeof Transport; tone: string }>;

function formatMoney(value: number, compact = false) {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    maximumFractionDigits: compact ? 0 : 2,
    notation: compact && value >= 10000 ? 'compact' : 'standard',
  }).format(value);
}

function shortDate(value: string) {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(new Date(`${value}T12:00:00Z`));
}

function startDateForDays(days: number, offset = 0) {
  const date = new Date(ANCHOR_DATE);
  date.setUTCDate(date.getUTCDate() - days + 1 - offset);
  return date.toISOString().slice(0, 10);
}

function endDateForOffset(offset: number) {
  const date = new Date(ANCHOR_DATE);
  date.setUTCDate(date.getUTCDate() - offset);
  return date.toISOString().slice(0, 10);
}

type Scope = {
  days: number;
  account: string;
  group: string;
  category: SpendCategory | 'all';
};

function filterTransactions(transactions: Transaction[], scope: Scope, previous = false) {
  const offset = previous ? scope.days : 0;
  const start = startDateForDays(scope.days, offset);
  const end = endDateForOffset(offset);
  return transactions.filter((transaction) => {
    const dateMatches = Boolean(transaction.dateISO && transaction.dateISO >= start && transaction.dateISO <= end);
    const accountMatches = scope.account === 'all' || transaction.accountId === scope.account;
    const groupMatches = scope.group === 'all' || transaction.spendGroup === scope.group;
    const categoryMatches = scope.category === 'all' || transaction.category === scope.category;
    return dateMatches && accountMatches && groupMatches && categoryMatches;
  });
}

function Heatmap({ transactions }: { transactions: Transaction[] }) {
  const byDay = new Map(spendByDay(transactions).map((day) => [day.date, day.amount]));
  const days = Array.from({ length: 28 }, (_, index) => {
    const date = new Date(ANCHOR_DATE);
    date.setUTCDate(date.getUTCDate() - (27 - index));
    const iso = date.toISOString().slice(0, 10);
    return { iso, day: date.getUTCDate(), amount: byDay.get(iso) ?? 0 };
  });
  const max = Math.max(...days.map((day) => day.amount), 1);

  return (
    <div className="budget-heatmap" aria-label="Daily spending over the last 28 days">
      {days.map((day) => {
        const intensity = day.amount === 0 ? 0 : Math.max(1, Math.ceil((day.amount / max) * 4));
        return (
          <div
            className={`budget-heatmap__day budget-heatmap__day--${intensity}`}
            key={day.iso}
            title={`${shortDate(day.iso)}: ${formatMoney(day.amount)}`}
          >
            <span>{day.day}</span>
            <strong>{day.amount > 0 ? formatMoney(day.amount, true) : '—'}</strong>
          </div>
        );
      })}
    </div>
  );
}

export function Budgets({ initialCategory = 'all' }: { initialCategory?: SpendCategory | 'all' }) {
  const createSnackbar = useSnackbar();
  const { applyCategory } = useTransactionActivity();
  const spendTransactions = useMemo(() => getSpendTransactions(businessTransactions.map(applyCategory)), [applyCategory]);
  const [days, setDays] = useState(30);
  const [account, setAccount] = useState('all');
  const [group, setGroup] = useState('all');
  const [category, setCategory] = useState<SpendCategory | 'all'>(initialCategory);

  const scope = { days, account, group, category };
  const filtered = filterTransactions(spendTransactions, scope);
  const previous = filterTransactions(spendTransactions, scope, true);
  const total = sumSpend(filtered);
  const previousTotal = sumSpend(previous);
  const change = previousTotal > 0 ? ((total - previousTotal) / previousTotal) * 100 : 0;
  const categories = spendByCategory(filtered);
  const trend = spendByDay(filtered);
  const periodBudget = categoryBudgets.reduce((sum, budget) => sum + budget.monthlyLimit, 0) * (days / 30);
  const budgetUsed = Math.round((total / periodBudget) * 100);
  const topMerchants = Object.entries(
    filtered.reduce<Record<string, number>>((totals, transaction) => {
      totals[transaction.name] = (totals[transaction.name] ?? 0) + (transaction.spendAmountGbp ?? 0);
      return totals;
    }, {}),
  )
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 6);

  const resetFilters = () => {
    setAccount('all');
    setGroup('all');
    setCategory('all');
  };

  return (
    <div className="budgets-page">
      <header className="budgets-page__header">
        <div>
          <p className="np-text-title-screen budgets-page__title in-[#cards-workspace-panel]:hidden">Card spending</p>
          <p className="np-text-body-large budgets-page__subtitle">
            See where company money goes, spot changes and keep categories on track.
          </p>
        </div>
        <div className="budgets-page__header-actions">
          <Button
            v2
            size="sm"
            priority="primary"
            addonStart={{ type: 'icon', value: <Edit size={16} /> }}
            onClick={() => createSnackbar({ text: 'Category editing is ready for review' } as any)}
          >
            Edit categories
          </Button>
        </div>
      </header>

      <section className="budgets-filters" aria-label="Spend filters">
        <div className="budgets-filters__select">
          <SelectInput
            size="sm"
            placeholder="Last 30 days"
            value={String(days)}
            items={[
              { type: 'option', value: '30' },
              { type: 'option', value: '60' },
              { type: 'option', value: '90' },
            ]}
            onChange={(value) => setDays(Number(value))}
            renderValue={(value) => `Last ${value} days`}
            renderTrigger={({ content }) => (
              <SelectInputTriggerButton
                as={Button}
                v2
                size="sm"
                priority="secondary-neutral"
                addonEnd={{ type: 'icon', value: <ChevronDown size={16} /> }}
                aria-label="Filter by period"
              >
                {content}
              </SelectInputTriggerButton>
            )}
          />
        </div>
        <div className="budgets-filters__select">
          <SelectInput
            size="sm"
            placeholder="All accounts"
            value={account}
            onChange={(value) => setAccount(value)}
            items={spendAccounts.map((item) => ({ type: 'option' as const, value: item.value }))}
            renderValue={(value) => spendAccounts.find((item) => item.value === value)?.label ?? value}
            renderTrigger={({ content }) => (
              <SelectInputTriggerButton
                as={Button}
                v2
                size="sm"
                priority="secondary-neutral"
                addonEnd={{ type: 'icon', value: <ChevronDown size={16} /> }}
                aria-label="Filter by account"
              >
                {content}
              </SelectInputTriggerButton>
            )}
          />
        </div>
        <div className="budgets-filters__select">
          <SelectInput
            size="sm"
            placeholder="All groups"
            value={group}
            onChange={(value) => setGroup(value)}
            items={spendGroups.map((item) => ({ type: 'option' as const, value: item.value }))}
            renderValue={(value) => spendGroups.find((item) => item.value === value)?.label ?? value}
            renderTrigger={({ content }) => (
              <SelectInputTriggerButton
                as={Button}
                v2
                size="sm"
                priority="secondary-neutral"
                addonEnd={{ type: 'icon', value: <ChevronDown size={16} /> }}
                aria-label="Filter by group"
              >
                {content}
              </SelectInputTriggerButton>
            )}
          />
        </div>
        {(account !== 'all' || group !== 'all' || category !== 'all') && (
          <Button v2 size="sm" priority="tertiary" onClick={resetFilters}>Clear filters</Button>
        )}
        <Button
          v2
          size="sm"
          priority="secondary-neutral"
          addonStart={{ type: 'icon', value: <Download size={16} /> }}
          onClick={() => createSnackbar({ text: 'Spend report downloaded' } as any)}
        >
          Export
        </Button>
      </section>

      <section className="budgets-hero" aria-label="Spend summary">
        <div className="budgets-hero__metric">
          <span className="np-text-body-default">Total spent</span>
          <strong className="budgets-hero__amount">{formatMoney(total)}</strong>
          <span className={`np-text-body-default budgets-hero__change${change <= 0 ? ' budgets-hero__change--positive' : ''}`}>
            <UpwardGraph size={16} /> {Math.abs(change).toFixed(1)}% {change <= 0 ? 'less' : 'more'} than the previous {days} days
          </span>
        </div>
        <div className="budgets-hero__budget">
          <div className="budgets-hero__budget-copy">
            <span className="np-text-body-default">Across active categories</span>
            <strong className="np-text-title-subsection">{budgetUsed}% used</strong>
            <span className="np-text-body-default">{formatMoney(Math.max(periodBudget - total, 0))} available</span>
          </div>
          <ProgressBar
            id="overall-budget-progress"
            title="Total category limit used"
            progress={{ value: Math.min(total, periodBudget), max: periodBudget }}
            textEnd=""
          />
        </div>
      </section>

      <section className="budgets-grid budgets-grid--top">
        <article className="budgets-card budgets-card--trend">
          <div className="budgets-card__heading">
            <div>
              <p className="np-text-title-body">Spending trend</p>
              <span className="np-text-body-default">Daily company spend in GBP</span>
            </div>
          </div>
          <div className="budgets-chart" aria-label="Area chart of daily spending">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 12, right: 4, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="spendArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-interactive-accent)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="var(--color-interactive-accent)" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="var(--color-border-neutral)" />
                <XAxis dataKey="date" tickFormatter={shortDate} minTickGap={32} tickLine={false} axisLine={false} />
                <YAxis tickFormatter={(value) => formatMoney(Number(value), true)} tickLine={false} axisLine={false} />
                <Tooltip formatter={(value) => formatMoney(Number(value))} labelFormatter={(label) => shortDate(String(label))} />
                <Area type="monotone" dataKey="amount" stroke="var(--color-interactive-primary)" strokeWidth={3} fill="url(#spendArea)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="budgets-card budgets-card--categories">
          <div className="budgets-card__heading">
            <div>
              <p className="np-text-title-body">By category</p>
              <span className="np-text-body-default">Share of selected spend</span>
            </div>
          </div>
          <div className="category-ring">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categories} dataKey="amount" nameKey="category" innerRadius="68%" outerRadius="94%" paddingAngle={2} cornerRadius="50%" stroke="none">
                  {categories.map((item, index) => (
                    <Cell
                      key={item.category}
                      fill={[
                        'var(--color-interactive-control)',
                        'var(--color-bright-orange)',
                        'var(--color-dark-maroon)',
                        'var(--color-bright-blue)',
                        'var(--color-bright-green)',
                        'var(--color-forest-green)',
                      ][index % 6]}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatMoney(Number(value))} />
              </PieChart>
            </ResponsiveContainer>
            <div className="category-ring__center">
              <strong>{categories.filter((item) => item.amount > 0).length}</strong>
              <span>categories</span>
            </div>
          </div>
        </article>
      </section>

      <section className="budgets-card budgets-card--calendar">
        <div className="budgets-card__heading">
          <div>
            <p className="np-text-title-body">Spending by date</p>
            <span className="np-text-body-default">Darker days had higher spend</span>
          </div>
          <span className="np-text-body-default">14 Mar – 10 Apr</span>
        </div>
        <Heatmap transactions={filtered} />
      </section>

      <section className="budgets-grid budgets-grid--bottom">
        <article className="budgets-card">
          <div className="budgets-card__heading">
            <div>
              <p className="np-text-title-body">Categories</p>
              <span className="np-text-body-default">Select a category to focus the dashboard</span>
            </div>
          </div>
          <div className="category-list">
            {categories.map((item) => {
              const limit = item.limit * (days / 30);
              const used = limit ? Math.round((item.amount / limit) * 100) : 0;
              const { icon: CategoryIcon, tone } = CATEGORY_APPEARANCE[item.category];
              const budgetDescription = `${used}% of ${formatMoney(limit, true)} category limit`;
              return (
                /* A full-width category filter, rather than a standalone action button. */
                <button
                  type="button"
                  className={`category-row category-row--${tone}${category === item.category ? ' category-row--selected' : ''}`}
                  key={item.category}
                  aria-pressed={category === item.category}
                  aria-label={`${item.category}: ${formatMoney(item.amount)}, ${budgetDescription}`}
                  title={budgetDescription}
                  onClick={() => setCategory(category === item.category ? 'all' : item.category)}
                >
                  <AvatarView
                    size={40}
                    className="category-row__avatar"
                    style={{ backgroundColor: 'var(--category-color)', color: 'var(--category-icon-color)' }}
                    aria-hidden
                  >
                    <span className="category-row__icon"><CategoryIcon size={24} /></span>
                  </AvatarView>
                  <span className="category-row__data">
                    <span className="category-row__label">
                      <span className="category-row__name">{item.category}</span>
                      <strong className="category-row__amount">{formatMoney(item.amount, true)}</strong>
                    </span>
                    <Progress
                      id={`category-budget-${item.category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                      className="category-row__bar"
                      progress={{ value: Math.min(item.amount, limit), max: limit }}
                    />
                  </span>
                </button>
              );
            })}
          </div>
        </article>

        <article className="budgets-card">
          <div className="budgets-card__heading">
            <div>
              <p className="np-text-title-body">Top merchants</p>
              <span className="np-text-body-default">Largest spend in this view</span>
            </div>
          </div>
          <ol className="merchant-list">
            {topMerchants.map((merchant, index) => (
              <li key={merchant.name}>
                <span>{index + 1}</span>
                <div>
                  <strong className="np-text-body-large">{merchant.name}</strong>
                  <small className="np-text-body-default">{Math.round((merchant.amount / Math.max(total, 1)) * 100)}% of spend</small>
                </div>
                <strong className="np-text-body-large">{formatMoney(merchant.amount)}</strong>
              </li>
            ))}
          </ol>
        </article>
      </section>
    </div>
  );
}
