import { companyStaff } from '@shared/data/company-staff';

export const cardholders = companyStaff.map((member) => ({
  id: member.email,
  email: member.email,
  name: member.name,
  avatarUrl: member.imgSrc || null,
  cardLastFour: member.card.lastFour,
}));
