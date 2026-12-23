import { Bell, Calendar, CheckCheck, CreditCard, Info, MessageSquare } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { AppHeader } from '@/components/navigation/AppHeader'
import { Card } from '@/components/ui/Primitives'
import { useApp } from '@/context/AppContext'
import { cn } from '@/utils/cn'

export function NotificationsScreen() {
  const navigate = useNavigate()
  const { state, unreadNotificationCount, markNotificationRead, markAllNotificationsRead } =
    useApp()

  const getIcon = (cat: string) => {
    if (cat === 'booking') return Calendar
    if (cat === 'payment') return CreditCard
    if (cat === 'enquiry') return MessageSquare
    return Info
  }

  return (
    <AppShell
      hideBottomNav
      header={
        <AppHeader
          title="Notifications"
          subtitle={`${unreadNotificationCount} unread`}
          showBack
          rightSlot={
            unreadNotificationCount > 0 ? (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-full px-2.5 text-[12px] font-medium text-[#1E4D3B] hover:bg-[#EAF2EE] cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            ) : undefined
          }
        />
      }
    >
      <div className="space-y-2.5 px-4 py-4 pb-8 animate-screen-enter">
        {state.notifications.length === 0 ? (
          <Card className="py-10 text-center space-y-2">
            <Bell className="mx-auto h-7 w-7 text-[#6E8076]" />
            <p className="text-[14px] font-semibold text-[#172B22]">No notifications</p>
            <p className="text-[12px] text-[#52665C]">
              Booking confirmations, reminders, and farm updates appear here.
            </p>
          </Card>
        ) : (
          state.notifications.map((n) => {
            const Icon = getIcon(n.category)
            return (
              <Card
                key={n.id}
                onClick={() => {
                  markNotificationRead(n.id)
                  if (n.deepLink) navigate(n.deepLink)
                }}
                className={cn(
                  'flex items-start gap-3 p-3.5',
                  !n.read && 'border-[#C8DDD2] bg-[#EAF2EE]/40'
                )}
              >
                <div
                  className={cn(
                    'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                    !n.read
                      ? 'bg-[#1E4D3B] text-white'
                      : 'bg-[#FAF8F2] text-[#52665C]'
                  )}
                >
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13px] font-semibold text-[#172B22]">{n.title}</p>
                    <span className="text-[11px] text-[#6E8076] shrink-0">
                      {n.timestampLabel}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[12px] text-[#52665C]">{n.message}</p>
                </div>
              </Card>
            )
          })
        )}
      </div>
    </AppShell>
  )
}
