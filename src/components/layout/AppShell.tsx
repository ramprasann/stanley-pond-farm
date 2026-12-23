import React, { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { BottomNav } from '@/components/navigation/BottomNav'
import { cn } from '@/utils/cn'

interface AppShellProps {
  header?: React.ReactNode
  children: React.ReactNode
  hideBottomNav?: boolean
  bottomBar?: React.ReactNode
  contentClassName?: string
  disableScrollContainer?: boolean
}

const scrollPositions = new Map<string, number>()

export function AppShell({
  header,
  children,
  hideBottomNav = false,
  bottomBar,
  contentClassName,
  disableScrollContainer = false,
}: AppShellProps) {
  const location = useLocation()
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const routeKey = location.pathname + location.search

  useLayoutEffect(() => {
    const el = scrollRef.current
    if (!el || disableScrollContainer) return
    const saved = scrollPositions.get(routeKey)
    el.scrollTop = typeof saved === 'number' ? saved : 0
  }, [routeKey, disableScrollContainer])

  useEffect(() => {
    const el = scrollRef.current
    if (!el || disableScrollContainer) return
    const onScroll = () => {
      scrollPositions.set(routeKey, el.scrollTop)
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [routeKey, disableScrollContainer])

  return (
    <div className="flex flex-1 flex-col min-w-0 w-full overflow-hidden bg-[#FAF8F2]">
      {header}

      <main
        ref={scrollRef}
        className={cn(
          'flex-1 min-h-0 min-w-0 w-full',
          disableScrollContainer ? 'flex flex-col overflow-hidden' : 'mobile-scroll',
          contentClassName
        )}
      >
        {children}
      </main>

      {bottomBar}
      {!hideBottomNav && <BottomNav />}
    </div>
  )
}
