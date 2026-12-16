import Image from '@/components/PrototypeImage'
import { Tag } from '@transferwise/components'
import { Check } from '@transferwise/icons'
import { businessDigitalCardStyles } from '@shared/data/business-card-styles'
import { CardL, type CardLArtwork } from '../components/WiseCardArtwork'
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

const physicalDesigns = ['standard', 'signature'] as const
const swatchPath = '/assets/order-card-design'

function DesignPreview({
  artwork,
  price,
  title,
  description,
}: {
  artwork: CardLArtwork
  price: string
  title: string
  description: string
}) {
  return (
    <>
      <span className="order-card-design__preview">
        <span className="order-card-design__face">
          <CardL artwork={artwork} withShadow={false} />
        </span>
      </span>
      <span className="order-card-design__details">
        <Tag label={price} size="small" />
        <span className="order-card-design__title">{title}</span>
        <span className="order-card-design__description">{description}</span>
      </span>
    </>
  )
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

  if (format === 'physical') {
    return (
      <fieldset
        className="order-card-design order-card-design--physical"
        aria-labelledby="order-card-title"
      >
        {physicalDesigns.map((option) => {
          const choice = { ...design, physicalDesign: option }
          return (
            <label key={option} className="order-card-design__option">
              <input
                className="sr-only"
                type="radio"
                name="physical-card-design"
                value={option}
                checked={design.physicalDesign === option}
                onChange={() => onChange(choice)}
              />
              <DesignPreview
                artwork={selfCardArtwork('physical', choice)}
                price={t(`orderCard.design.${option}Price`)}
                title={t(`orderCard.design.${option}`)}
                description={t(`orderCard.design.${option}PickerDescription`)}
              />
            </label>
          )
        })}
      </fieldset>
    )
  }

  return (
    <div className="order-card-design order-card-design--digital">
      <DesignPreview
        artwork={selfCardArtwork('digital', design)}
        price={t('orderCard.free')}
        title={t('orderCard.design.standard')}
        description={t('orderCard.design.digitalDescription')}
      />
      <fieldset className="order-card-design__colours">
        <legend className="sr-only">{t('orderCard.design.colour.label')}</legend>
        {colours.map(({ id, swatch }) => {
          const selected = design.digitalColour === id
          return (
            <label key={id} className="order-card-design__colour">
              <input
                className="sr-only"
                type="radio"
                name="card-design-colour"
                value={id}
                aria-label={t(`orderCard.design.colour.${id}`)}
                checked={selected}
                onChange={() => onChange({ ...design, digitalColour: id })}
              />
              <span className="order-card-design__swatch" aria-hidden="true">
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
                    className="order-card-design__ring"
                  />
                  <span className="order-card-design__check" aria-hidden="true">
                    <Check size={24} />
                  </span>
                </>
              )}
            </label>
          )
        })}
      </fieldset>
    </div>
  )
}
