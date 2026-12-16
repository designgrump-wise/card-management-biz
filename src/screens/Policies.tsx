import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import Image from '@/components/PrototypeImage';
import { Button, CardContainer, Checkbox, Container, Field, IconButton, Input, ListItem, MoneyInput, RadioGroup, SelectInput, Switch, Title } from '@transferwise/components';
import { Card, CheckCircle, ChevronRight, Clock, Documents, Freeze, Lock, Plus, Receipt, Tags } from '@transferwise/icons';
import { departmentJars } from '@shared/data/jar-data';
import { useLanguage } from '../context/Language';
import type { TranslationKey } from '../translations/en';
import './Policies.css';

type RuleId = 'receipt' | 'notes' | 'category' | 'controls' | 'locking' | 'timeframe' | 'approval';
type Rule = {
  id: RuleId;
  title: string;
  icon: ReactNode;
  copy: string;
  description?: string;
};
type Setting = {
  enabled: boolean;
  amount: string;
  currency: 'EUR' | 'GBP' | 'USD';
  merchants: string;
  merchantTypes: string[];
  restriction: string;
  consequence: string;
  userGroups: string[] | null;
};
type Tab = 'card-spend' | 'reimbursements';

const cardRules: Rule[] = [
  { id: 'receipt', title: 'Receipt requirement', icon: <Receipt size={24} />, copy: 'Receipt required if transaction amount exceeds' },
  { id: 'notes', title: 'Notes requirement', icon: <Documents size={24} />, copy: 'Notes required if a transaction exceeds' },
  { id: 'category', title: 'Category requirement', icon: <Tags size={24} />, copy: 'Category required if transaction amount exceeds' },
  { id: 'controls', title: 'Spend controls', icon: <Card size={24} />, copy: '', description: 'Will override controls set for individual cards' },
  { id: 'locking', title: 'Automatic card locking', icon: <Lock size={24} />, copy: 'Lock cards if violations remain unresolved for', description: 'Lock cards with unresolved policy violations' },
];
const reimbursementRules: Rule[] = [
  { ...cardRules[0], copy: 'Receipt required for expenses that exceed' },
  { ...cardRules[1], copy: 'Notes required for expenses and mileage reimbursements that exceed' },
  { ...cardRules[2], copy: 'Category required for expenses that exceed' },
  { id: 'timeframe', title: 'Timeframe restriction', icon: <Clock size={24} />, copy: 'Expenses and mileage reimbursements must be submitted within' },
  { id: 'approval', title: 'Self-approval', icon: <CheckCircle size={24} />, copy: 'Allow team members with approval permissions to approve their own reimbursement requests' },
];
const merchantTypes = ['Airlines', 'Car rentals', 'Gambling', 'Hotels and lodging', 'Restaurants', 'Software', 'Travel'];
const policyCurrencies = [
  { value: 'EUR', label: 'Euro', currency: 'EUR' },
  { value: 'GBP', label: 'British pound', currency: 'GBP' },
  { value: 'USD', label: 'US dollar', currency: 'USD' },
] as const;

function initialSettings(): Record<RuleId, Setting> {
  const ids: RuleId[] = ['receipt', 'notes', 'category', 'controls', 'locking', 'timeframe', 'approval'];
  return Object.fromEntries(ids.map((id): [RuleId, Setting] => [
    id, {
      enabled: id === 'receipt',
      amount: id === 'receipt' ? '75' : id === 'locking' || id === 'timeframe' ? '30' : '',
      currency: id === 'receipt' ? 'USD' : 'EUR',
      merchants: '',
      merchantTypes: [],
      restriction: 'block',
      consequence: 'block',
      userGroups: null,
    },
  ])) as Record<RuleId, Setting>;
}

function sameSelection(current: string[] | null, saved: string[] | null) {
  return current === saved || (
    current !== null && saved !== null &&
    current.length === saved.length && current.every(item => saved.includes(item))
  );
}

