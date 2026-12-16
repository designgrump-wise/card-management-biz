import { useMemo } from 'react';
import { useDataset, type DatasetType } from '../context/Dataset';
import { currencies } from '@shared/data/currencies';
import { businessCurrencies } from '@shared/data/business-currencies';
import { commonCurrencies, commonBusinessCurrencies } from '@shared/data/common-currencies';
import { buildTransactions, type Transaction, type TxTranslator } from '@shared/data/transactions';
import { buildBusinessTransactions } from '@shared/data/business-transactions';
import { buildCommonTransactions, buildCommonBusinessTransactions } from '@shared/data/common-transactions';
import { savingsJar, suppliesJar, departmentJars, type JarDefinition } from '@shared/data/jar-data';
import type { CurrencyData } from '@shared/data/currencies';
import { getAccountById, type AccountType } from '@shared/data/account-registry';

export function useActiveCurrencies(accountType: AccountType): CurrencyData[] {
  const { dataset } = useDataset();
  if (dataset === 'common') {
    return accountType === 'business' ? commonBusinessCurrencies : commonCurrencies;
  }
  return accountType === 'business' ? businessCurrencies : currencies;
}

export function useActiveTransactions(
  accountType: AccountType,
  consumerName: string,
  businessName: string,
  txLabels: TxTranslator,
): Transaction[] {
  const { dataset } = useDataset();
  return useMemo(() => {
    if (dataset === 'common') {
      return accountType === 'business'
        ? buildCommonBusinessTransactions(consumerName, txLabels)
        : buildCommonTransactions(consumerName, businessName, txLabels);
    }
    if (accountType === 'business') return buildBusinessTransactions(consumerName, txLabels);
    return buildTransactions(consumerName, businessName, txLabels);
  }, [accountType, dataset, consumerName, businessName, txLabels]);
}

export function useActiveJars(accountType: AccountType): JarDefinition[] {
  const { dataset } = useDataset();
  if (dataset === 'common') return [];
  const jars = accountType === 'business' ? [suppliesJar, ...departmentJars] : [savingsJar];
  return jars.filter((jar) => !getAccountById(jar.id)?.features.hasCards);
}

export type { DatasetType };
