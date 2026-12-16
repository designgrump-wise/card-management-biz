import Image from '@/components/PrototypeImage'
import { ListItem } from '@transferwise/components'

const assetPathPrefix = '/assets'

export function AccountIdentity({
  name,
  subtitle,
  avatarUrl,
  business,
  onClick,
}: {
  name: string
  subtitle?: string
  avatarUrl: string
  business: boolean
  onClick: () => void
}) {
  return (
    <ListItem
      as="div"
      className="w-full min-w-0 [&_.wds-list-item-gridWrapper]:!block [&_.wds-list-item-view]:!flex [&_.wds-list-item-view]:!w-full [&_.wds-list-item-view]:!items-center [&_.wds-list-item-view]:!gap-3 [&_.wds-list-item-media]:!flex [&_.wds-list-item-body]:!block [&_.wds-list-item-body]:min-w-0 [&_.wds-list-item-control-wrapper]:hidden"
      title={
        <span className="block truncate font-['Inter:Semi_Bold'] text-[16px] leading-6 font-semibold tracking-[-0.176px] not-italic text-[var(--color-content-primary)]">
          {name}
        </span>
      }
      subtitle={
        subtitle ? (
          <span className="block truncate font-['Inter:Regular'] text-[14px] leading-[21.7px] font-normal tracking-[-0.084px] not-italic text-[var(--color-content-secondary)]">
            {subtitle}
          </span>
        ) : undefined
      }
      media={
        <ListItem.AvatarView
          size={48}
          profileName={name}
          badge={
            business
              ? {
                  asset: (
                    <span className="relative block size-4 overflow-hidden rounded-full">
                      <Image
                        src={`${assetPathPrefix}/d68a1.png`}
                        alt=""
                        width={16}
                        height={16}
                        className="block object-cover"
                        loading="eager"

                      />
                      <Image
                        src={`${assetPathPrefix}/73a2d.svg`}
                        alt=""
                        width={16}
                        height={16}
                        className="pointer-events-none absolute inset-0 block"
                        loading="eager"

                      />
                    </span>
                  ),
                }
              : undefined
          }
        >
          <span
            className={`relative flex size-12 items-center justify-center overflow-hidden rounded-full [mask-image:url('/assets/8dabe.svg')] [mask-repeat:no-repeat] ${business ? 'bg-[var(--color-forest-green)]' : ''}`}
          >
            {business ? (
              <Image
                src={`${assetPathPrefix}/1392d.svg`}
                alt=""
                width={24}
                height={24}
                className="!size-6 !rounded-none !object-contain"
                loading="eager"

              />
            ) : (
              <Image
                src={avatarUrl}
                alt=""
                width={48}
                height={48}
                className="block size-12 object-cover"
                loading="eager"
              />
            )}
          </span>
        </ListItem.AvatarView>
      }
      control={
        <ListItem.Navigation
          href="/your-account"
          hideIndicator
          onClick={(event) => {
            event.preventDefault()
            onClick()
          }}
        />
      }
    />
  )
}
