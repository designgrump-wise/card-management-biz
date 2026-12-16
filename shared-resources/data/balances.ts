import type { CurrencyData } from './currencies';
import { currencies } from './currencies';
import { businessCurrencies } from './business-currencies';
import { commonCurrencies, commonBusinessCurrencies } from './common-currencies';
import { groupCurrencies } from './group-data';
import { savingsJar, suppliesJar } from './jar-data';
import { accountRegistry } from './account-registry';
import { convertToHomeCurrency, usdBaseRates } from './currency-rates';

type AccountType = 'personal' | 'business';
type DatasetType = 'power' | 'common';

export function computeTotalBalance(accountType: AccountType, homeCurrency: string, rates = usdBaseRates, dataset: DatasetType = 'power'): number {
  let activeCurrencies: CurrencyData[];
  let groupBalance = 0;
  let jarBalance = 0;

  if (dataset === 'common') {
    activeCurrencies = accountType === 'business' ? commonBusinessCurrencies : commonCurrencies;
  } else {
    activeCurrencies = accountType === 'business' ? businessCurrencies : currencies;
    groupBalance = accountType === 'business'
      ? groupCurrencies.reduce((sum, c) => sum + convertToHomeCurrency(c.balance, c.code, homeCurrency, rates), 0)
      : 0;
    const jar = accountType === 'business' ? suppliesJar : savingsJar;
    const registeredJar = accountRegistry.some((account) =>
      account.id === jar.id && account.visibleFor.includes(accountType)
    );
    jarBalance = registeredJar ? 0 : jar.currencies.reduce((sum, c) => sum + convertToHomeCurrency(c.balance, c.code, homeCurrency, rates), 0);
    // Sub-accounts from registry (excludes Current Account, Group, and Jars which are handled above)
    const subAccounts = accountRegistry.filter((a) =>
      a.visibleFor.includes(accountType) &&
      a.subPageType !== 'account' &&
      a.subPageType !== 'group-account'
    );
    for (const account of subAccounts) {
      jarBalance += account.getCurrencies().reduce((sum, c) => sum + convertToHomeCurrency(c.balance, c.code, homeCurrency, rates), 0);
    }
  }

  const currenciesBalance = activeCurrencies.reduce((sum, c) => sum + convertToHomeCurrency(c.balance, c.code, homeCurrency, rates), 0);
  return currenciesBalance + groupBalance + jarBalance;
}

/**
 * Format a currency balance for display.
 * 'symbol' → £948.70 (for card totals, balance rows)
 * 'code'   → 948.70 GBP (for available balance, currency page headers)
 */
export function formatBalance(currency: CurrencyData, style: 'symbol' | 'code' = 'code'): string {
  const formatted = currency.balance.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return style === 'symbol' ? `${currency.symbol}${formatted}` : `${formatted} ${currency.code}`;
}

/**
 * Mask a formatted amount for discreet mode. The digits go, and so does any
 * currency symbol attached to them — a lone '£' still gives the amount's scale
 * away. Signs and currency codes are separate from the number, so they stay.
 * '948.70 GBP' → '**** GBP'   '£29,107.45' → '****'   '+ 250.00 GBP' → '+ **** GBP'
 */
export function maskAmount(formatted: string): string {
  return formatted.replace(/([+\-−]?\s*)[^\s\d+\-−]*[\d][\d.,]*/g, '$1****');
}
