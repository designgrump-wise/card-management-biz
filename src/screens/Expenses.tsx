import { useState, type MouseEvent } from 'react';
import { Body, Button, ListItem, Modal, SearchInput, SelectInput, Size, Table, Tag, Title } from '@transferwise/components';
import { Receipt, ScanSparkle, Slider } from '@transferwise/icons';
import { TransactionAvatarContent } from '../components/TransactionAvatarContent';
import './Expenses.css';

const assetPathPrefix = '/assets/expenses';
const assets = {
  avatarBorder: `${assetPathPrefix}/eb4df.svg`,
  filters: `${assetPathPrefix}/c9d54.svg`,
  download: `${assetPathPrefix}/77213.svg`,
  viewReceipt: `${assetPathPrefix}/b355c.svg`,
  plus: `${assetPathPrefix}/c162a.svg`,
  previous: `${assetPathPrefix}/8efcf.svg`,
  next: `${assetPathPrefix}/32cba.svg`,
};

type Expense = {
  id: string;
  date: string;
  merchant: string;
  image: string;
  reviewed: boolean;
  account: string;
  receipt: boolean;
};

const initialExpenses: Expense[] = [
  { id: '1password', date: '12 Oct', merchant: '1Password', image: `${assetPathPrefix}/3a611.png`, reviewed: true, account: '200 - Office supplies', receipt: true },
  { id: 'staples', date: '08 Oct', merchant: 'Staples', image: `${assetPathPrefix}/staples.png`, reviewed: true, account: '200 - Office supplies', receipt: true },
  { id: 'sainsburys', date: '28 Sep', merchant: 'Sainsburys', image: `${assetPathPrefix}/sainsburys.png`, reviewed: true, account: '200 - Office supplies', receipt: true },
  { id: 'tfl', date: '21 Sep', merchant: 'Transport for London', image: `${assetPathPrefix}/tfl.png`, reviewed: false, account: 'No account assigned', receipt: false },
];

