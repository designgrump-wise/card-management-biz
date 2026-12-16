import Image from '@/components/PrototypeImage'
import { getMerchantAvatar } from '../lib/merchant-avatars'
import { CardL, CardM, type BusinessCardVariant, type DigitalCardColor } from './WiseCardArtwork'

const colors: DigitalCardColor[] = ['orange', 'aqua', 'dark-green']

// Keep the same artwork in list/detail views, even after editing a merchant lock.
export function getSubscriptionCardColor(cardId: string): DigitalCardColor {
  const seed = Array.from(cardId).reduce((total, character) => total + character.charCodeAt(0), 0)
  return colors[seed % colors.length]
}

export function SubscriptionCardArtwork({
  merchant,
  color = 'orange',
  size = 'large',
  variant = 'business',
}: {
  merchant?: string
  color?: DigitalCardColor
  size?: 'medium' | 'large'
  variant?: BusinessCardVariant
}) {
  const avatar = getMerchantAvatar(merchant)
  const medium = size === 'medium'

  return (
    <div
      className={
        medium
          ? 'relative h-[42px] w-16 shrink-0 self-center'
          : 'relative aspect-[298/188] w-full max-w-[298px] [container-type:inline-size]'
      }
      role="img"
      aria-label={`Wise ${variant === 'us-business' ? 'US business ' : ''}${color.replace('-', ' ')} subscription card${merchant ? ` locked to ${merchant}` : ' with no merchant lock'}`}
      data-subscription-card-size={size}
      data-card-color={color}
      data-card-variant={variant}
    >
      <div
        className={
          medium
            ? 'absolute inset-0'
            : 'absolute top-0 left-0 h-[188px] w-[298px] origin-top-left [transform:scale(calc(100cqw/298px))]'
        }
      >
        {medium ? <CardM color={color} /> : <CardL color={color} variant={variant} />}
        {merchant && (
          <div
            className={
              medium
                ? 'absolute top-[5.33px] left-[5.33px] flex items-center'
                : 'absolute top-4 left-[14px] flex max-w-[132px] items-center gap-2'
            }
          >
            <span
              className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-(--color-background-neutral-solid) text-(--color-content-primary) ${medium ? 'size-4 text-[9px]' : 'size-6 text-xs'}`}
            >
              {avatar ? (
                <Image

                  loading="eager"
                  className="size-full! rounded-full object-contain"
                  src={avatar}
                  width={medium ? 16 : 24}
                  height={medium ? 16 : 24}
                  alt=""
                />
              ) : (
                <span className="font-['Inter:Semi_Bold'] leading-none font-semibold">
                  {merchant.trim().slice(0, 1).toUpperCase()}
                </span>
              )}
              <span className="absolute inset-0 rounded-full border border-[#0e0f0c]/12" />
            </span>
            {!medium && (
              <span className="truncate font-['Inter:Semi_Bold'] text-xs leading-[0.85] font-semibold tracking-[-0.12px] text-white text-shadow-[0_0_3px_rgba(0,0,0,0.3)]">
                {merchant}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
