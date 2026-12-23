import { CalendarCheck2, Compass, House, PlusCircle, User } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { cn } from '@/utils/cn'

export function BottomNav() {
  const location = useLocation()
  const navigate = useNavigate()

  const tabs = [
    { id: 'home', path: '/', label: 'Home', icon: House, isPrimary: false },
    { id: 'explore', path: '/explore', label: 'Explore', icon: Compass, isPrimary: false },
    { id: 'book', path: '/book', label: 'Book', icon: PlusCircle, isPrimary: true },
    { id: 'bookings', path: '/bookings', label: 'Bookings', icon: CalendarCheck2, isPrimary: false },
    { id: 'profile', path: '/profile', label: 'Profile', icon: User, isPrimary: false },
  ] as const

  const isTabActive = (path: string) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname === path || location.pathname.startsWith(`${path}/`)
  }

  return (
    <nav
      aria-label="Primary mobile navigation"
      className="shrink-0 border-t border-[#E5E0D5] bg-white pb-[env(safe-area-inset-bottom,0px)]"
    >
      <div className="grid grid-cols-5 h-16">
        {tabs.map((tab) => {
          const active = isTabActive(tab.path)
          const Icon = tab.icon

          if (tab.isPrimary) {
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigate(tab.path)}
                aria-current={active ? 'page' : undefined}
                className="flex flex-col items-center justify-center gap-0.5 min-h-[44px] px-1 cursor-pointer select-none"
              >
                <div
                  className={cn(
                    'flex h-8 w-12 items-center justify-center rounded-full transition-colors',
                    active
                      ? 'bg-[#173D2E] text-white ring-2 ring-[#E6A817]/60'
                      : 'bg-[#1E4D3B] text-white hover:bg-[#173D2E]'
                  )}
                >
                  <Icon className="h-[19px] w-[19px]" strokeWidth={2} />
                </div>
                <span
                  className={cn(
                    'text-[11px] leading-none',
                    active ? 'font-semibold text-[#1E4D3B]' : 'font-semibold text-[#1E4D3B]'
                  )}
                >
                  {tab.label}
                </span>
              </button>
            )
          }

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigate(tab.path)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex flex-col items-center justify-center gap-1 min-h-[44px] px-1 transition-colors duration-150 cursor-pointer select-none',
                active ? 'text-[#1E4D3B]' : 'text-[#6E8076] hover:text-[#172B22]'
              )}
            >
              <div
                className={cn(
                  'flex h-7 w-10 items-center justify-center rounded-full transition-colors',
                  active ? 'bg-[#EAF2EE]' : 'bg-transparent'
                )}
              >
                <Icon className="h-[19px] w-[19px]" strokeWidth={active ? 2.1 : 1.75} />
              </div>
              <span
                className={cn(
                  'text-[11px] leading-none truncate max-w-full',
                  active ? 'font-semibold text-[#1E4D3B]' : 'font-medium text-[#52665C]'
                )}
              >
                {tab.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
