import Image from '@/components/PrototypeImage'

export type DigitalCardColor = 'orange' | 'aqua' | 'dark-green'
export type BusinessCardVariant = 'business' | 'us-business'

const assetPath = '/assets/subscription-card-variants'
const mediumStyles = {
  orange: {
    base: 'bg-[#d95a4e]',
    first: 'inset-[-108.16%_-31.65%_-6.23%_-15%]',
    shade: 'orange',
  },
  aqua: {
    base: 'bg-[#54e1ef]',
    first: 'inset-[-26.19%_-9.15%_-88.21%_-37.5%]',
    shade: 'aqua',
  },
  'dark-green': {
    base: 'bg-[#5aaf3a]',
    first: 'inset-[-108.16%_-31.65%_-6.23%_-15%]',
    shade: 'green',
  },
}
const largeTextureClasses = {
  orange: 'top-[-10.74%] left-[-74.97%] h-[233.95%]! w-[354.36%]!',
  aqua: 'top-[-129.1%] left-[-125.68%] h-[271.24%]! w-[410.85%]!',
  'dark-green': 'top-[-13.54%] left-[-27.87%] h-[148.56%]! w-[225.02%]!',
}

function MediumShade({
  src,
  second = false,
  aqua = false,
}: {
  src: string
  second?: boolean
  aqua?: boolean
}) {
  return (
    <div
      className={`absolute flex items-center justify-center [container-type:size] ${
        second
          ? 'inset-[-54.83%_-81.65%_-59.57%_35%]'
          : aqua
            ? mediumStyles.aqua.first
            : mediumStyles.orange.first
      }`}
    >
      <div className="h-[hypot(35.6619cqw,47.3015cqh)] w-[hypot(64.3381cqw,-52.6985cqh)] flex-none rotate-[-38.16deg]">
        <div className="relative size-full">
          <div
            className={`absolute ${second ? 'inset-[-53.16%_-37.5%]' : 'inset-[-41.35%_-29.17%]'}`}
          >
            <Image

              loading="eager"
              src={src}
              width={160}
              height={160}
              alt=""
              className="block size-full! max-w-none!"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

/** Wise Card M: use the medium variant's own shading, not a scaled Card L. */
export function CardM({ color }: { color: DigitalCardColor }) {
  const style = mediumStyles[color]
  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden rounded-[5px] ${style.base}`}
      aria-hidden="true"
    >
      <MediumShade src={`${assetPath}/${style.shade}-shade-1.svg`} aqua={color === 'aqua'} />
      {color === 'orange' && (
        <div className="absolute top-[-7px] left-[-30px] flex h-[58.648px] w-[42.743px] items-center justify-center">
          <div className="h-[40.052px] w-[56.783px] flex-none rotate-[-87.24deg]">
            <div className="relative size-full">
              <div className="absolute inset-[-49.93%_-35.22%]">
                <Image

                  loading="eager"
                  src={`${assetPath}/orange-shade-3.svg`}
                  width={100}
                  height={80}
                  alt=""
                  className="size-full! max-w-none!"
                />
              </div>
            </div>
          </div>
        </div>
      )}
      {color === 'aqua' && (
        <div className="absolute top-[-19.68px] left-[-20.69px] flex h-[43.409px] w-[45.246px] items-center justify-center">
          <div className="h-[26.115px] w-[37.023px] flex-none rotate-[-38.16deg]">
            <div className="relative size-full">
              <div className="absolute inset-[-85.78%_-60.5%]">
                <Image

                  loading="eager"
                  src={`${assetPath}/aqua-shade-3.svg`}
                  width={100}
                  height={80}
                  alt=""
                  className="size-full! max-w-none!"
                />
              </div>
            </div>
          </div>
        </div>
      )}
      <MediumShade src={`${assetPath}/${style.shade}-shade-2.svg`} second />
      <Image

        loading="eager"
        src={`${assetPath}/flag-medium.svg`}
        width={16}
        height={16}
        alt=""
        className="absolute top-[12.7%] right-[8.33%] size-4"
      />
      <div className="absolute inset-[-13.44%_-13.2%_-11.85%_55.55%] -rotate-1 bg-white opacity-20 mix-blend-overlay blur-[5.5px]" />
      <div className="absolute inset-[-13.44%_70.77%_-11.85%_-28.43%] -rotate-1 bg-black opacity-14 mix-blend-overlay blur-[9px]" />
      <div className="absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0.4px_0_rgba(255,255,255,0.4),inset_0_-0.6px_0.6px_0_rgba(255,255,255,0.3),inset_0_0_0.4px_0_rgba(255,255,255,0.4),inset_0_-0.6px_0.6px_0_rgba(255,255,255,0.3)]" />
    </div>
  )
}

export type CardLArtwork = {
  format: 'digital' | 'physical'
  src: string
  width: number
  height: number
  tone?: string
}

/** Wise Card L accepts a complete card face or layers the subscription-card artwork. */
export function CardL(
  props: { artwork: CardLArtwork } | { color: DigitalCardColor; variant?: BusinessCardVariant },
) {
  if ('artwork' in props) {
    const { format, src, width, height, tone } = props.artwork
    const physical = format === 'physical'

    return (
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {physical && (
          <Image

            loading="eager"
            src="/assets/business-card-large/6213e.svg"
            width={368}
            height={318}
            alt=""
            className="absolute -inset-x-[11.74%] -top-[3.72%] h-auto w-[123.49%] max-w-none!"
          />
        )}
        <div
          className={`absolute inset-0 overflow-hidden rounded-[11px] ${
            physical
              ? "[mask-image:url('/assets/card-details/6bc97.svg'),url('/assets/business-card-large/007e5.svg')] mask-intersect mask-size-[100%_100%] mask-center mask-no-repeat"
              : 'shadow-[0_2px_8px_rgb(14_15_12/12%)]'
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
        </div>
      </div>
    )
  }

  const { color, variant = 'business' } = props
  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden rounded-[12px] ${mediumStyles[color].base}`}
      aria-hidden="true"
    >
      <div className="absolute -inset-px overflow-hidden">
        <Image

          loading="eager"
          src={`${assetPath}/${color}-texture.webp`}
          width={2048}
          height={853}
          alt=""
          className={`absolute max-w-none! ${largeTextureClasses[color]}`}
        />
        {color === 'aqua' && (
          <div className="absolute inset-[-20.21%_-26.17%_-10.3%_37.58%] rotate-[-2.06deg] -skew-x-[0.02deg] bg-black opacity-15 blur-[144.322px]" />
        )}
        {variant === 'us-business' ? (
          <Image

            loading="eager"
            src={`${assetPath}/flag-large.svg`}
            width={38}
            height={38}
            alt=""
            className="absolute top-[9.63%] right-[6.91%] h-[20.15%]! w-[12.76%]!"
          />
        ) : (
          <Image

            loading="eager"
            src={`${assetPath}/logo-business.svg`}
            width={119}
            height={28}
            alt=""
            className="absolute top-[9.63%] right-[7.03%] h-[14.51%]! w-[39.57%]!"
          />
        )}
      </div>
    </div>
  )
}
