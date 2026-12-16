import Image from '@/components/PrototypeImage'
import { IconButton, Tag } from '@transferwise/components'
import { ArrowLeft, ArrowRight } from '@transferwise/icons'
import { businessDigitalCardStyles } from '@shared/data/business-card-styles'
import type { CardLArtwork } from '../components/WiseCardArtwork'
import { useLanguage } from '../context/Language'
import type { CardDesign } from './OrderCardChoices'

export type CardFormat = CardLArtwork['format']

const colours = [
  { id: 'green', swatch: '25caa.png', base: 'green', tone: '' },
  { id: 'purple', swatch: '6ff26.png', base: 'aqua', tone: 'hue-rotate-[100deg]' },
  { id: 'yellow', swatch: '66185.png', base: 'yellow', tone: '' },
  { id: 'blue', swatch: '4c95f.png', base: 'aqua', tone: '' },
  { id: 'orange', swatch: '43d01.png', base: 'yellow', tone: 'hue-rotate-[-28deg]' },
] as const

export type SelfCardDesign = {
  physicalDesign: CardDesign
  digitalColour: (typeof colours)[number]['id']
}

export const DEFAULT_SELF_DESIGN: SelfCardDesign = {
  physicalDesign: 'standard',
  digitalColour: 'green',
}

export function selfCardArtwork(format: CardFormat, design: SelfCardDesign): CardLArtwork {
  if (format === 'digital') {
    const { base, tone } = colours.find(({ id }) => id === design.digitalColour) ?? colours[0]
    return { format, src: businessDigitalCardStyles[base].image, width: 800, height: 505, tone }
  }

  const signature = design.physicalDesign === 'signature'
  return {
    format,
    src: `/assets/business-card-large/${signature ? '7767a.webp' : '893c8.webp'}`,
    width: 1370,
    height: 864,
  }
}

export function OrderCardDesign({
  format,
  design,
  onChange,
}: {
  format: CardFormat
  design: SelfCardDesign
  onChange: (design: SelfCardDesign) => void
}) {
  const { t } = useLanguage()
  const isDigital = format === 'digital'
  const variant = isDigital ? 'signature' : design.physicalDesign
  const isStandard = variant === 'standard'
  const options: CardDesign[] = isDigital ? ['signature'] : ['standard', 'signature']
  const nextPhysical: CardDesign = isStandard ? 'signature' : 'standard'
  const swatchPath = '/assets/order-card-design'
  const title = t(`orderCard.design.${variant}`)
  const description = isDigital
    ? t('orderCard.design.signatureDescription')
    : t(
        isStandard
          ? 'orderCard.design.standardPickerDescription'
          : 'orderCard.design.signaturePickerDescription',
      )

  return (
    <div className="flex w-full flex-col items-center gap-4 py-5 sm:py-10">
      <div className="@container relative grid min-h-[180px] w-full grid-cols-1 place-items-center py-6 sm:min-h-64">
        {options.map((option) => {
          const artwork = selfCardArtwork(format, { ...design, physicalDesign: option })
          const selected = option === variant
          const side =
            option === 'standard'
              ? '-translate-x-[12%] sm:-translate-x-(--oc-card-offset) sm:-rotate-8'
              : 'translate-x-[12%] sm:translate-x-(--oc-card-offset) sm:rotate-8'

          return (
            <Image
              key={option}
              src={artwork.src}
              width={artwork.width}
              height={artwork.height}
              alt=""

              loading="eager"
              className={`pointer-events-none col-start-1 row-start-1 h-auto w-[78%] rounded-[16px] [--oc-card-offset:min(44%,calc(50cqi_-_47%))] [max-inline-size:328px]! ${artwork.tone ?? ''} ${
                selected ? 'z-1' : `${side} opacity-0 sm:scale-[.87] sm:opacity-40`
              } ${isDigital ? '' : 'motion-safe:transition-[translate,rotate,scale,opacity] motion-safe:duration-200 motion-safe:ease-out'}`}
            />
          )
        })}
        {!isDigital && (
          <IconButton
            priority="secondary"
            size={48}
            aria-label={t(isStandard ? 'orderCard.design.next' : 'orderCard.design.previous')}
            className={`absolute! top-1/2! z-2 -translate-y-1/2 ${isStandard ? 'end-0!' : 'start-0!'}`}
            onClick={() => onChange({ ...design, physicalDesign: nextPhysical })}
          >
            {isStandard ? <ArrowRight size={24} /> : <ArrowLeft size={24} />}
          </IconButton>
        )}
      </div>
      <div aria-live="polite" className="flex flex-col items-center gap-2 text-center">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <h2 className="m-0! text-[26px] leading-[1.22] font-semibold tracking-[-0.52px]">
            {title}
          </h2>
          <Tag
            label={t(
              isDigital || isStandard ? 'orderCard.free' : 'orderCard.design.signaturePrice',
            )}
            size="small"
          />
        </div>
        <p className="m-0! text-sm leading-[1.55] text-[var(--color-content-secondary)]">
          {description}
        </p>
      </div>
      {isDigital && (
        <fieldset className="m-0 flex min-w-0 flex-wrap justify-center gap-4 border-0 p-0">
          <legend className="sr-only">{t('orderCard.design.colour.label')}</legend>
          {colours.map(({ id, swatch }) => {
            const selected = design.digitalColour === id
            return (
              <label key={id} className="relative block size-10 shrink-0 cursor-pointer">
                <input
                  type="radio"
                  name="card-design-colour"
                  value={id}
                  aria-label={t(`orderCard.design.colour.${id}`)}
                  checked={selected}
                  onChange={() => onChange({ ...design, digitalColour: id })}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className="relative block size-10 rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4"
                >
                  <span
                    className={`absolute inset-0 overflow-hidden rounded-full ${selected ? "[mask-image:url('/assets/order-card-design/17d70.svg')] [mask-position:-3px_-3px] [mask-size:46px_46px]" : ''}`}
                  >
                    <Image
                      src={`${swatchPath}/${swatch}`}
                      width={40}
                      height={40}
                      alt=""

                      loading="eager"
                    />
                    <Image
                      src={`${swatchPath}/e5e5b.svg`}
                      width={40}
                      height={40}
                      alt=""

                      loading="eager"
                      className="absolute inset-0"
                    />
                  </span>
                  {selected && (
                    <>
                      <Image
                        src={`${swatchPath}/9b7e1.svg`}
                        width={46}
                        height={46}
                        alt=""

                        loading="eager"
                        className="absolute -inset-[3px] [max-inline-size:none]! [mask-image:url('/assets/order-card-design/17d70.svg')]"
                      />
                      <span className="absolute right-0 bottom-0 grid size-4 place-items-center rounded-full bg-[var(--color-sentiment-positive,#2f5711)]">
                        <Image
                          src={`${swatchPath}/be39c.svg`}
                          width={13}
                          height={13}
                          alt=""

                          loading="eager"
                        />
                      </span>
                    </>
                  )}
                </span>
              </label>
            )
          })}
        </fieldset>
      )}
    </div>
  )
}
