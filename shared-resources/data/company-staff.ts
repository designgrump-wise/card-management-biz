import { staffAvatars } from './user-avatars';

export type CompanyStaffMember = {
  name: string;
  email: string;
  initials: string;
  imgSrc: string;
  card: {
    name?: string;
    type: 'physical' | 'digital';
    lastFour: string;
    spent: number;
    limit: number;
  };
};

export const companyStaff: CompanyStaffMember[] = [
  { name: 'Donald Anderson', email: 'donald.anderson@shellcorp.com', initials: 'DA', imgSrc: staffAvatars['Donald Anderson'], card: { name: 'Spend socials', type: 'physical', lastFour: '5271', spent: 1425, limit: 1500 } },
  { name: 'Duane Dibbley', email: 'duane.dibbley@shellcorp.com', initials: 'DD', imgSrc: staffAvatars['Duane Dibbley'], card: { name: 'Online subscriptions', type: 'digital', lastFour: '9034', spent: 750, limit: 750 } },
  { name: 'Hal Emmerich', email: 'hal.emmerich@shellcorp.com', initials: 'HE', imgSrc: staffAvatars['Hal Emmerich'], card: { name: 'Design tools', type: 'digital', lastFour: '6841', spent: 850, limit: 1000 } },
  { name: 'Kristine Kochanski', email: 'kristine.kochanski@shellcorp.com', initials: 'KK', imgSrc: staffAvatars['Kristine Kochanski'], card: { type: 'digital', lastFour: '2907', spent: 640, limit: 1500 } },
  { name: 'Naomi Hunter', email: 'naomi.hunter@shellcorp.com', initials: 'NH', imgSrc: staffAvatars['Naomi Hunter'], card: { type: 'digital', lastFour: '4418', spent: 185, limit: 500 } },
  { name: 'Roy Campbell', email: 'roy.campbell@shellcorp.com', initials: 'RC', imgSrc: staffAvatars['Roy Campbell'], card: { name: 'Team travel', type: 'physical', lastFour: '7724', spent: 2150, limit: 4000 } },
  { name: 'Todd Hunter', email: 'todd.hunter@shellcorp.com', initials: 'TH', imgSrc: staffAvatars['Todd Hunter'], card: { type: 'digital', lastFour: '1186', spent: 120, limit: 500 } },
];
