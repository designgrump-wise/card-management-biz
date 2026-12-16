export const merchantAvatars = {
  '1password': '/assets/merchants/1password.webp',
  adobe: '/assets/merchants/adobe.webp',
  airbnb: '/assets/merchants/airbnb.webp',
  amazon: '/assets/merchants/amazon.webp',
  'amazon-prime': '/assets/merchants/amazon-prime.webp',
  asda: '/assets/merchants/asda.webp',
  atlassian: '/assets/merchants/atlassian.webp',
  'british-airways': '/assets/merchants/british-airways.webp',
  claude: '/assets/merchants/claude.webp',
  'disney-plus': '/assets/merchants/disney-plus.webp',
} as const;

const aliases = new Map<string, keyof typeof merchantAvatars>([
  ['1password', '1password'],
  ['adobe', 'adobe'],
  ['adobecreativecloud', 'adobe'],
  ['airbnb', 'airbnb'],
  ['amazon', 'amazon'],
  ['amazonprime', 'amazon-prime'],
  ['asda', 'asda'],
  ['atlassian', 'atlassian'],
  ['britishairways', 'british-airways'],
  ['ba', 'british-airways'],
  ['claude', 'claude'],
  ['anthropic', 'claude'],
  ['disney', 'disney-plus'],
  ['disneyplus', 'disney-plus'],
]);

export function getMerchantAvatar(merchant?: string | null): string | undefined {
  const name = merchant?.toLowerCase().replace(/[^a-z0-9]/g, '');
  const key = name ? aliases.get(name) : undefined;
  return key ? merchantAvatars[key] : undefined;
}