function PolicyCurrencyValue({ code, label }: { code: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="relative shrink-0 overflow-hidden rounded-full">
        {code === 'EUR' ? (
          <>
            <Image src="/assets/192cd.svg" alt="" width={24} height={24} loading="eager" className="policy-editor__euro-flag" />
            <Image src="/assets/be919.svg" alt="" width={24} height={24} loading="eager" className="absolute inset-0" />
          </>
        ) : (
          <Image src={code === 'GBP' ? '/assets/policy-gbp.svg' : '/assets/policy-usd.svg'} alt="" width={24} height={24} loading="eager" />
        )}
      </span>
      <span>{label}</span>
    </span>
  );
}

function DisableDialog({ title, onClose, onConfirm }: { title: string; onClose: () => void; onConfirm: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} className="policy-dialog" onCancel={onClose} aria-labelledby="policy-dialog-title">
      <h2 id="policy-dialog-title">Disable {title.toLowerCase()}?</h2>
      <p>This rule will no longer apply to your team. You can enable it again at any time.</p>
      <div className="policies-page__actions">
        <Button v2 size="sm" priority="secondary-neutral" onClick={onClose}>Cancel</Button>
        <Button v2 size="sm" priority="primary" onClick={onConfirm}>Disable rule</Button>
      </div>
    </dialog>
  );
}

