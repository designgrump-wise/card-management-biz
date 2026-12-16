import { cardholders } from '../data/cardholders';

export function useCardholders(enabled: boolean) {
  return {
    cardholders: enabled ? cardholders : [],
    loading: false,
    error: false,
    retry: () => {},
  };
}
