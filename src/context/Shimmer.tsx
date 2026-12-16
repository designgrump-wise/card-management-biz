import { createContext, useContext, useState, type ReactNode } from 'react'

type ShimmerContextValue = {
  shimmerMode: boolean
  setShimmerMode: (on: boolean) => void
}

const ShimmerContext = createContext<ShimmerContextValue>({
  shimmerMode: false,
  setShimmerMode: () => {},
})

export function ShimmerProvider({ children }: { children: ReactNode }) {
  const [shimmerMode, setShimmerMode] = useState(
    () =>
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('loading') === '1',
  )
  return (
    <ShimmerContext.Provider value={{ shimmerMode, setShimmerMode }}>
      {children}
    </ShimmerContext.Provider>
  )
}

const contentValue: ShimmerContextValue = { shimmerMode: false, setShimmerMode: () => {} }

export function ShimmerContent({ children }: { children: ReactNode }) {
  return <ShimmerContext.Provider value={contentValue}>{children}</ShimmerContext.Provider>
}

export function useShimmer() {
  return useContext(ShimmerContext)
}
