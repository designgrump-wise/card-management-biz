import type { ReactNode } from 'react'
import Image from '@/components/PrototypeImage'
import { Button, IconButton, useSnackbar } from '@transferwise/components'
import { ArrowLeft, Menu } from '@transferwise/icons'
import { useLanguage } from '../context/Language'
import './TopBar.css'

export function TopBar({
  accountIdentity,
  onMenuToggle,
  showBack,
  onBack,
}: {
  accountIdentity: ReactNode
  onMenuToggle?: () => void
  showBack?: boolean
  onBack?: () => void
}) {
  const { t } = useLanguage()
  const createSnackbar = useSnackbar()

  return (
    <header className="top-bar gap-3">
      <div className="top-bar__hamburger">
        <IconButton aria-label={t('topBar.openMenu')} priority="tertiary" onClick={onMenuToggle}>
          <Menu size={24} />
        </IconButton>
      </div>
      {showBack && (
        <div className="top-bar__back">
          <IconButton aria-label={t('topBar.goBack')} priority="tertiary" onClick={onBack}>
            <ArrowLeft size={24} />
          </IconButton>
        </div>
      )}
      <div className="mr-auto min-w-0 flex-1 min-[1160px]:hidden">{accountIdentity}</div>
      <div className="top-bar__actions">
        <Button v2 size="sm" priority="primary">
          {t('topBar.earn')}
        </Button>
        <IconButton
          size={40}
          priority="tertiary"
          aria-label={t('account.notifications')}
          onClick={() =>
            createSnackbar({
              text: 'You have no new notifications.',
              timeout: 3000,
              timestamp: Date.now(),
            })
          }
        >
          <Image
            src="/assets/e5780.svg"
            alt=""
            width={20}
            height={20}
            className="!size-5 !rounded-none !object-contain"
            loading="eager"

          />
        </IconButton>
      </div>
    </header>
  )
}
