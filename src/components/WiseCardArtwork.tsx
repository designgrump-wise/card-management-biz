import Image from '@/components/PrototypeImage'
import { SubscriptionCardArtwork } from './SubscriptionCardArtwork'

export type CardLArtwork = {
  format: 'digital' | 'physical'
  src: string
  width: number
  height: number
  tone?: string
}

export type OrderCardArtwork = CardLArtwork | { format: 'subscription' }

export function CardL({
  artwork,
  withShadow = true,
}: {
  artwork: OrderCardArtwork
  withShadow?: boolean
}) {
  if (artwork.format === 'subscription') return <SubscriptionCardArtwork />

  const { format, src, width, height, tone } = artwork
  const physical = format === 'physical'
  const digitalShadow = withShadow ? 'shadow-[0_2px_8px_rgb(14_15_12/12%)]' : ''

  return (
    <span className="pointer-events-none absolute inset-0" aria-hidden="true">
      {physical && withShadow && (
        <Image
          loading="eager"
          src="/assets/business-card-large/6213e.svg"
          width={368}
          height={318}
          alt=""
          className="absolute -inset-x-[11.74%] -top-[3.72%] h-auto w-[123.49%] max-w-none!"
        />
      )}
      <span
        className={`absolute inset-0 overflow-hidden rounded-[11px] ${
          physical
            ? "[mask-image:url('/assets/card-details/6bc97.svg'),url('/assets/business-card-large/007e5.svg')] mask-intersect mask-size-[100%_100%] mask-center mask-no-repeat"
            : digitalShadow
        }`}
      >
        <Image
          loading="eager"
          src={src}
          width={width}
          height={height}
          alt=""
          className={`size-full object-cover ${tone ?? ''}`}
        />
      </span>
    </span>
  )
}
