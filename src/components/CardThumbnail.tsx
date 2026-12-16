import { businessDigitalCardStyles } from '@shared/data/business-card-styles';

const mediumCardMap: Record<string, string> = {
  ...Object.fromEntries(Object.values(businessDigitalCardStyles).map((style) => [style.image, style.thumbnail])),
  '/assets/embedded/a28a3e0c946e4d05.webp': '/assets/embedded/324fc264a931e3eb.png',
  '/assets/embedded/1bf96e6cf8093f06.webp': '/assets/embedded/f07d05b9ffd63a1a.png',
  '/assets/embedded/4217195cf8f77669.webp': '/assets/embedded/31f6a8baf66b7e90.png',
  '/assets/embedded/ec8d688401d63923.webp': '/assets/embedded/fd20d5dc36441e0a.png',
  '/assets/embedded/9ea94bb9766b2b25.webp': '/assets/embedded/1d85297d143cdaa5.png',
  '/assets/embedded/2d0ea2ff108c56e6.webp': '/assets/embedded/d7c0a2e86a41b92a.png',
  '/assets/embedded/ecf0bae6de2346a5.webp': '/assets/embedded/13c6984d6e9d86c5.png',
  '/assets/embedded/5fecaeea3a05cda9.webp': '/assets/embedded/06c577a67f69f91c.png',
  '/assets/embedded/e5d7ae0abc0cde4c.webp': '/assets/embedded/eb1fb51990c00ffb.png',
  '/assets/embedded/dd57eaa40fc81983.webp': '/assets/embedded/13c6984d6e9d86c5.png',
  '/assets/embedded/3a2c3f0dca2d48ae.webp': '/assets/embedded/91ee92e41ea02079.png',
};

// Card S uses a separate face without the medium card's flag or chip.
const smallCardMap: Record<string, string> = {
  ...Object.fromEntries(Object.entries(businessDigitalCardStyles).map(([style, card]) => [
    card.image, `/assets/business-card-styles/${style}-small.png`,
  ])),
  '/assets/embedded/ecf0bae6de2346a5.webp': '/assets/business-card-styles/physical-small.png',
  '/assets/embedded/5fecaeea3a05cda9.webp': '/assets/business-card-styles/aqua-small.png',
  '/assets/embedded/e5d7ae0abc0cde4c.webp': '/assets/business-card-styles/yellow-small.png',
};

export function CardThumbnail({ image, size = 'medium' }: { image: string; size?: 'small' | 'medium' }) {
  const medium = mediumCardMap[image] ?? image;
  const src = size === 'small' ? smallCardMap[image] ?? medium : medium;
  return (
    <div className={`card-thumbnail card-thumbnail--${size}`}>
      <img src={src} alt="" className="card-thumbnail__img" />
    </div>
  );
}
