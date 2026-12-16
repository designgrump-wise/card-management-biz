import { useState, type FormEvent } from 'react';
import { Button, IconButton, Input, InputGroup, Modal, Table, useSnackbar } from '@transferwise/components';
import './ChartOfAccounts.css';

const assetPathPrefix = '/assets/chart-of-accounts';
const assets = {
  plus: `${assetPathPrefix}/3ba79.svg`,
  search: `${assetPathPrefix}/65518.svg`,
  archive: `${assetPathPrefix}/f6140.svg`,
};

type ExpenseAccount = { code: string; name: string };

const initialAccounts: ExpenseAccount[] = [
  { code: '0420', name: 'Travel & accommodation' },
  { code: '0430', name: 'Software & subscriptions' },
  { code: '0440', name: 'Office supplies' },
];

export function ChartOfAccounts() {
  const [accounts, setAccounts] = useState(initialAccounts);
  const [search, setSearch] = useState('');
  const [creating, setCreating] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const createSnackbar = useSnackbar();
  const query = search.trim().toLowerCase();
  const filtered = accounts.filter((account) =>
    `${account.code} ${account.name}`.toLowerCase().includes(query),
  );

  function openNewAccount() {
    setCode('');
    setName('');
    setError('');
    setCreating(true);
  }

  function createAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextCode = code.trim();
    const nextName = name.trim();
    if (!nextCode || !nextName) {
      setError('Enter an account code and name.');
      return;
    }
    if (accounts.some((account) => account.code.toLowerCase() === nextCode.toLowerCase())) {
      setError('An account with this code already exists. Choose a different code.');
      return;
    }
    setAccounts((current) => [...current, { code: nextCode, name: nextName }]);
    setSearch('');
    setCreating(false);
    createSnackbar({ text: <span className="chart-accounts__notification">Account created</span> });
  }

  function archiveAccount(codeToArchive: string) {
    setAccounts((current) => current.filter((account) => account.code !== codeToArchive));
    createSnackbar({ text: <span className="chart-accounts__notification">Account archived</span> });
  }

  return (
    <section className="chart-accounts" aria-labelledby="expense-accounts-title">
      <header className="chart-accounts__header">
        <h1 id="expense-accounts-title">Expense accounts</h1>
        <p>Create and manage accounts for different types of business expenses, such as travel, office supplies and marketing.</p>
        <div className="chart-accounts__toolbar">
          <Button
            v2
            size="sm"
            priority="primary"
            className="chart-accounts__new"
            addonStart={{ type: 'icon', value: <img src={assets.plus} alt="" /> }}
            onClick={openNewAccount}
          >
            New account
          </Button>
          <InputGroup
            className="chart-accounts__search"
            addonStart={{ content: <img src={assets.search} alt="" />, initialContentWidth: 16, padding: 'sm' }}
          >
            <Input
              size="sm"
              shape="pill"
              role="searchbox"
              inputMode="search"
              aria-label="Search expense accounts"
              placeholder="Search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </InputGroup>
        </div>
      </header>

      <Table
        aria-labelledby="expense-accounts-title"
        fullWidth
        className="chart-accounts__table"
        data={{
          headers: [
            { header: 'Code', className: 'chart-accounts__code-heading' },
            { header: 'Name' },
            { header: 'Actions', className: 'chart-accounts__action-heading', width: '64px' },
          ],
          rows: filtered.map((account) => ({
            cells: [
              { className: 'chart-accounts__code', children: account.code },
              { className: 'chart-accounts__name', children: account.name },
              {
                className: 'chart-accounts__action',
                children: (
                  <IconButton
                    size={32}
                    priority="secondary"
                    type="negative"
                    aria-label={`Archive ${account.name}`}
                    onClick={() => archiveAccount(account.code)}
                  >
                    <img src={assets.archive} alt="" />
                  </IconButton>
                ),
              },
            ],
          })),
        }}
      />
      {filtered.length === 0 && (
        <p className="chart-accounts__empty" role="status">
          {query ? 'No accounts match your search.' : 'No expense accounts yet. Create a new account to get started.'}
          {query && <Button v2 size="sm" priority="tertiary" onClick={() => setSearch('')}>Clear search</Button>}
        </p>
      )}

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="New expense account"
        size="sm"
        body={
          <form id="new-expense-account" className="chart-accounts__form" onSubmit={createAccount}>
            <label htmlFor="expense-account-code">Code</label>
            <Input
              id="expense-account-code"
              autoFocus
              required
              maxLength={20}
              autoComplete="off"
              placeholder="e.g. 0450"
              value={code}
              aria-invalid={!!error}
              aria-describedby={error ? 'expense-account-error' : undefined}
              onChange={(event) => { setCode(event.target.value); setError(''); }}
            />
            <label htmlFor="expense-account-name">Name</label>
            <Input
              id="expense-account-name"
              required
              maxLength={120}
              autoComplete="off"
              placeholder="e.g. Marketing"
              value={name}
              onChange={(event) => { setName(event.target.value); setError(''); }}
            />
            {error && <p id="expense-account-error" className="chart-accounts__error" role="alert">{error}</p>}
          </form>
        }
        footer={
          <div className="chart-accounts__form-actions">
            <Button v2 size="sm" priority="secondary-neutral" onClick={() => setCreating(false)}>Cancel</Button>
            <Button v2 size="sm" type="submit" form="new-expense-account">Create account</Button>
          </div>
        }
      />
    </section>
  );
}