function PolicyRule({ rule, value, onChange, onEdit, reimbursements }: {
  rule: Rule;
  value: Setting;
  onChange: (value: Setting) => void;
  onEdit: (enable: boolean) => void;
  reimbursements: boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  const days = rule.id === 'locking' || rule.id === 'timeframe';
  const titleId = `rule-${rule.id}`;
  const toggle = () => {
    if (value.enabled) {
      setConfirming(true);
    } else if (rule.id === 'approval') {
      onChange({ ...value, enabled: true });
    } else {
      onEdit(true);
    }
  };
  const showSummary = value.enabled && rule.id !== 'approval';
  const description = rule.id === 'approval' ? rule.copy : rule.description;

  return (
    <>
      <ListItem
        as="div"
        className="policy-rule-row"
        title={<span id={titleId}>{rule.title}</span>}
        media={<ListItem.AvatarView size={40} aria-hidden="true">{rule.icon}</ListItem.AvatarView>}
        valueTitle={
          <span className="flex shrink-0 items-center gap-1 sm:gap-2">
            <Switch id={`${titleId}-switch`} checked={value.enabled} aria-labelledby={titleId} onClick={toggle} />
            <IconButton id={`${titleId}-edit`} size={40} priority="minimal" aria-label={`Edit ${rule.title}`} onClick={() => onEdit(false)}>
              <ChevronRight size={24} />
            </IconButton>
          </span>
        }
        subtitle={description || showSummary ? (
          <span className="flex flex-col gap-1">
            {description && <span>{description}</span>}
            {showSummary && (
              rule.id === 'controls' ? <span className="policy-rule__summary">
                <span>{value.restriction === 'block' ? 'Blocked' : 'Allowed'} merchants and merchant types:</span>
                {value.merchants && <span className="policy-rule__badge">{value.merchants}</span>}
                {value.merchantTypes.map(type => <span className="policy-rule__badge" key={type}>{type}</span>)}
              </span> : <span className="policy-rule__summary">{rule.copy} <span className="policy-rule__badge">{days ? `${value.amount} day(s)` : new Intl.NumberFormat('en-US', { style: 'currency', currency: value.currency, maximumFractionDigits: 2, minimumFractionDigits: 0 }).format(Number(value.amount))}</span>
                {rule.id === 'receipt' && <span className="policy-rule__hint" title="Receipts help document business purchases and keep your team’s spending compliant." aria-label="About receipt requirements">i</span>}
              </span>
            )}
            {value.enabled && rule.id === 'receipt' && value.merchants && <span>Excluded merchants: {value.merchants}</span>}
            {showSummary && reimbursements && <span>{value.consequence === 'block' ? 'Block submission' : 'Allow with a warning'} if this requirement is not met.</span>}
          </span>
        ) : undefined}
      />
      {confirming && <DisableDialog title={rule.title} onClose={() => setConfirming(false)} onConfirm={() => { onChange({ ...value, enabled: false }); setConfirming(false); }} />}
    </>
  );
}

function PolicyRuleEditor({ rule, value, enable, reimbursements, onSave }: {
  rule: Rule;
  value: Setting;
  enable: boolean;
  reimbursements: boolean;
  onSave: (value: Setting) => void;
}) {
  const { t } = useLanguage();
  const [draft, setDraft] = useState(value);
  const [submitted, setSubmitted] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const days = rule.id === 'locking' || rule.id === 'timeframe';
  const receipt = rule.id === 'receipt';
  const allTeam = draft.userGroups === null;
  const groups = allTeam ? [''] : draft.userGroups ?? [''];
  const amount = Number(draft.amount);
  const nextValue: Setting = { ...draft, enabled: enable || draft.enabled, userGroups: allTeam ? null : groups };
  const hasChanges =
    nextValue.enabled !== value.enabled ||
    nextValue.amount !== value.amount ||
    nextValue.currency !== value.currency ||
    nextValue.merchants !== value.merchants ||
    nextValue.restriction !== value.restriction ||
    nextValue.consequence !== value.consequence ||
    !sameSelection(nextValue.merchantTypes, value.merchantTypes) ||
    !sameSelection(nextValue.userGroups, value.userGroups);
  const validRule = (
    rule.id === 'approval' ||
    (rule.id === 'controls'
      ? Boolean(draft.merchants.trim() || draft.merchantTypes.length)
      : draft.amount !== '' && Number.isFinite(amount) && amount >= (days ? 1 : 0) &&
        (!days || Number.isInteger(amount)))
  );
  const saveDisabled = !hasChanges || (rule.id === 'controls' && !validRule);
  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, []);
  const save = (event: FormEvent) => {
    event.preventDefault();
    if (saveDisabled) return;
    setSubmitted(true);
    if (!validRule || (!allTeam && !groups.every(Boolean))) return;
    onSave(nextValue);
  };
  return (
    <Container as="form" size="compact" className="policy-rule__editor flex w-full flex-col gap-8" onSubmit={save}>
      <Title as="h1" type="title-screen" ref={heading} tabIndex={-1} className="policy-editor__title m-0!">
        {enable ? 'Enable' : 'Edit'} {rule.title.toLowerCase()}
      </Title>
      <CardContainer className="policy-editor__card">
        <div className="flex flex-col gap-2">
          {rule.id === 'approval' ? (
            <ListItem
              as="div"
              title={rule.title}
              subtitle={rule.copy}
              control={<ListItem.Switch checked={draft.enabled} onClick={() => setDraft({ ...draft, enabled: !draft.enabled })} />}
            />
          ) : rule.id === 'controls' ? (
            <>
              <fieldset className="policy-editor__choices">
                <legend className="policy-editor__caption">Restriction type</legend>
                <RadioGroup
                  name="policy-restriction"
                  radios={[{ value: 'block', label: 'Block' }, { value: 'allow', label: 'Allow only' }]}
                  selectedValue={draft.restriction}
                  onChange={restriction => setDraft(current => ({ ...current, restriction }))}
                />
              </fieldset>
              <Field label={`Merchants to ${draft.restriction}`} required={false} className="policy-editor__field m-0!">
                <Input size="md" value={draft.merchants} onChange={event => setDraft({ ...draft, merchants: event.target.value })} placeholder="Enter merchant names, separated by commas" />
              </Field>
              <fieldset className="policy-editor__choices">
                <legend className="policy-editor__caption">Merchant types to {draft.restriction}</legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {merchantTypes.map(type => (
                    <Checkbox key={type} label={type} checked={draft.merchantTypes.includes(type)} onChange={checked => setDraft(current => ({
                      ...current,
                      merchantTypes: checked ? [...current.merchantTypes, type] : current.merchantTypes.filter(item => item !== type),
                    }))} />
                  ))}
                </div>
              </fieldset>
              {!draft.merchants.trim() && draft.merchantTypes.length === 0 && <p className="policy-editor__caption m-0!">Select at least one merchant or merchant type.</p>}
            </>
          ) : (
            <>
              <p className="policy-editor__caption policy-editor__card-heading m-0!">{rule.copy}</p>
              <Field
                label={days ? 'Number of days' : 'Amount'}
                className="policy-editor__field m-0!"
                sentiment={submitted && !validRule ? 'negative' : undefined}
                message={submitted && !validRule ? (days ? 'Enter a whole number of days.' : 'Enter an amount of zero or more.') : undefined}
              >
                {days ? (
                  <Input size="md" type="number" min={1} step={1} value={draft.amount} onChange={event => setDraft({ ...draft, amount: event.target.value })} />
                ) : (
                  <MoneyInput
                    size="md"
                    amount={draft.amount === '' ? null : amount}
                    currencies={policyCurrencies}
                    selectedCurrency={policyCurrencies.find(item => item.value === draft.currency)!}
                    onAmountChange={amount => setDraft(current => ({ ...current, amount: amount === null ? '' : String(amount) }))}
                    onCurrencyChange={({ currency }) => {
                      const option = policyCurrencies.find(item => item.currency === currency);
                      if (option) setDraft(current => ({ ...current, currency: option.currency }));
                    }}
                    selectProps={{
                      renderValue: (item, withinTrigger) => (
                        <PolicyCurrencyValue code={item.currency} label={withinTrigger ? item.currency : item.label} />
                      ),
                    }}
                  />
                )}
              </Field>
              {receipt && (
                <Field label="Merchants to exclude (optional)" required={false} className="policy-editor__field mt-4! mb-0!">
                  <Input size="md" value={draft.merchants} onChange={event => setDraft({ ...draft, merchants: event.target.value })} placeholder="Enter merchant names, separated by commas" />
                </Field>
              )}
              {reimbursements && (
                <fieldset className="policy-editor__choices">
                  <legend className="policy-editor__caption">If this requirement is not met…</legend>
                  <RadioGroup
                    name="policy-consequence"
                    radios={[{ value: 'block', label: 'Block submission' }, { value: 'warn', label: 'Allow with a warning' }]}
                    selectedValue={draft.consequence}
                    onChange={consequence => setDraft(current => ({ ...current, consequence }))}
                  />
                </fieldset>
              )}
            </>
          )}
        </div>
      </CardContainer>
      <CardContainer className="policy-editor__card">
        <div className="flex flex-col items-start gap-2">
          <p className="policy-editor__caption policy-editor__card-heading m-0!">Applies to</p>
          <ListItem
            as="div"
            className="policy-editor__team-row w-full"
            title={<span className="policy-editor__team-title">All team members</span>}
            media={<ListItem.AvatarView size={48} aria-hidden="true"><Freeze size={24} /></ListItem.AvatarView>}
            control={<ListItem.Switch checked={allTeam} onClick={() => setDraft(current => ({ ...current, userGroups: current.userGroups === null ? [''] : null }))} />}
          />
          {groups.map((group, index) => (
            <Field
              key={index}
              label="User group"
              className={`policy-editor__field m-0! w-full${allTeam ? ' policy-editor__field--disabled' : ''}`}
              sentiment={submitted && !allTeam && !group ? 'negative' : undefined}
              message={submitted && !allTeam && !group ? 'Select a user group.' : undefined}
            >
              <SelectInput
                size="md"
                placeholder="Text value"
                filterable
                disabled={allTeam}
                value={group || undefined}
                items={departmentJars
                  .filter(item => item.id === group || !groups.includes(item.id))
                  .map(item => ({ type: 'option', value: item.id, filterMatchers: [t(item.nameKey as TranslationKey)] }))}
                renderValue={id => {
                  const item = departmentJars.find(item => item.id === id);
                  return item ? t(item.nameKey as TranslationKey) : id;
                }}
                onChange={id => setDraft(current => ({
                  ...current,
                  userGroups: groups.map((group, groupIndex) => groupIndex === index ? id : group),
                }))}
              />
            </Field>
          ))}
          <Button
            v2
            size="sm"
            priority="tertiary"
            className="policy-editor__add"
            disabled={allTeam || groups.includes('') || groups.length >= departmentJars.length}
            addonEnd={{ type: 'icon', value: <Plus size={16} /> }}
            onClick={() => setDraft(current => ({ ...current, userGroups: [...groups, ''] }))}
          >
            Add user group
          </Button>
        </div>
      </CardContainer>
      <Button v2 size="md" priority="primary" className="policy-editor__save self-end" type="submit" disabled={saveDisabled}>
        Save changes
      </Button>
    </Container>
  );
}

