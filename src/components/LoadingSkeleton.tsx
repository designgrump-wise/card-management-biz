'use client'

import type { ReactNode } from 'react'
import { ShimmerContent, useShimmer } from '../context/Shimmer'
import { ShimmerListItem } from './Shimmer'

function LoadingRows() {
  return (
    <div className="flex flex-col gap-2 py-6" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => (
        <ShimmerListItem key={index} hasValue hasNavigation={false} />
      ))}
    </div>
  )
}

export function LoadingSkeleton({
  loading,
  children,
  label = 'Loading…',
  fallback = <LoadingRows />,
}: {
  name: string
  loading: boolean
  children?: ReactNode
  label?: string
  fallback?: ReactNode
}) {
  return (
    <div className="min-w-0" aria-busy={loading || undefined}>
      {loading && (
        <span className="sr-only" role="status">
          {label}
        </span>
      )}
      {loading ? fallback : children}
    </div>
  )
}

export function ScreenSkeleton({ name, children }: { name: string; children: ReactNode }) {
  const { shimmerMode } = useShimmer()
  return (
    <LoadingSkeleton name={name} loading={shimmerMode}>
      <ShimmerContent>{children}</ShimmerContent>
    </LoadingSkeleton>
  )
}
