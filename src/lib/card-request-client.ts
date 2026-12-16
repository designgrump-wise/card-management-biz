import { cardholders } from '../data/cardholders';
import { requestFixtures } from '../data/card-requests';
import { getPrototypeRequestQueue, type RequestFilter, type RequestQueue } from './prototype-card-requests';

const documents = requestFixtures.map((request) => {
  const member = cardholders.find(({ email }) => email === request.applicantEmail);
  return {
    ...request,
    applicantName: member?.name ?? request.applicantName,
    applicantAvatarUrl: member?.avatarUrl ?? null,
  };
});

export async function loadCardRequestQueue({
  status = 'pending',
  search = '',
  page = 1,
  signal,
}: {
  status?: RequestFilter;
  search?: string;
  page?: number;
  signal: AbortSignal;
}): Promise<RequestQueue> {
  signal.throwIfAborted();
  return getPrototypeRequestQueue(documents, status, search, page);
}