export function Policies({ cardOnly = false, onEditorBackChange }: {
  cardOnly?: boolean;
  onEditorBackChange: (onBack: (() => void) | null) => void;
}) {
  const { t } = useLanguage();
  const [tab, setTab] = useState<Tab>('card-spend');
  const [settings, setSettings] = useState<Record<Tab, Record<RuleId, Setting>>>(() => ({ 'card-spend': initialSettings(), reimbursements: initialSettings() }));
  const [notice, setNotice] = useState('');
  const [editor, setEditor] = useState<{ rule: Rule; enable: boolean } | null>(null);
  const closeEditor = useCallback(() => setEditor(null), []);
  const returnFocus = useRef<string | null>(null);
  const pageClass = cardOnly ? 'min-w-0' : 'policies-page';
  const tabs: { id: Tab; label: string }[] = [{ id: 'card-spend', label: 'Card spend' }, { id: 'reimbursements', label: 'Reimbursements' }];
  const updateSetting = (rule: Rule, value: Setting) => {
    const disabled = settings[tab][rule.id].enabled && !value.enabled;
    setSettings(previous => ({ ...previous, [tab]: { ...previous[tab], [rule.id]: value } }));
    setNotice(`${rule.title} ${disabled ? 'disabled' : 'saved'}.`);
  };
  useEffect(() => {
    if (!editor) return;
    onEditorBackChange(closeEditor);
    return () => onEditorBackChange(null);
  }, [editor, onEditorBackChange, closeEditor]);
  useEffect(() => {
    if (!editor && returnFocus.current) {
      document.getElementById(returnFocus.current)?.focus();
      returnFocus.current = null;
    }
  }, [editor]);

  if (editor) {
    return (
      <div className={pageClass}>
        <PolicyRuleEditor
          rule={editor.rule}
          value={settings[tab][editor.rule.id]}
          enable={editor.enable}
          reimbursements={tab === 'reimbursements'}
          onSave={value => { updateSetting(editor.rule, value); closeEditor(); }}
        />
      </div>
    );
  }

  return (
    <div className={pageClass}>
      {!cardOnly && <header className="policies-page__header">
        <h1 className="np-text-title-screen">{t('nav.policies')}</h1>
      </header>}
      {!cardOnly && <div className="policies-page__tabs" role="tablist" aria-label="Policy type">
        {tabs.map((item, index) => <button key={item.id} id={`policy-tab-${item.id}`} role="tab" aria-selected={tab === item.id} aria-controls="policy-panel" tabIndex={tab === item.id ? 0 : -1} onClick={() => { setTab(item.id); setNotice(''); }} onKeyDown={event => {
          const next = event.key === 'Home' ? 0 : event.key === 'End' ? 1 : event.key === 'ArrowRight' || event.key === 'ArrowLeft' ? 1 - index : -1;
          if (next >= 0) { event.preventDefault(); setTab(tabs[next].id); setNotice(''); document.getElementById(`policy-tab-${tabs[next].id}`)?.focus(); }
        }}>{item.label}</button>)}
      </div>}
      <CardContainer padding="md" role={cardOnly ? undefined : 'tabpanel'} id="policy-panel" aria-labelledby={cardOnly ? undefined : `policy-tab-${tab}`} className="mt-4">
        {(tab === 'card-spend' ? cardRules : reimbursementRules).map(rule => (
          <PolicyRule
            key={`${tab}-${rule.id}`}
            rule={rule}
            value={settings[tab][rule.id]}
            reimbursements={tab === 'reimbursements'}
            onChange={value => updateSetting(rule, value)}
            onEdit={enable => {
              returnFocus.current = `rule-${rule.id}-${enable ? 'switch' : 'edit'}`;
              setNotice('');
              setEditor({ rule, enable });
            }}
          />
        ))}
      </CardContainer>
      <p className="policies-page__notice" role="status">{notice}</p>
    </div>
  );
}
