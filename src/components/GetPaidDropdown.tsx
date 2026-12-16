import { useState, useRef, useEffect } from 'react';
import { Button } from '@transferwise/components';
import { ChevronDown, Document, Link, QrCode } from '@transferwise/icons';
import { useLanguage } from '../context/Language';
import './ActionButtonRow.css';

/**
 * Business-only "Get paid" button with its menu. Shared by the home action row
 * and the Payments header, which differ only in button size.
 *
 * Styling is the action row's — `.action-button-row__request` and friends —
 * so the two placements stay identical.
 */
export function GetPaidDropdown({ size, onPaymentLink }: { size: 'sm' | 'md'; onPaymentLink?: () => void }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  return (
    <div className="action-button-row__request" ref={dropdownRef}>
      <Button
        v2
        size={size}
        priority="secondary"
        addonEnd={{ type: 'icon', value: (
          <span className={`action-button-row__chevron${open ? ' action-button-row__chevron--open' : ''}`}>
            <ChevronDown size={16} />
          </span>
        )}}
        onClick={() => setOpen(!open)}
      >
        {t('common.getPaid')}
      </Button>
      {open && (
        <div className="action-button-row__panel">
          <div className="np-panel__content">
            <ul className="action-button-row__dropdown">
              <li>
                <a
                  className="action-button-row__dropdown-item"
                  href="#"
                  onClick={(e) => { e.preventDefault(); setOpen(false); onPaymentLink?.(); }}
                >
                  <Link size={16} />
                  {t('actions.sharePaymentLink')}
                </a>
              </li>
              <li>
                <a
                  className="action-button-row__dropdown-item"
                  href="#"
                  onClick={(e) => { e.preventDefault(); setOpen(false); }}
                >
                  <Document size={16} />
                  {t('actions.createInvoice')}
                </a>
              </li>
              <li>
                <a
                  className="action-button-row__dropdown-item"
                  href="#"
                  onClick={(e) => { e.preventDefault(); setOpen(false); }}
                >
                  <QrCode size={16} />
                  {t('actions.shareQrCode')}
                </a>
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