export function Expenses({ onSettings }: { onSettings: () => void }) {
  const [expenses, setExpenses] = useState(initialExpenses);
  const [tab, setTab] = useState(0);
  const [search, setSearch] = useState('');
  const [account, setAccount] = useState('All accounts');
  const [receiptFilter, setReceiptFilter] = useState('All receipts');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [matchingOpen, setMatchingOpen] = useState(false);
  const [matchId, setMatchId] = useState('tfl');
  const [unmatched, setUnmatched] = useState(2);
  const [ascending, setAscending] = useState(false);
  const [pageSize, setPageSize] = useState(50);
  const [page, setPage] = useState(1);
  const selected = expenses.find((expense) => expense.id === selectedId);
  const reviewed = expenses.filter((expense) => expense.reviewed).length;
  const tabs = [
    { label: 'All', count: expenses.length },
    { label: 'Needs review', count: expenses.length - reviewed },
    { label: 'Reviewed', count: reviewed },
  ];
  const activeFilters = account !== 'All accounts' || receiptFilter !== 'All receipts';
  const filtered = expenses.filter((expense) =>
    (tab === 0 || (tab === 1 ? !expense.reviewed : expense.reviewed)) &&
    `${expense.merchant} ${expense.account} ${expense.date}`.toLowerCase().includes(search.trim().toLowerCase()) &&
    (account === 'All accounts' || expense.account === account) &&
    (receiptFilter === 'All receipts' || (receiptFilter === 'Missing receipt' ? !expense.receipt : expense.receipt))
  );
  if (ascending) filtered.reverse();
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const updateSelected = (patch: Partial<Expense>) => setExpenses((current) =>
    current.map((expense) => expense.id === selectedId ? { ...expense, ...patch } : expense));

  function exportCsv() {
    const rows = [
      ['Date', 'Merchant', 'Status', 'Account', 'Receipt', 'Amount', 'Converted amount'],
      ...filtered.map((expense) => [expense.date, expense.merchant, expense.reviewed ? 'Reviewed' : 'Needs review', expense.account, expense.receipt ? 'Attached' : 'Missing', '24.80 GBP', '28.92 EUR']),
    ];
    const csv = rows.map((row) => row.map((value) => `"${value.replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'expenses.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  return (
    <section className="expenses-page" aria-labelledby="expenses-title">
      <div className="expenses-page__heading">
        <Title as="h1" type="title-screen" id="expenses-title">Expenses</Title>
        <div className="expenses-page__actions">
          <Button v2 size="sm" priority="secondary-neutral" onClick={onSettings} addonStart={{ type: 'icon', value: <Slider size={16} /> }}>Settings</Button>
          <Button v2 size="sm" priority="secondary-neutral" onClick={() => setMatchingOpen(true)} addonStart={{ type: 'icon', value: <ScanSparkle size={16} /> }}>Match receipt</Button>
        </div>
      </div>

      {unmatched > 0 && (
        <ListItem
          as="div"
          className="expenses-page__unmatched"
          title={`${unmatched} unmatched receipts`}
          subtitle="We could not match these receipts to a transaction"
          media={
            <ListItem.AvatarView size={48} badge={{ type: 'notification' }}>
              <Receipt size={24} />
            </ListItem.AvatarView>
          }
          control={<ListItem.Navigation onClick={() => setMatchingOpen(true)} />}
        />
      )}

      <div className="expenses-page__toolbar">
        <div className="flex min-w-0 gap-6 overflow-x-auto border-b border-[var(--color-border-neutral)]" role="tablist" aria-label="Expense status">
          {tabs.map(({ label, count }, index) => (
            <button
              key={label}
              id={`expense-tab-${index}`}
              type="button"
              role="tab"
              aria-selected={tab === index}
              aria-controls="expense-results"
              tabIndex={tab === index ? 0 : -1}
              className={`flex shrink-0 items-center gap-2 border-0 border-b-2 bg-transparent px-0! pb-4! pt-2! text-sm font-semibold ${tab === index ? 'border-[var(--color-interactive-primary)] text-[var(--color-interactive-primary)]' : 'border-transparent text-[var(--color-content-secondary)]'}`}
              onClick={() => { setTab(index); setPage(1); }}
              onKeyDown={(event) => {
                const next = event.key === 'Home' ? 0
                  : event.key === 'End' ? tabs.length - 1
                  : event.key === 'ArrowRight' ? (index + 1) % tabs.length
                  : event.key === 'ArrowLeft' ? (index + tabs.length - 1) % tabs.length
                  : -1;
                if (next >= 0) {
                  event.preventDefault();
                  setTab(next);
                  setPage(1);
                  document.getElementById(`expense-tab-${next}`)?.focus();
                }
              }}
            >
              {label}
              <span className="rounded-full bg-[var(--color-background-neutral)] px-2 py-0.5 text-xs">{count}</span>
            </button>
          ))}
        </div>
        <div className="expenses-page__actions">
          <SearchInput className="expenses-page__search" size={Size.SMALL} placeholder="Search" aria-label="Search expenses" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} />
          <Button v2 size="sm" priority="secondary-neutral" onClick={() => setFiltersOpen(true)} addonStart={{ type: 'icon', value: <img src={assets.filters} alt="" /> }}>{activeFilters ? 'Filters (active)' : 'Filters'}</Button>
          <Button v2 size="sm" priority="primary" onClick={exportCsv} addonStart={{ type: 'icon', value: <img src={assets.download} alt="" /> }}>Export CSV</Button>
        </div>
      </div>

      <div className="expenses-page__table-wrap" id="expense-results" role="tabpanel" aria-labelledby={`expense-tab-${tab}`}>
        <Table
          aria-labelledby="expenses-title"
          fullWidth
          className="expenses-page__table"
          data={{
            headers: [
              { header: 'Date', width: '9%' },
              { header: 'Merchant', width: '29%' },
              { header: 'Status', width: '15%' },
              { header: 'Account', width: '20%' },
              { header: 'Receipt', width: '15%' },
              { header: 'Amount', width: '12%', alignment: 'right' },
            ],
            rows: visible.map((expense) => ({
              id: expense.id,
              cells: [
                { className: 'expenses-page__cell--date', children: <Body type="body-default-bold">{expense.date}</Body> },
                { className: 'expenses-page__cell--merchant', children: <div className="expenses-page__merchant"><div className="expenses-page__avatar"><TransactionAvatarContent merchant={expense.merchant} logo={expense.image} size={32} /><img src={assets.avatarBorder} alt="" /></div><Body type="body-large-bold">{expense.merchant}</Body></div> },
                { className: 'expenses-page__cell--status', children: <Tag label={expense.reviewed ? 'Reviewed' : 'Needs review'} sentiment={expense.reviewed ? 'success' : 'warning'} size="large" /> },
                { className: 'expenses-page__cell--account', children: <Body>{expense.account}</Body> },
                { className: 'expenses-page__cell--receipt', children: <Button v2 size="sm" priority="tertiary" onClick={(event: MouseEvent<HTMLButtonElement>) => { event.stopPropagation(); expense.receipt ? setSelectedId(expense.id) : (setMatchId(expense.id), setMatchingOpen(true)); }} addonEnd={{ type: 'icon', value: <img src={expense.receipt ? assets.viewReceipt : assets.plus} alt="" /> }}>{expense.receipt ? 'View recepit' : 'Add receipt'}</Button> },
                { className: 'expenses-page__cell--amount', alignment: 'right', children: <div><Body type="body-default-bold">24.80 GBP</Body><Body className="expenses-page__secondary">28.92 EUR</Body></div> },
              ],
            })),
            onRowClick: (row) => { if ('id' in row) setSelectedId(String(row.id)); },
          }}
        />
        {filtered.length === 0 && <Body className="expenses-page__empty" role="status">No expenses found. Try another search or clear your filters.</Body>}
      </div>

      <div className="expenses-page__footer">
        <div className="expenses-page__actions">
          <SelectInput
            size="sm"
            value={pageSize}
            items={[2, 10, 25, 50].map((value) => ({ type: 'option' as const, value }))}
            renderValue={(value) => `${value} per page`}
            onChange={(value) => { setPageSize(value); setPage(1); }}
            UNSAFE_triggerButtonProps={{ id: 'expenses-per-page', 'aria-label': 'Expenses per page', 'aria-labelledby': undefined, 'aria-describedby': undefined, 'aria-invalid': undefined }}
          />
          <Body className="expenses-page__secondary" aria-live="polite">Showing {filtered.length ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, filtered.length)} of {filtered.length} transactions</Body>
        </div>
        <div className="expenses-page__actions" aria-label="Expenses pagination">
          <Button v2 size="sm" priority="tertiary" aria-label="Previous page" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}><img src={assets.previous} alt="" /></Button>
          <Button v2 size="sm" priority="secondary" aria-current="page">{currentPage}</Button>
          <Button v2 size="sm" priority="tertiary" aria-label="Next page" disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)}><img src={assets.next} alt="" /></Button>
        </div>
      </div>

      <Modal open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filter expenses" body={
        <div className="expenses-page__modal">
          <Body>Account</Body>
          <SelectInput value={account} items={['All accounts', '200 - Office supplies', 'No account assigned'].map((value) => ({ type: 'option' as const, value }))} onChange={(value) => { setAccount(value); setPage(1); }} />
          <Body>Receipt</Body>
          <SelectInput value={receiptFilter} items={['All receipts', 'With receipt', 'Missing receipt'].map((value) => ({ type: 'option' as const, value }))} onChange={(value) => { setReceiptFilter(value); setPage(1); }} />
          <Button v2 priority="secondary-neutral" onClick={() => { setAscending(!ascending); setPage(1); }}>{ascending ? 'Date: oldest first' : 'Date: newest first'}</Button>
        </div>
      } footer={<div className="expenses-page__actions"><Button v2 priority="tertiary" onClick={() => { setAccount('All accounts'); setReceiptFilter('All receipts'); setAscending(false); setPage(1); }}>Clear filters</Button><Button v2 onClick={() => setFiltersOpen(false)}>Show expenses</Button></div>} />

      <Modal open={matchingOpen} onClose={() => setMatchingOpen(false)} title="Match receipt" body={
        <div className="expenses-page__modal">
          <Body>{unmatched ? `${unmatched} unmatched receipts. Select a transaction to attach a receipt to.` : 'All receipts have been matched.'}</Body>
          {unmatched > 0 && <SelectInput value={matchId} items={expenses.map((expense) => ({ type: 'option' as const, value: expense.id }))} renderValue={(id) => expenses.find((expense) => expense.id === id)?.merchant ?? id} onChange={setMatchId} placeholder="Select a transaction" />}
          <Body className="expenses-page__secondary">Prototype only: matching and review changes last until you reload.</Body>
        </div>
      } footer={<Button v2 disabled={!unmatched || !expenses.some((expense) => expense.id === matchId)} onClick={() => { setExpenses((current) => current.map((expense) => expense.id === matchId ? { ...expense, receipt: true } : expense)); setUnmatched((count) => count - 1); setMatchingOpen(false); }}>Match receipt</Button>} />

      <Modal open={!!selected} onClose={() => setSelectedId(null)} title={selected?.merchant ?? 'Expense'} body={selected && (
        <div className="expenses-page__modal">
          <Body type="body-large-bold">24.80 GBP</Body>
          <Body className="expenses-page__secondary">{selected.date} · 28.92 EUR</Body>
          <Tag label={selected.reviewed ? 'Reviewed' : 'Needs review'} sentiment={selected.reviewed ? 'success' : 'warning'} />
          <Body>Account</Body>
          <SelectInput value={selected.account} items={['No account assigned', '200 - Office supplies', 'Travel'].map((value) => ({ type: 'option' as const, value }))} onChange={(value) => updateSelected({ account: value })} />
          <Body>{selected.receipt ? 'Receipt attached. The source design does not include a receipt document to preview.' : 'No receipt attached.'}</Body>
          {!selected.receipt && <Button v2 priority="secondary-neutral" onClick={() => { setMatchId(selected.id); setSelectedId(null); setMatchingOpen(true); }}>Add receipt</Button>}
        </div>
      )} footer={selected && <Button v2 onClick={() => { updateSelected({ reviewed: !selected.reviewed }); setSelectedId(null); }}>{selected.reviewed ? 'Mark as needs review' : 'Mark as reviewed'}</Button>} />
    </section>
  );
}
