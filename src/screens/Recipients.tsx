import { useState, useMemo, useRef } from 'react';
import { Chips, ListItem, Button, InputGroup, Input, Size } from '@transferwise/components';
import { Search, CrossCircleFill, Plus, ScanSparkle } from '@transferwise/icons';
import type { AccountType } from '@shared/data/account-registry';
import { RecipientSearchEmpty } from '../components/RecipientSearchEmpty';
import { usePrototypeNames } from '../context/PrototypeNames';
import { useLanguage } from '../context/Language';
import { recipients, businessRecipients, recentContacts, businessRecentContacts, getAvatarSrc, getBadge, type Recipient } from '@shared/data/recipients';
import { davidListerAvatar } from '@shared/data/user-avatars';
import './Recipients.css';


export function Recipients({ accountType = 'personal', personalAvatarUrl, businessAvatarUrl, onSelectRecipient }: { accountType?: AccountType; personalAvatarUrl?: string; businessAvatarUrl?: string; onSelectRecipient?: (r: Recipient) => void } = {}) {
  const PROFILE_AVATAR = personalAvatarUrl || davidListerAvatar;
  const { consumerName } = usePrototypeNames();
  const { t } = useLanguage();

  const filterChips = useMemo(() => [
    { value: 'all', label: t('recipients.filterAll') },
    { value: 'my-accounts', label: t('recipients.filterMyAccounts') },
  ], [t]);

  const dynamicBusinessRecipients = useMemo(() =>
    businessRecipients.map((r) => r.id === 104 ? { ...r, name: consumerName } : r),
    [consumerName],
  );
  const dynamicBusinessRecentContacts = useMemo(() =>
    businessRecentContacts.map((c) => c.name === 'David Lister' ? { ...c, name: consumerName } : c),
    [consumerName],
  );

  const activeRecipients = accountType === 'business' ? dynamicBusinessRecipients : recipients;
  const activeRecentContacts = accountType === 'business' ? dynamicBusinessRecentContacts : recentContacts;
  const profileAvatar = accountType === 'business' ? businessAvatarUrl : PROFILE_AVATAR;
  const [searchQuery, setSearchQuery] = useState('');
  const [searchActive, setSearchActive] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const searchRef = useRef<HTMLInputElement>(null);

  const filteredRecipients = useMemo(() => {
    let filtered = activeRecipients;

    if (selectedFilter === 'my-accounts') {
      filtered = filtered.filter((r) => r.isMyAccount);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (r) => r.name.toLowerCase().includes(q) || r.subtitle.toLowerCase().includes(q)
      );
    }

    return filtered;
  }, [searchQuery, selectedFilter, activeRecipients]);

  /* Recents resolve to the same recipient records as the list below — matched on
     name plus the start of the account line, since a recent's subtitle drops the
     account number. That way a row looks identical in both places and tapping it
     opens the right recipient. */
  const recentRecipients = useMemo(() =>
    activeRecentContacts
      .map((c) => activeRecipients.find((r) => r.name === c.name && r.subtitle.startsWith(c.subtitle)))
      .filter((r): r is Recipient => r !== undefined)
      .slice(0, 6),
    [activeRecentContacts, activeRecipients],
  );

  /* My accounts is a plain list of your own accounts — no recents, no heading. */
  const isMyAccounts = selectedFilter === 'my-accounts';

  const handleClearSearch = () => {
    if (searchQuery) {
      setSearchQuery('');
      searchRef.current?.focus();
    } else {
      setSearchQuery('');
      setSearchActive(false);
    }
  };

  const isSearching = searchQuery.trim().length > 0;

  /* Recents and the full list are the same row, so one renderer covers both. */
  const renderRecipient = (r: Recipient) => {
    const badge = getBadge(r);

    let imgSrc: string | undefined;
    let avatarChildren: string | undefined;

    if (r.isMyAccount) {
      imgSrc = profileAvatar;
    } else if (r.avatarType === 'photo') {
      imgSrc = getAvatarSrc(r);
    } else {
      avatarChildren = r.initials;
    }

    const avatarMedia = avatarChildren !== undefined ? (
      <ListItem.AvatarView key={r.id} size={48} badge={badge} style={{ backgroundColor: 'var(--color-background-neutral)', border: 'none' }}>
        {avatarChildren}
      </ListItem.AvatarView>
    ) : (
      <ListItem.AvatarView key={r.id} size={48} imgSrc={imgSrc} profileName={r.name} badge={badge} />
    );

    return (
      <ListItem
        key={r.id}
        title={<span className="np-text-body-large" style={{ fontWeight: 600 }}>{r.name}</span>}
        subtitle={r.subtitle}
        media={avatarMedia}
        control={<ListItem.Navigation onClick={() => onSelectRecipient?.(r)} />}
      />
    );
  };

  return (
    <div className={`recipients-page${isSearching ? ' recipients-page--searching' : ''}${isMyAccounts ? ' recipients-page--my-accounts' : ''}`}>
      {/* Header */}
      <div className="recipients-page__header">
        <h1 className="np-text-title-screen" style={{ margin: 0 }}>{t('recipients.title')}</h1>
        <div style={{ display: 'flex', gap: 8 }}>
            <Button v2 size="md" priority="primary" addonStart={{ type: 'icon', value: <Plus size={16} /> }} onClick={() => {}}>{t('common.add')}</Button>
            <Button v2 size="md" priority="secondary" addonStart={{ type: 'icon', value: <ScanSparkle size={16} /> }} onClick={() => {}}>{t('recipients.upload')}</Button>
          </div>
      </div>

      {/* Search & Filter */}
      <div className="recipients-page__search">
        <InputGroup
          addonStart={{
            content: <Search size={24} />,
            initialContentWidth: 24,
          }}
          addonEnd={isSearching ? {
            content: (
              <button
                type="button"
                className="recipients-page__search-clear"
                onClick={handleClearSearch}
                aria-label="Clear search"
              >
                <CrossCircleFill size={16} />
              </button>
            ),
            initialContentWidth: 16,
            interactive: true,
          } : undefined}
        >
          <Input
            ref={searchRef}
            role="searchbox"
            inputMode="search"
            shape="pill"
            size={Size.MEDIUM}
            placeholder={t('recipients.searchPlaceholder')}
            value={searchQuery}
            onFocus={() => setSearchActive(true)}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              setSearchQuery(e.target.value);
              if (e.target.value.trim().length > 0) setSearchActive(true);
            }}
          />
        </InputGroup>
        <div className="recipients-page__chips">
          <Chips
            chips={filterChips}
            selected={selectedFilter}
            onChange={({ selectedValue }: { isEnabled: boolean; selectedValue: string | number }) => setSelectedFilter(String(selectedValue))}
          />
        </div>
      </div>

      {/* Recents */}
      {!isMyAccounts && recentRecipients.length > 0 && (
        <div className="recipients-page__recent">
          <div className="recipients-page__recent-inner">
            <p className="recipients-page__section-title np-text-title-group">{t('recipients.recents')}</p>
            <ul className="recipients-page__list">
              {recentRecipients.map(renderRecipient)}
            </ul>
          </div>
        </div>
      )}

      {/* Recipient List */}
      {filteredRecipients.length > 0 ? (
        <>
          {!isMyAccounts && (
            <p className="recipients-page__section-title recipients-page__all-title np-text-title-group">
              {t('recipients.filterAll')}
            </p>
          )}
          <ul className="recipients-page__list">
            {filteredRecipients.map(renderRecipient)}
          </ul>
        </>
      ) : searchQuery.trim() ? (
        <RecipientSearchEmpty query={searchQuery.trim()} />
      ) : null}
    </div>
  );
}
