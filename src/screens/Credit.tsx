import { useState } from 'react';
import {
  AvatarView, Body, Button, CardContainer, Display, Modal, ProgressBar,
  SearchInput, Size, Switch, Table, Tabs, Tag, Title, useSnackbar,
} from '@transferwise/components';
import { Bank, CardDetail, Download, Settings } from '@transferwise/icons';
import { usePrototypeNames } from '../context/PrototypeNames';
import { TransactionAvatarContent } from '../components/TransactionAvatarContent';
import { creditAccount, creditActivity as activity, creditOwed, creditPending } from '@shared/data/credit-account';
import './Credit.css';

const CREDIT_LIMIT = creditAccount.limit;
const OPENING_BALANCE = creditOwed - creditPending;
const STATEMENT_BALANCE = creditAccount.statementBalance;
const PENDING = creditPending;
const money = (value: number) => new Intl.NumberFormat('en-US', {
  style: 'currency', currency: creditAccount.currency,
}).format(value);

function csvUrl(rows: (string | number)[][]) {
  const csv = rows.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  return `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;
}

export function Credit({ onManageCards }: { onManageCards: () => void }) {
  const { businessName } = usePrototypeNames();
  const snackbar = useSnackbar();
  const [tab, setTab] = useState(0);
  const [search, setSearch] = useState('');
  const [autopay, setAutopay] = useState(true);
  const [dialog, setDialog] = useState<'payment' | 'settings' | null>(null);
  const [paid, setPaid] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<typeof activity[number] | null>(null);
  const balance = OPENING_BALANCE - (paid ? STATEMENT_BALANCE : 0);
  const available = CREDIT_LIMIT - balance - PENDING;
  const visibleActivity = activity.filter((item) => `${item.name} ${item.detail} ${item.card}`.toLowerCase().includes(search.toLowerCase()));
  const exportRows = tab === 1
    ? [['Date', 'Description', 'Amount USD'], ...(paid ? [['10 Apr 2026', 'Demo payment', STATEMENT_BALANCE]] : []), ['1 Apr 2026', 'Automatic payment', 6420.75]]
    : [['Date', 'Merchant', 'Card', 'Amount USD', 'Status'], ...visibleActivity.map((item) => [item.date, item.name, item.card, item.amount, item.pending ? 'Pending' : 'Completed'])];

  const activityTable = (
    <div className="credit-page__tab-content">
      <div className="credit-page__toolbar">
        <div className="credit-page__search">
          <SearchInput size={Size.MEDIUM} aria-label="Search credit activity" placeholder="Search activity" value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>
        <Body className="credit-page__muted">1–10 April 2026</Body>
      </div>
      <div className="credit-page__table">
        <Table aria-labelledby="credit-activity-title" fullWidth data={{
          headers: [{ header: 'Merchant' }, { header: 'Date' }, { header: 'Card' }, { header: 'Status' }, { header: 'Amount', alignment: 'right' }],
          rows: visibleActivity.map((item) => ({
            id: item.id,
            cells: [
              { cell: { type: 'leading', primaryText: item.name, secondaryText: item.detail, avatar: { asset: <TransactionAvatarContent merchant={item.name} /> } } },
              { cell: { type: 'text', text: item.date } },
              { cell: { type: 'text', text: item.card } },
              { children: <Tag label={item.pending ? 'Pending' : 'Completed'} sentiment={item.pending ? 'neutral' : 'success'} /> },
              { alignment: 'right', children: <Body type="body-default-bold">{money(item.amount)}</Body> },
            ],
          })),
          onRowClick: (row) => setSelectedActivity(activity.find((item) => item.id === ('id' in row ? row.id : '')) ?? null),
        }} />
      </div>
    </div>
  );

  const paymentsTable = (
    <div className="credit-page__tab-content credit-page__table">
      <Table fullWidth data={{
        headers: [{ header: 'Payment' }, { header: 'Date' }, { header: 'Status' }, { header: 'Amount', alignment: 'right' }],
        rows: [
          ...(paid ? [{ cells: [
            { cell: { type: 'leading' as const, primaryText: 'Demo payment', secondaryText: 'Main account · USD' } },
            { cell: { type: 'text' as const, text: '10 Apr 2026' } },
            { children: <Tag label="Demo" sentiment="proposition" /> },
            { alignment: 'right' as const, children: <Body type="body-default-bold">{money(STATEMENT_BALANCE)}</Body> },
          ] }] : []),
          { cells: [
            { cell: { type: 'leading', primaryText: 'Automatic payment', secondaryText: 'Main account · USD' } },
            { cell: { type: 'text', text: '1 Apr 2026' } },
            { children: <Tag label="Completed" sentiment="success" /> },
            { alignment: 'right', children: <Body type="body-default-bold">{money(6420.75)}</Body> },
          ] },
        ],
      }} />
    </div>
  );

  const statementsTable = (
    <div className="credit-page__tab-content credit-page__table">
      <Table fullWidth data={{
        headers: [{ header: 'Statement period' }, { header: 'Closing balance', alignment: 'right' }, { header: 'Download', alignment: 'right' }],
        rows: [
          { month: 'March 2026', period: '1–31 Mar 2026', amount: STATEMENT_BALANCE },
          { month: 'February 2026', period: '1–28 Feb 2026', amount: 6420.75 },
          { month: 'January 2026', period: '1–31 Jan 2026', amount: 5186.20 },
        ].map((statement) => ({ cells: [
          { cell: { type: 'leading', primaryText: statement.month, secondaryText: statement.period } },
          { alignment: 'right', children: <Body type="body-default-bold">{money(statement.amount)}</Body> },
          { alignment: 'right', children: <Button v2 size="sm" priority="tertiary" href={csvUrl([['Demo statement', 'Period', 'Closing balance USD'], [statement.month, statement.period, statement.amount]])} download={`wise-credit-${statement.month.replace(' ', '-').toLowerCase()}.csv`} addonStart={{ type: 'icon', value: <Download size={16} /> }}>CSV</Button> },
        ] })),
      }} />
    </div>
  );

  return (
    <div className="credit-page">
      <header className="credit-page__header">
        <div>
          <div className="credit-page__title-row">
            <Title as="h1" type="title-screen">Business Credit</Title>
            <Tag label="Active" sentiment="success" />
          </div>
          <Body className="credit-page__muted credit-page__subtitle">A little more room for your business to grow.</Body>
        </div>
        <Button v2 size="md" priority="secondary-neutral" addonStart={{ type: 'icon', value: <Settings size={16} /> }} onClick={() => setDialog('settings')}>Settings</Button>
      </header>

      <CardContainer className="credit-page__overview" padding="none">
        <div className="credit-page__balance">
          <Body className="credit-page__muted">Current balance</Body>
          <Display as="h2" type="display-number-small" className="credit-page__balance-amount">
            <span className="font-['Wise_Sans:Heavy']">{money(balance)}</span>
          </Display>
          <Body className="credit-page__muted">+ {money(PENDING)} in pending transactions</Body>
          <div className="credit-page__balance-actions">
            <Button v2 size="md" priority="primary" disabled={paid} onClick={() => setDialog('payment')}>{paid ? 'Statement paid' : 'Make a payment'}</Button>
            <Button v2 size="md" priority="tertiary" onClick={() => setTab(2)}>View statements</Button>
          </div>
        </div>
        <div className="credit-page__limit">
          <div className="credit-page__between">
            <Body className="credit-page__muted">Available to spend</Body>
            <CardDetail size={24} />
          </div>
          <Title as="h2" type="title-section">{money(available)}</Title>
          <ProgressBar id="credit-limit" title="Credit limit used, including pending" progress={{ value: balance + PENDING, max: CREDIT_LIMIT }} textEnd={`${Math.round((balance + PENDING) / CREDIT_LIMIT * 100)}%`} />
          <div className="credit-page__between">
            <Body className="credit-page__muted">Total credit limit</Body>
            <Body type="body-default-bold">{money(CREDIT_LIMIT)}</Body>
          </div>
        </div>
      </CardContainer>

      <div className="credit-page__details">
        <CardContainer className="credit-page__detail">
          <div className="credit-page__between">
            <Body className="credit-page__muted">Next payment</Body>
            <Tag label={paid ? 'Paid' : autopay ? 'Autopay on' : 'Autopay off'} sentiment={paid || autopay ? 'success' : 'warning'} />
          </div>
          <Title as="h2" type="title-section">{money(paid ? 0 : STATEMENT_BALANCE)}</Title>
          <Body className="credit-page__muted">{paid ? 'You’re all caught up' : 'Due on 1 May 2026'}</Body>
          <div className="credit-page__detail-footer">
            <Bank size={16} />
            <Body>Main account · USD</Body>
          </div>
        </CardContainer>
        <CardContainer className="credit-page__detail credit-page__rewards">
          <div className="credit-page__between">
            <Body>Cashback earned</Body>
            <Tag label="1.5% cashback" sentiment="proposition" />
          </div>
          <Title as="h2" type="title-section">{money(192.61)}</Title>
          <Body>From your spending this month</Body>
          <Body className="credit-page__detail-footer">A little back. On every purchase.</Body>
        </CardContainer>
        <CardContainer className="credit-page__detail">
          <div className="credit-page__between">
            <Body className="credit-page__muted">Your credit cards</Body>
            <CardDetail size={24} />
          </div>
          <Title as="h2" type="title-section">Made for teamwork</Title>
          <Body className="credit-page__muted">Keep company spending in your control.</Body>
          <div className="credit-page__detail-footer">
            <Button v2 size="sm" priority="tertiary" onClick={onManageCards}>Manage cards</Button>
          </div>
        </CardContainer>
      </div>

      <section className="credit-page__activity" aria-labelledby="credit-activity-title">
        <div className="credit-page__section-header">
          <Title as="h2" type="title-section" id="credit-activity-title">Account activity</Title>
          {tab !== 2 && <Button v2 size="sm" priority="secondary-neutral" href={csvUrl(exportRows)} download={`wise-credit-${tab === 1 ? 'payments' : 'activity'}.csv`} addonStart={{ type: 'icon', value: <Download size={16} /> }}>Export</Button>}
        </div>
        <Tabs name="credit-activity" selected={tab} onTabSelect={setTab} headerWidth="auto" changeTabOnSwipe={false} tabs={[
          { title: 'Transactions', content: activityTable, disabled: false },
          { title: 'Payments', content: paymentsTable, disabled: false },
          { title: 'Statements', content: statementsTable, disabled: false },
        ]} />
      </section>
      <Body className="credit-page__footnote">Demo account · Figures are illustrative. Payments and settings apply to this preview only.</Body>

      <Modal open={dialog === 'settings'} title="Credit settings" onClose={() => setDialog(null)} body={
        <div className="credit-page__dialog">
          <Title type="title-subsection">{businessName}</Title>
          <Body className="credit-page__muted">Credit account · USD</Body>
          <div className="credit-page__between">
            <div><Body id="credit-autopay-label" type="body-default-bold">Automatic payments</Body><Body className="credit-page__muted">Pay your full statement balance on the due date.</Body></div>
            <Switch aria-labelledby="credit-autopay-label" checked={autopay} onClick={() => setAutopay(!autopay)} />
          </div>
          <Body>Payment account: Main account · USD</Body>
          <Body className="credit-page__muted">This is a preview setting. No bank instructions will be changed.</Body>
        </div>
      } footer={<Button v2 size="md" onClick={() => setDialog(null)}>Done</Button>} />
      <Modal open={dialog === 'payment'} title="Make a payment" onClose={() => setDialog(null)} body={
        <div className="credit-page__dialog">
          <Body className="credit-page__muted">Pay your latest statement in full</Body>
          <Title type="title-section">{money(STATEMENT_BALANCE)}</Title>
          <Body>From Main account · USD</Body>
          <Body className="credit-page__muted">This demo updates your credit overview for this session. No money will be moved.</Body>
        </div>
      } footer={<div className="credit-page__dialog-actions">
        <Button v2 size="md" priority="secondary-neutral" onClick={() => setDialog(null)}>Cancel</Button>
        <Button v2 size="md" onClick={() => {
          setPaid(true);
          setDialog(null);
          snackbar({ text: 'Demo payment applied. No money was moved.' });
        }}>Confirm demo payment</Button>
      </div>} />
      <Modal open={selectedActivity !== null} title={selectedActivity?.name ?? 'Transaction details'} onClose={() => setSelectedActivity(null)} body={selectedActivity && (
        <div className="credit-page__dialog">
          <AvatarView size={48}><TransactionAvatarContent merchant={selectedActivity.name} /></AvatarView>
          <Title type="title-section">{money(selectedActivity.amount)}</Title>
          <Tag label={selectedActivity.pending ? 'Pending' : 'Completed'} sentiment={selectedActivity.pending ? 'neutral' : 'success'} />
          <Body>{selectedActivity.detail}</Body>
          <Body className="credit-page__muted">{selectedActivity.date} · Card ending {selectedActivity.card.replace('•• ', '')}</Body>
        </div>
      )} />
    </div>
  );
}
