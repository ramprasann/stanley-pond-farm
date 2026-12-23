import { useMemo, useState } from 'react'
import { Calendar, ChevronRight, Users, Warehouse } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { AppHeader } from '@/components/navigation/AppHeader'
import { Button } from '@/components/ui/Button'
import { Badge, Card } from '@/components/ui/Primitives'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { useApp } from '@/context/AppContext'
import type { BookingStatus, PaymentStatus } from '@/types'
import { formatCompactDate, formatCurrency } from '@/utils/format'

type BookingTab = 'upcoming' | 'completed' | 'cancelled'

export function BookingsScreen() {
  const navigate = useNavigate()
  const { state } = useApp()
  const [tab, setTab] = useState<BookingTab>('upcoming')

  const filtered = useMemo(() => {
    return state.bookings.filter((b) => {
      if (tab === 'completed') return b.bookingStatus === 'Completed'
      if (tab === 'cancelled') return b.bookingStatus === 'Cancelled'
      return b.bookingStatus !== 'Completed' && b.bookingStatus !== 'Cancelled'
    })
  }, [state.bookings, tab])

  const getBookingBadgeTone = (status: BookingStatus) => {
    if (status === 'Confirmed' || status === 'Completed') return 'success'
    if (status === 'Cancelled') return 'error'
    return 'warning'
  }

  const getPaymentBadgeTone = (status: PaymentStatus) => {
    if (status === 'Paid in Full' || status === 'Deposit Paid') return 'primary'
    if (status === 'Payment Failed') return 'error'
    return 'warning'
  }

  return (
    <AppShell
      header={
        <AppHeader
          title="My Bookings"
          subtitle="Reservations, schedules & payment status"
        />
      }
    >
      <div className="space-y-4 px-4 py-4 pb-6 animate-screen-enter">
        <SegmentedControl
          value={tab}
          onChange={setTab}
          options={[
            { value: 'upcoming', label: 'Upcoming' },
            { value: 'completed', label: 'Completed' },
            { value: 'cancelled', label: 'Cancelled' },
          ]}
        />

        {filtered.length === 0 ? (
          <Card className="py-10 px-4 text-center space-y-3">
            <p className="text-[15px] font-semibold text-[#172B22]">
              No {tab} bookings
            </p>
            <p className="text-[13px] text-[#52665C]">
              {tab === 'upcoming'
                ? 'Ready to celebrate at Stanley Pond Farm? Start your party reservation.'
                : `You don't have any ${tab} reservations yet.`}
            </p>
            {tab === 'upcoming' && (
              <Button variant="primary" size="md" onClick={() => navigate('/book/party')}>
                Plan a Party
              </Button>
            )}
          </Card>
        ) : (
          <div className="space-y-3">
            {filtered.map((bk) => (
              <Card
                key={bk.id}
                onClick={() => navigate(`/bookings/${bk.id}`)}
                className="p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#52665C]">
                      Ref: {bk.reference}
                    </p>
                    <h2 className="truncate text-[15px] font-semibold text-[#172B22]">
                      {bk.eventName}
                    </h2>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#6E8076] mt-1" />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <Badge tone={getBookingBadgeTone(bk.bookingStatus)}>
                    {bk.bookingStatus}
                  </Badge>
                  <Badge tone={getPaymentBadgeTone(bk.paymentStatus)}>
                    {bk.paymentStatus}
                  </Badge>
                </div>

                <div className="space-y-1 text-[12px] text-[#52665C]">
                  <p className="font-medium text-[#172B22]">{bk.packageName}</p>
                  <div className="flex items-center gap-1.5">
                    <Warehouse className="h-3.5 w-3.5 text-[#1E4D3B]" />
                    <span className="truncate">{bk.barnName}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#1E4D3B]" />
                      {formatCompactDate(bk.dateISO)} • {bk.timeSlot.split(' (')[0]}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#172B22]">
                      <Users className="h-3.5 w-3.5 text-[#1E4D3B]" />
                      {bk.totalGuests}
                    </span>
                  </div>
                </div>

                {bk.pricing.remainingBalance > 0 && (
                  <div className="flex items-center justify-between border-t border-[#EFECE4] pt-2 text-[12px]">
                    <span className="text-[#52665C]">Remaining Balance</span>
                    <span className="font-semibold text-[#172B22] tabular-nums">
                      {formatCurrency(bk.pricing.remainingBalance)}
                    </span>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  )
}
