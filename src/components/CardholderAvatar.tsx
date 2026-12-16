'use client'

import { useState } from 'react'
import Image from '@/components/PrototypeImage'
import { AvatarView, type AvatarViewProps } from '@transferwise/components'

const avatarBackgrounds = [
  'var(--color-bright-blue)',
  'var(--color-bright-orange)',
  'var(--color-bright-pink)',
]

export function cardholderAvatarBackground(name?: string | null) {
  let hash = 0
  for (const character of (name ?? '').trim().toLowerCase()) {
    hash = (Math.imul(hash, 31) + character.charCodeAt(0)) >>> 0
  }
  return avatarBackgrounds[hash % avatarBackgrounds.length]
}

export function CardholderAvatar({
  imgSrc, profileName, size = 48, style, ...props
}: Omit<AvatarViewProps, 'children'>) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  // Derive the colour from the shared identity, never the current row order.
  return <AvatarView {...props} profileName={profileName} size={size} style={{ ...style, backgroundColor: cardholderAvatarBackground(profileName) }}>
    {imgSrc && imgSrc !== failedSrc ? <span className="relative block size-full overflow-hidden rounded-full">
      <Image
        src={imgSrc}
        alt={profileName ? `Portrait of ${profileName}` : ''}
        fill
        sizes={`${size}px`}
        loading="eager"
        className="object-cover"
        onError={() => setFailedSrc(imgSrc)}
      />
    </span> : undefined}
  </AvatarView>
}
