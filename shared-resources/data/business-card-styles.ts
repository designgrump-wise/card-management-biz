export type BusinessDigitalCardStyle = 'aqua' | 'yellow' | 'green';

/** Full card artwork, small-card artwork and wallet backgrounds have separate slots. */
export const businessDigitalCardStyles: Record<BusinessDigitalCardStyle, {
  image: string;
  thumbnail: string;
  walletBackground: string;
}> = {
  aqua: {
    image: '/assets/business-card-styles/aqua.webp',
    thumbnail: '/assets/business-card-styles/aqua-thumbnail.png',
    walletBackground: '/assets/business-card-styles/aqua-wallet.jpg',
  },
  yellow: {
    image: '/assets/business-card-styles/yellow.webp',
    thumbnail: '/assets/business-card-styles/yellow-thumbnail.png',
    walletBackground: '/assets/business-card-styles/yellow-wallet.jpg',
  },
  green: {
    image: '/assets/business-card-styles/green.webp',
    thumbnail: '/assets/business-card-styles/green-thumbnail.png',
    walletBackground: '/assets/business-card-styles/green-wallet.jpg',
  },
};
