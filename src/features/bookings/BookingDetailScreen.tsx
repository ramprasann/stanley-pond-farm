import { useState } from 'react'
import {
  Calendar,
  Clock,
  CreditCard,
  Phone,
  Users,
  Warehouse,
} from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { AppHeader } from '@/components/navigation/AppHeader'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Input, Textarea } from '@/components/ui/Input'
import { Badge, Card } from '@/components/ui/Primitives'
import { useApp } from '@/context/AppContext'
import { useOverlay } from '@/context/OverlayContext'
import { FARM_INFO } from '@/data/farmData'
import { formatCurrency, formatShortDate } from '@/utils/format'

export function BookingDetailScreen() {
  const { bookingId } = useParams()
  const navigate = useNavigate()
  const { state, requestBookingReschedule, requestBookingCancellation } = useApp()
  const { showToast } = useOverlay()

  const booking = state.bookings.find((b) => b.id === bookingId)
  const [rescheduleOpen, setRescheduleOpen] = useState(false)
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false)
  const [requestedDate, setRequestedDate] = useState(booking?.dateISO ?? '2027-01-23')
  const [rescheduleNote, setRescheduleNote] = useState('')

  if (!booking) {
    return (
      <AppShell hideBottomNav header={<AppHeader title="Booking" showBack />}>
        <div className="p-6 text-center space-y-3">
          <p className="text-[15px] font-semibold text-[#172B22]">Booking not found</p>
          <Button onClick={() => navigate('/bookings')}>Back to Bookings</Button>
        </div>
      </AppShell>
    )
  }

  const relatedPayments = state.payments.filter((p) => p.bookingId === booking.id)
  const canRequestChange =
    booking.bookingStatus !== 'Completed' && booking.bookingStatus !== 'Cancelled'

  const handleRescheduleSubmit = () => {
    requestBookingReschedule(booking.id, requestedDate, rescheduleNote)
    setRescheduleOpen(false)
    showToast(
      'Reschedule requested',
      'info',
      'Your request is pending review by the Stanley Pond Farm team.'
    )
  }

  const handleCancelSubmit = () => {
    requestBookingCancellation(booking.id, '')
    setCancelConfirmOpen(false)
    showToast(
      'Cancellation requested',
      'info',
      'Submitted for farm policy review. Refunds are not automatic.'
    )
  }

  return (
    <AppShell
      hideBottomNav
      header={
        <AppHeader
          title={booking.eventName}
          subtitle={`Ref: ${booking.reference}`}
          showBack
        />
      }
    >
      <div className="space-y-4 px-4 py-4 pb-8 animate-screen-enter">
        <div className="flex flex-wrap gap-2">
          <Badge tone={booking.bookingStatus === 'Confirmed' ? 'success' : 'warning'}>
            Status: {booking.bookingStatus}
          </Badge>
          <Badge tone={booking.paymentStatus === 'Deposit Paid' ? 'primary' : 'warning'}>
            Payment: {booking.paymentStatus}
          </Badge>
        </div>

        {/* Reservation Summary */}
        <Card className="p-4 space-y-3">
          <h2 className="text-[14px] font-semibold text-[#172B22]">
            Reservation & Schedule
          </h2>
          <div className="space-y-2 text-[13px]">
            <p className="font-semibold text-[#1E4D3B]">{booking.packageName}</p>
            <div className="flex items-center gap-2 text-[#52665C]">
              <Warehouse className="h-4 w-4 text-[#1E4D3B] shrink-0" />
              <span>{booking.barnName}</span>
            </div>
            <div className="flex items-center gap-2 text-[#52665C]">
              <Calendar className="h-4 w-4 text-[#1E4D3B] shrink-0" />
              <span>{formatShortDate(booking.dateISO)}</span>
            </div>
            <div className="flex items-center gap-2 text-[#52665C]">
              <Clock className="h-4 w-4 text-[#1E4D3B] shrink-0" />
              <span>
                {booking.timeSlot} ({booking.durationLabel})
              </span>
            </div>
            <div className="flex items-center gap-2 text-[#52665C]">
              <Users className="h-4 w-4 text-[#1E4D3B] shrink-0" />
              <span>
                {booking.totalGuests} total guests
                {booking.flowerPickersCount > 0
                  ? ` • ${booking.flowerPickersCount} flower pickers`
                  : ''}
              </span>
            </div>
          </div>
          {booking.specialRequirements && (
            <div className="rounded-xl bg-[#FAF8F2] p-3 text-[12px] text-[#52665C]">
              <strong className="text-[#172B22]">Notes:</strong>{' '}
              {booking.specialRequirements}
            </div>
          )}
        </Card>

        {/* Payment Breakdown */}
        <Card className="p-4 space-y-2.5">
          <h2 className="text-[14px] font-semibold text-[#172B22]">Payment Breakdown</h2>
          <div className="space-y-1.5 text-[13px]">
            <div className="flex justify-between">
              <span className="text-[#52665C]">Total Booking Amount</span>
              <span className="font-semibold text-[#172B22] tabular-nums">
                {formatCurrency(booking.pricing.totalAmount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#52665C]">Deposit / Amount Paid</span>
              <span className="font-semibold text-[#1F7A4C] tabular-nums">
                {formatCurrency(
                  booking.paymentStatus === 'Paid in Full'
                    ? booking.pricing.totalAmount
                    : booking.pricing.depositAmount
                )}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#EFECE4] pt-2">
              <span className="font-medium text-[#172B22]">Remaining Balance</span>
              <span className="font-bold text-[#1E4D3B] tabular-nums">
                {formatCurrency(booking.pricing.remainingBalance)}
              </span>
            </div>
          </div>
        </Card>

        {/* Payment History & Receipts */}
        <Card className="p-4 space-y-2.5">
          <h2 className="text-[14px] font-semibold text-[#172B22]">
            Payment History & Receipts
          </h2>
          {relatedPayments.length === 0 ? (
            <p className="text-[12px] text-[#52665C]">No payment records yet.</p>
          ) : (
            <div className="space-y-2">
              {relatedPayments.map((pay) => (
                <div
                  key={pay.id}
                  className="flex items-center justify-between rounded-xl border border-[#EFECE4] bg-[#FAF8F2] p-3 text-[12px]"
                >
                  <div>
                    <p className="font-semibold text-[#172B22] flex items-center gap-1.5">
                      <CreditCard className="h-3.5 w-3.5 text-[#1E4D3B]" />
                      {pay.methodLabel}
                    </p>
                    <p className="text-[#52665C]">
                      {pay.reference} • {pay.dateISO}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-[#172B22] tabular-nums">
                      {formatCurrency(pay.amount)}
                    </p>
                    <p className="text-[11px] text-[#1F7A4C]">{pay.status}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Actions */}
        <div className="space-y-2">
          <Button
            variant="outline"
            size="md"
            fullWidth
            onClick={() => navigate('/profile/support')}
          >
            <Phone className="h-4 w-4" />
            Contact Support ({FARM_INFO.phone})
          </Button>

          {canRequestChange && (
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="secondary"
                size="md"
                onClick={() => setRescheduleOpen(true)}
              >
                Request Reschedule
              </Button>
              <Button
                variant="outline"
                size="md"
                className="text-[#B42318] border-[#F5CCC9]"
                onClick={() => setCancelConfirmOpen(true)}
              >
                Request Cancel
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Reschedule Request Bottom Sheet */}
      <BottomSheet
        open={rescheduleOpen}
        onClose={() => setRescheduleOpen(false)}
        title="Request Reschedule"
        subtitle="Requests are reviewed by our farm team — not auto-approved"
      >
        <div className="space-y-4">
          <Input
            label="Preferred New Date"
            type="date"
            value={requestedDate}
            onChange={(e) => setRequestedDate(e.target.value)}
          />
          <Textarea
            label="Reason / Preferred Time"
            placeholder="Let us know your preferred time or reason..."
            value={rescheduleNote}
            onChange={(e) => setRescheduleNote(e.target.value)}
          />
          <Button variant="primary" size="lg" fullWidth onClick={handleRescheduleSubmit}>
            Submit Reschedule Request
          </Button>
        </div>
      </BottomSheet>

      {/* Cancel Request Dialog */}
      <ConfirmDialog
        open={cancelConfirmOpen}
        title="Request Cancellation?"
        description="Your cancellation request will be sent to Stanley Pond Farm for policy review. Refunds are not automatically issued."
        confirmLabel="Submit Request"
        tone="danger"
        onConfirm={handleCancelSubmit}
        onCancel={() => setCancelConfirmOpen(false)}
      />
    </AppShell>
  )
}
