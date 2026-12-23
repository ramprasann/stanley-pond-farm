import { useMemo, useState } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  Calendar,
  CalendarPlus,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Edit3,
  Flower2,
  Lock,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { AppHeader } from '@/components/navigation/AppHeader'
import { Button } from '@/components/ui/Button'
import { Input, Textarea } from '@/components/ui/Input'
import { Badge, Card } from '@/components/ui/Primitives'
import { useApp } from '@/context/AppContext'
import { useOverlay } from '@/context/OverlayContext'
import {
  BARN_VENUES,
  DEFAULT_TIME_SLOTS,
  DEMO_CHECKOUT_CONFIG,
  OPTION_2_PRICING_VARIANTS,
  PARTY_PACKAGES,
} from '@/data/farmData'
import type { Booking } from '@/types'
import { cn } from '@/utils/cn'
import { formatCurrency, formatShortDate, getTodayEasternISO } from '@/utils/format'
import { calculatePackagePricing } from '@/utils/pricing'

const STEP_LABELS = [
  'Package',
  'Guests',
  'Barn',
  'Date & Time',
  'Add-ons',
  'Details',
  'Review',
  'Payment',
  'Confirmed',
] as const

export function PartyBookingFlowScreen() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const groupFilter = searchParams.get('group')
  const {
    state,
    selectPackageInDraft,
    updateBookingDraft,
    isBarnDateAvailable,
    createBookingWithPayment,
    recordFailedPaymentAttempt,
  } = useApp()
  const { showToast } = useOverlay()

  const [step, setStep] = useState<number>(0)
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const [y, m] = state.bookingDraft.dateISO.split('-').map(Number)
    return { year: y || 2027, month: (m || 1) - 1 }
  })
  const [paymentMethod, setPaymentMethod] = useState('Demo Card (Visa •••• 4242)')
  const [paymentState, setPaymentState] = useState<'idle' | 'processing' | 'failed'>('idle')
  const [paymentError, setPaymentError] = useState('')
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null)
  const [detailsErrors, setDetailsErrors] = useState<Record<string, string>>({})

  const draft = state.bookingDraft
  const pkg = PARTY_PACKAGES.find((p) => p.id === draft.packageId) ?? PARTY_PACKAGES[0]
  const selectedBarn = BARN_VENUES.find((b) => b.id === draft.barnId) ?? BARN_VENUES[0]

  const pricing = useMemo(
    () =>
      calculatePackagePricing({
        pkg,
        barn: selectedBarn,
        childrenCount: draft.childrenCount,
        adultsCount: draft.adultsCount,
        totalGuestsInput: draft.totalGuestsInput,
        flowerPickersCount: draft.flowerPickersCount,
        option2Variant: draft.option2Variant,
      }),
    [pkg, selectedBarn, draft]
  )

  const visiblePackages = useMemo(() => {
    if (groupFilter === 'birthday') {
      return PARTY_PACKAGES.filter((p) => p.category === 'kids-birthday')
    }
    if (groupFilter === 'adult-redbarn') {
      return PARTY_PACKAGES.filter(
        (p) => p.category === 'adult-party' || p.category === 'red-barn'
      )
    }
    return PARTY_PACKAGES
  }, [groupFilter])

  const eligibleBarns = useMemo(
    () => BARN_VENUES.filter((b) => pkg.eligibleBarnIds.includes(b.id)),
    [pkg]
  )

  const validateCurrentStep = (): boolean => {
    if (step === 1) {
      if (pricing.totalAttendance < 1) {
        showToast('Add guests', 'error', 'At least 1 guest is required.')
        return false
      }
      if (selectedBarn && pricing.totalAttendance > selectedBarn.capacity) {
        showToast(
          'Exceeds barn capacity',
          'error',
          `${selectedBarn.name} holds up to ${selectedBarn.capacity} guests.`
        )
        return false
      }
    }
    if (step === 2) {
      if (!selectedBarn) {
        showToast('Select a barn', 'error', 'Please choose an available barn.')
        return false
      }
      if (pricing.totalAttendance > selectedBarn.capacity) {
        showToast(
          'Capacity exceeded',
          'error',
          `Selected barn capacity is ${selectedBarn.capacity} guests.`
        )
        return false
      }
    }
    if (step === 3) {
      if (!isBarnDateAvailable(selectedBarn.id, draft.dateISO)) {
        showToast(
          'Date unavailable',
          'error',
          `${selectedBarn.name} is not available on ${draft.dateISO}.`
        )
        return false
      }
    }
    if (step === 5) {
      const errs: Record<string, string> = {}
      if (!draft.customerName.trim()) errs.customerName = 'Full name is required'
      if (!draft.customerEmail.trim() || !draft.customerEmail.includes('@')) {
        errs.customerEmail = 'Valid email is required'
      }
      if (!draft.customerPhone.trim() || draft.customerPhone.trim().length < 7) {
        errs.customerPhone = 'Phone number is required'
      }
      if (!draft.eventName.trim()) errs.eventName = 'Event name is required'
      setDetailsErrors(errs)
      if (Object.keys(errs).length > 0) return false
    }
    return true
  }

  const handleNext = () => {
    if (!validateCurrentStep()) return
    if (step === 6 && !state.isAuthenticated) {
      showToast(
        'Sign in required',
        'info',
        'Please sign in or create an account to complete your reservation.'
      )
      navigate('/auth?returnTo=/book/party')
      return
    }
    setStep((s) => Math.min(s + 1, STEP_LABELS.length - 1))
  }

  const handleBack = () => {
    if (step === 0) {
      navigate(-1)
    } else if (step === 8) {
      navigate('/bookings')
    } else {
      setStep((s) => Math.max(0, s - 1))
    }
  }

  const handleSimulatePayment = (outcome: 'success' | 'failed' | 'pending') => {
    setPaymentState('processing')
    setPaymentError('')
    setTimeout(() => {
      if (outcome === 'failed') {
        setPaymentState('failed')
        setPaymentError(
          'Simulated payment declined. No real card was charged. Please retry or choose another demo outcome.'
        )
        recordFailedPaymentAttempt(paymentMethod, 'Simulated payment failure')
        return
      }
      const created = createBookingWithPayment({
        outcome,
        methodLabel: paymentMethod,
      })
      setConfirmedBooking(created)
      setPaymentState('idle')
      setStep(8)
      showToast(
        outcome === 'success' ? 'Booking Confirmed!' : 'Booking Saved as Pending',
        outcome === 'success' ? 'success' : 'info',
        `Reference: ${created.reference}`
      )
    }, 550)
  }

  // Calendar days builder
  const calendarDays = useMemo(() => {
    const { year, month } = calendarMonth
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const cells: Array<{ iso: string; day: number; available: boolean; isPast: boolean } | null> = []
    for (let i = 0; i < firstDay; i++) cells.push(null)
    const today = getTodayEasternISO()
    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(month + 1).padStart(2, '0')
      const dd = String(d).padStart(2, '0')
      const iso = `${year}-${mm}-${dd}`
      const isPast = iso < today
      const available = isBarnDateAvailable(selectedBarn.id, iso)
      cells.push({ iso, day: d, available, isPast })
    }
    return cells
  }, [calendarMonth, selectedBarn.id, isBarnDateAvailable])

  const monthLabel = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(calendarMonth.year, calendarMonth.month, 1))

  const handleAddToCalendar = () => {
    if (!confirmedBooking) return
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      `SUMMARY:${confirmedBooking.eventName} - Stanley Pond Farm`,
      `DESCRIPTION:Package: ${confirmedBooking.packageName}\\nBarn: ${confirmedBooking.barnName}\\nRef: ${confirmedBooking.reference}`,
      `LOCATION:15426 County Road 48, Astatula, FL 34705`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\n')
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${confirmedBooking.reference}.ics`
    a.click()
    URL.revokeObjectURL(url)
    showToast('Calendar file downloaded', 'success', 'Saved event .ics file.')
  }

  return (
    <AppShell
      hideBottomNav
      header={
        <AppHeader
          title={step === 8 ? 'Confirmation' : 'Reserve Your Party'}
          subtitle={
            step < 8
              ? `Step ${step + 1} of 8 • ${STEP_LABELS[step]}`
              : 'Stanley Pond Farm Reservation'
          }
          showBack={step < 8}
          onBack={handleBack}
          rightSlot={
            step < 7 ? (
              <span className="rounded-full bg-[#EAF2EE] px-2.5 py-1 text-[12px] font-bold text-[#1E4D3B] tabular-nums">
                {formatCurrency(pricing.totalAmount)}
              </span>
            ) : undefined
          }
        />
      }
      bottomBar={
        step < 7 ? (
          <div className="shrink-0 border-t border-[#E5E0D5] bg-white px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom,0px))] flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] text-[#52665C]">
                Est. Total ({pricing.totalAttendance} guests)
              </p>
              <p className="text-[17px] font-bold text-[#1E4D3B] tabular-nums">
                {formatCurrency(pricing.totalAmount)}
              </p>
            </div>
            <Button variant="primary" size="lg" className="flex-1" onClick={handleNext}>
              {step === 6 ? 'Proceed to Deposit' : 'Continue'}
            </Button>
          </div>
        ) : undefined
      }
    >
      {/* Compact Step Progress Bar */}
      {step < 8 && (
        <div className="border-b border-[#EFECE4] bg-white px-4 py-2">
          <div className="flex gap-1">
            {STEP_LABELS.slice(0, 8).map((label, idx) => (
              <div
                key={label}
                className={cn(
                  'h-1.5 flex-1 rounded-full transition-colors',
                  idx <= step ? 'bg-[#1E4D3B]' : 'bg-[#E5E0D5]'
                )}
              />
            ))}
          </div>
        </div>
      )}

      <div className="space-y-4 px-4 py-4 pb-8 animate-screen-enter">
        {/* STEP 0: SELECT PACKAGE */}
        {step === 0 && (
          <div className="space-y-3">
            <div>
              <h2 className="text-[16px] font-semibold text-[#172B22]">
                Select Party Package
              </h2>
              <p className="text-[12px] text-[#52665C]">
                Changing packages updates included guests, barn options, and add-ons.
              </p>
            </div>
            {visiblePackages.map((item) => {
              const selected = item.id === pkg.id
              return (
                <Card
                  key={item.id}
                  onClick={() => selectPackageInDraft(item.id)}
                  className={cn(
                    'p-4 space-y-2 transition-all',
                    selected ? 'border-2 border-[#1E4D3B] bg-[#EAF2EE]/35' : ''
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Badge tone="primary">{item.categoryLabel}</Badge>
                      <h3 className="mt-1.5 text-[15px] font-semibold text-[#172B22]">
                        {item.name}
                      </h3>
                    </div>
                    <p className="text-[17px] font-bold text-[#1E4D3B] tabular-nums">
                      {formatCurrency(item.basePrice)}
                    </p>
                  </div>
                  <p className="text-[12px] text-[#52665C]">{item.tagline}</p>
                  <p className="text-[12px] font-medium text-[#172B22]">
                    {item.includedGuestsLabel} • {item.seatingLabel}
                  </p>
                </Card>
              )
            })}
          </div>
        )}

        {/* STEP 1: CONFIGURE GUESTS */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-[16px] font-semibold text-[#172B22]">
                Configure Guests
              </h2>
              <p className="text-[12px] text-[#52665C]">
                {pkg.name} • {pkg.includedGuestsLabel}
              </p>
            </div>

            {pkg.pricingMode === 'split-kids-adults' && (
              <Card className="border-[#F5DFAA] bg-[#FEF5E1] p-3.5 space-y-2">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-[#9A6700] shrink-0 mt-0.5" />
                  <p className="text-[12px] font-semibold text-[#7A5200]">
                    Demo Pricing — Requires Client Confirmation
                  </p>
                </div>
                <p className="text-[11px] text-[#7A5200]">
                  The website has two conflicting Option 2 prices. Select which demo config to preview:
                </p>
                <div className="space-y-1.5">
                  {Object.values(OPTION_2_PRICING_VARIANTS).map((variant) => (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => updateBookingDraft({ option2Variant: variant.id })}
                      className={cn(
                        'w-full text-left rounded-xl border p-2.5 text-[12px] cursor-pointer',
                        draft.option2Variant === variant.id
                          ? 'border-[#1E4D3B] bg-white font-medium text-[#172B22]'
                          : 'border-[#E5D7B2] bg-white/60 text-[#52665C]'
                      )}
                    >
                      <p className="font-semibold">{variant.label}</p>
                      <p className="text-[11px] mt-0.5">{variant.description}</p>
                    </button>
                  ))}
                </div>
              </Card>
            )}

            {(pkg.pricingMode === 'kids-base-free-adults' ||
              pkg.pricingMode === 'split-kids-adults') && (
              <>
                <GuestStepper
                  label="Children (Ages 2–12)"
                  subtitle={
                    pkg.pricingMode === 'kids-base-free-adults'
                      ? `10 included • $${pkg.extraChildPrice}/additional child`
                      : 'Counted toward child rate'
                  }
                  value={draft.childrenCount}
                  min={1}
                  max={60}
                  onChange={(v) => updateBookingDraft({ childrenCount: v })}
                />
                <GuestStepper
                  label="Adults"
                  subtitle={
                    pkg.adultsFree
                      ? 'Adults attend free with Option 1'
                      : 'Counted toward adult rate'
                  }
                  value={draft.adultsCount}
                  min={0}
                  max={60}
                  onChange={(v) => updateBookingDraft({ adultsCount: v })}
                />
              </>
            )}

            {pkg.pricingMode === 'total-guests' && (
              <GuestStepper
                label="Total Guests"
                subtitle={`${pkg.includedTotalGuests} included • $${pkg.extraGuestPrice}/additional guest`}
                value={draft.totalGuestsInput}
                min={1}
                max={80}
                onChange={(v) => updateBookingDraft({ totalGuestsInput: v })}
              />
            )}

            <Card className="p-4 space-y-2 bg-[#FAF8F2]">
              <div className="flex justify-between text-[13px]">
                <span className="text-[#52665C]">Total Attendance</span>
                <span className="font-semibold text-[#172B22]">
                  {pricing.totalAttendance} guests
                </span>
              </div>
              {pricing.additionalChildrenCost > 0 && (
                <div className="flex justify-between text-[13px]">
                  <span className="text-[#52665C]">
                    Additional Children ({pricing.additionalChildrenCount})
                  </span>
                  <span className="font-medium text-[#172B22]">
                    {formatCurrency(pricing.additionalChildrenCost)}
                  </span>
                </div>
              )}
              {pricing.additionalAdultsCost > 0 && (
                <div className="flex justify-between text-[13px]">
                  <span className="text-[#52665C]">
                    Additional Adults ({pricing.additionalAdultsCount})
                  </span>
                  <span className="font-medium text-[#172B22]">
                    {formatCurrency(pricing.additionalAdultsCost)}
                  </span>
                </div>
              )}
              {pricing.additionalGuestsCost > 0 && (
                <div className="flex justify-between text-[13px]">
                  <span className="text-[#52665C]">
                    Additional Guests ({pricing.additionalGuestsCount})
                  </span>
                  <span className="font-medium text-[#172B22]">
                    {formatCurrency(pricing.additionalGuestsCost)}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-[#E5E0D5] pt-2 text-[14px] font-bold text-[#1E4D3B]">
                <span>Estimated Subtotal</span>
                <span>{formatCurrency(pricing.subtotal)}</span>
              </div>
            </Card>
          </div>
        )}

        {/* STEP 2: PICK YOUR BARN */}
        {step === 2 && (
          <div className="space-y-3">
            <div>
              <h2 className="text-[16px] font-semibold text-[#172B22]">
                {pkg.requiresBarnSelection ? 'Pick Your Barn' : 'Assigned Party Venue'}
              </h2>
              <p className="text-[12px] text-[#52665C]">
                {pkg.requiresBarnSelection
                  ? 'Select an eligible barn for your celebration. Demo barn names shown until website dropdown values are confirmed.'
                  : 'This package includes an assigned private air-conditioned venue.'}
              </p>
            </div>

            {eligibleBarns.map((barn) => {
              const selected = barn.id === selectedBarn.id
              const fitsCapacity = pricing.totalAttendance <= barn.capacity
              const availableOnCurrentDate = isBarnDateAvailable(barn.id, draft.dateISO)
              return (
                <Card
                  key={barn.id}
                  onClick={() => {
                    if (pkg.requiresBarnSelection) {
                      updateBookingDraft({ barnId: barn.id })
                    }
                  }}
                  className={cn(
                    'overflow-hidden p-0',
                    selected ? 'border-2 border-[#1E4D3B]' : ''
                  )}
                >
                  <img
                    src={barn.image}
                    alt={barn.name}
                    className="h-32 w-full object-cover bg-[#EAF2EE]"
                  />
                  <div className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-[15px] font-semibold text-[#172B22]">
                          {barn.name}
                        </h3>
                        <p className="text-[12px] text-[#52665C]">
                          {barn.seatingType} • Capacity {barn.capacity} •{' '}
                          {barn.airConditioned ? 'Air-Conditioned' : 'Open-air'}
                        </p>
                      </div>
                      {selected && (
                        <Badge tone="primary">
                          <Check className="h-3 w-3" /> Selected
                        </Badge>
                      )}
                    </div>
                    <p className="text-[12px] text-[#52665C]">{barn.description}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {barn.amenities.map((am) => (
                        <span
                          key={am}
                          className="rounded-lg bg-[#FAF8F2] border border-[#EFECE4] px-2 py-0.5 text-[11px] text-[#52665C]"
                        >
                          {am}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between pt-1 text-[12px]">
                      <span
                        className={cn(
                          'font-medium',
                          !fitsCapacity
                            ? 'text-[#B42318]'
                            : availableOnCurrentDate
                              ? 'text-[#1F7A4C]'
                              : 'text-[#9A6700]'
                        )}
                      >
                        {!fitsCapacity
                          ? `Exceeds capacity (${barn.capacity} max)`
                          : availableOnCurrentDate
                            ? `Available on ${draft.dateISO}`
                            : `Booked on ${draft.dateISO} (pick another date)`}
                      </span>
                      <span className="font-semibold text-[#172B22]">
                        {barn.additionalCharge === 0
                          ? 'Included'
                          : `+${formatCurrency(barn.additionalCharge)}`}
                      </span>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        )}

        {/* STEP 3: DATE & TIME */}
        {step === 3 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-[16px] font-semibold text-[#172B22]">
                Select Date & Time
              </h2>
              <p className="text-[12px] text-[#52665C]">
                Showing availability for {selectedBarn.name} (America/New_York)
              </p>
            </div>

            <Card className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() =>
                    setCalendarMonth((prev) =>
                      prev.month === 0
                        ? { year: prev.year - 1, month: 11 }
                        : { year: prev.year, month: prev.month - 1 }
                    )
                  }
                  aria-label="Previous month"
                  className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#FAF8F2] cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-[14px] font-semibold text-[#172B22]">
                  {monthLabel}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setCalendarMonth((prev) =>
                      prev.month === 11
                        ? { year: prev.year + 1, month: 0 }
                        : { year: prev.year, month: prev.month + 1 }
                    )
                  }
                  aria-label="Next month"
                  className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#FAF8F2] cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-[#6E8076]">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                  <span key={d} className="py-1">
                    {d}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((cell, idx) => {
                  if (!cell) return <div key={`empty-${idx}`} />
                  const selected = cell.iso === draft.dateISO
                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      disabled={cell.isPast || !cell.available}
                      onClick={() => updateBookingDraft({ dateISO: cell.iso })}
                      className={cn(
                        'h-10 rounded-xl text-[13px] font-medium transition-colors cursor-pointer tabular-nums',
                        selected
                          ? 'bg-[#1E4D3B] text-white font-semibold'
                          : cell.isPast || !cell.available
                            ? 'text-[#B8B2A6] bg-[#FAF8F2] line-through cursor-not-allowed'
                            : 'text-[#172B22] hover:bg-[#EAF2EE]'
                      )}
                    >
                      {cell.day}
                    </button>
                  )
                })}
              </div>
              <p className="text-[11px] text-[#52665C]">
                Selected: <strong>{formatShortDate(draft.dateISO)}</strong> • Duration:{' '}
                <strong>{pkg.durationLabel}</strong>
              </p>
            </Card>

            <div className="space-y-2">
              <p className="text-[13px] font-semibold text-[#172B22]">
                Select Time Slot (Demo Configurable)
              </p>
              {DEFAULT_TIME_SLOTS.map((slot) => {
                const active = draft.timeSlot === slot
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => updateBookingDraft({ timeSlot: slot })}
                    className={cn(
                      'w-full min-h-[44px] flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-[13px] cursor-pointer',
                      active
                        ? 'border-[#1E4D3B] bg-[#EAF2EE] font-semibold text-[#1E4D3B]'
                        : 'border-[#E5E0D5] bg-white text-[#172B22]'
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      {slot}
                    </span>
                    {active && <Check className="h-4 w-4" />}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* STEP 4: ADD-ONS */}
        {step === 4 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-[16px] font-semibold text-[#172B22]">
                Package Add-ons
              </h2>
              <p className="text-[12px] text-[#52665C]">
                Add-ons adjust automatically based on your selected package.
              </p>
            </div>

            {pkg.optionalFlowerPickingPrice !== null ? (
              <div className="space-y-3">
                <GuestStepper
                  label="Sunflower & Zinnia Pickers"
                  subtitle={`$${pkg.optionalFlowerPickingPrice} per picker • Max ${pricing.totalAttendance} (total attendance)`}
                  value={draft.flowerPickersCount}
                  min={0}
                  max={pricing.totalAttendance}
                  onChange={(v) => updateBookingDraft({ flowerPickersCount: v })}
                />
                <Card className="p-3.5 bg-[#FEF6DF]/60 border-[#F3DC96] flex items-center justify-between text-[13px]">
                  <span className="flex items-center gap-2 text-[#172B22]">
                    <Flower2 className="h-4 w-4 text-[#8B5E00]" />
                    Flower picking add-on
                  </span>
                  <span className="font-bold text-[#172B22]">
                    {formatCurrency(pricing.flowerPickingCost)}
                  </span>
                </Card>
              </div>
            ) : pkg.flowerPickingIncluded ? (
              <Card className="p-4 border-[#CBEAD9] bg-[#E7F5EE] flex items-start gap-2.5">
                <CheckCircle2 className="h-5 w-5 text-[#1F7A4C] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[14px] font-semibold text-[#172B22]">
                    Flower Picking & Picker’s Cup Included
                  </p>
                  <p className="mt-0.5 text-[12px] text-[#52665C]">
                    Already included in {pkg.name} — no additional charge!
                  </p>
                </div>
              </Card>
            ) : (
              <Card className="p-4 bg-[#FAF8F2] flex items-start gap-2.5">
                <AlertCircle className="h-5 w-5 text-[#52665C] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[14px] font-semibold text-[#172B22]">
                    No Extra Add-ons Available
                  </p>
                  <p className="mt-0.5 text-[12px] text-[#52665C]">
                    Flower picking is excluded from {pkg.name}. Everything else in your package is ready!
                  </p>
                </div>
              </Card>
            )}
          </div>
        )}

        {/* STEP 5: CUSTOMER & EVENT DETAILS */}
        {step === 5 && (
          <div className="space-y-3.5">
            <div>
              <h2 className="text-[16px] font-semibold text-[#172B22]">
                Customer & Event Details
              </h2>
              <p className="text-[12px] text-[#52665C]">
                Prefilled from your profile. Update any details for this event.
              </p>
            </div>

            <Input
              label="Event Name *"
              placeholder="e.g., Leo's 8th Birthday"
              value={draft.eventName}
              error={detailsErrors.eventName}
              onChange={(e) => updateBookingDraft({ eventName: e.target.value })}
            />
            <Input
              label="Celebrant Name (Optional)"
              placeholder="Name of guest of honor"
              value={draft.celebrantName}
              onChange={(e) => updateBookingDraft({ celebrantName: e.target.value })}
            />
            <Input
              label="Full Name *"
              value={draft.customerName}
              error={detailsErrors.customerName}
              onChange={(e) => updateBookingDraft({ customerName: e.target.value })}
            />
            <Input
              label="Email Address *"
              type="email"
              value={draft.customerEmail}
              error={detailsErrors.customerEmail}
              onChange={(e) => updateBookingDraft({ customerEmail: e.target.value })}
            />
            <Input
              label="Phone Number *"
              type="tel"
              value={draft.customerPhone}
              error={detailsErrors.customerPhone}
              onChange={(e) => updateBookingDraft({ customerPhone: e.target.value })}
            />
            <Textarea
              label="Special Requirements / Notes"
              placeholder="Allergies, seating notes, or setup questions..."
              value={draft.specialRequirements}
              onChange={(e) => updateBookingDraft({ specialRequirements: e.target.value })}
            />
          </div>
        )}

        {/* STEP 6: REVIEW */}
        {step === 6 && (
          <div className="space-y-3">
            <h2 className="text-[16px] font-semibold text-[#172B22]">
              Review Reservation
            </h2>

            <ReviewRow
              title="Package"
              value={pkg.name}
              sub={pkg.seatingLabel}
              onEdit={() => setStep(0)}
            />
            <ReviewRow
              title="Guests"
              value={`${pricing.totalAttendance} total guests`}
              sub={
                pkg.pricingMode === 'total-guests'
                  ? `Base ${pkg.includedTotalGuests} + ${pricing.additionalGuestsCount} extra`
                  : `${draft.childrenCount} children • ${draft.adultsCount} adults`
              }
              onEdit={() => setStep(1)}
            />
            <ReviewRow
              title="Barn"
              value={selectedBarn.name}
              sub={`${selectedBarn.seatingType} • Capacity ${selectedBarn.capacity}`}
              onEdit={() => setStep(2)}
            />
            <ReviewRow
              title="Date & Time"
              value={formatShortDate(draft.dateISO)}
              sub={`${draft.timeSlot} • ${pkg.durationLabel}`}
              onEdit={() => setStep(3)}
            />
            <ReviewRow
              title="Add-ons"
              value={
                pricing.flowerPickersCount > 0
                  ? `${pricing.flowerPickersCount} flower pickers (${formatCurrency(pricing.flowerPickingCost)})`
                  : pkg.flowerPickingIncluded
                    ? "Flower picking & picker's cup included"
                    : 'No add-ons selected'
              }
              onEdit={() => setStep(4)}
            />
            <ReviewRow
              title="Event & Contact"
              value={draft.eventName || 'Farm Celebration'}
              sub={`${draft.customerName} • ${draft.customerPhone}`}
              onEdit={() => setStep(5)}
            />

            <Card className="p-4 space-y-2 bg-white">
              <h3 className="text-[14px] font-semibold text-[#172B22]">
                Price Breakdown
              </h3>
              <div className="space-y-1.5 text-[13px]">
                <div className="flex justify-between">
                  <span className="text-[#52665C]">Base Package</span>
                  <span className="tabular-nums">{formatCurrency(pricing.basePrice)}</span>
                </div>
                {pricing.additionalChildrenCost > 0 && (
                  <div className="flex justify-between">
                    <span className="text-[#52665C]">
                      Extra Children ({pricing.additionalChildrenCount})
                    </span>
                    <span className="tabular-nums">
                      {formatCurrency(pricing.additionalChildrenCost)}
                    </span>
                  </div>
                )}
                {pricing.additionalAdultsCost > 0 && (
                  <div className="flex justify-between">
                    <span className="text-[#52665C]">
                      Extra Adults ({pricing.additionalAdultsCount})
                    </span>
                    <span className="tabular-nums">
                      {formatCurrency(pricing.additionalAdultsCost)}
                    </span>
                  </div>
                )}
                {pricing.additionalGuestsCost > 0 && (
                  <div className="flex justify-between">
                    <span className="text-[#52665C]">
                      Extra Guests ({pricing.additionalGuestsCount})
                    </span>
                    <span className="tabular-nums">
                      {formatCurrency(pricing.additionalGuestsCost)}
                    </span>
                  </div>
                )}
                {pricing.flowerPickingCost > 0 && (
                  <div className="flex justify-between">
                    <span className="text-[#52665C]">
                      Flower Picking ({pricing.flowerPickersCount})
                    </span>
                    <span className="tabular-nums">
                      {formatCurrency(pricing.flowerPickingCost)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[#EFECE4] pt-2 font-bold text-[#172B22]">
                  <span>Total Amount</span>
                  <span className="tabular-nums">{formatCurrency(pricing.totalAmount)}</span>
                </div>
                <div className="flex justify-between text-[#1E4D3B] font-semibold">
                  <span>Deposit Due Now (50% Demo)</span>
                  <span className="tabular-nums">{formatCurrency(pricing.depositAmount)}</span>
                </div>
                <div className="flex justify-between text-[12px] text-[#52665C]">
                  <span>Remaining Balance</span>
                  <span className="tabular-nums">
                    {formatCurrency(pricing.remainingBalance)}
                  </span>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* STEP 7: SIMULATED DEPOSIT PAYMENT */}
        {step === 7 && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#F5DFAA] bg-[#FEF5E1] p-3.5 flex gap-2.5">
              <ShieldCheck className="h-5 w-5 text-[#9A6700] shrink-0 mt-0.5" />
              <div className="text-[12px] text-[#7A5200]">
                <p className="font-semibold">Simulated Demo Checkout</p>
                <p className="mt-0.5">{DEMO_CHECKOUT_CONFIG.depositNotice}</p>
              </div>
            </div>

            <Card className="p-4 space-y-2">
              <p className="text-[12px] text-[#52665C]">Deposit Due Today</p>
              <p className="text-[26px] font-bold text-[#1E4D3B] tabular-nums">
                {formatCurrency(pricing.depositAmount)}
              </p>
              <p className="text-[12px] text-[#52665C]">
                Total: {formatCurrency(pricing.totalAmount)} • Remaining:{' '}
                {formatCurrency(pricing.remainingBalance)}
              </p>
            </Card>

            <div className="space-y-2">
              <p className="text-[13px] font-semibold text-[#172B22]">
                Select Demo Payment Method
              </p>
              {[
                'Demo Card (Visa •••• 4242)',
                'Demo Apple Pay (Simulated)',
                'Demo Pay-at-Farm Request',
              ].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPaymentMethod(m)}
                  className={cn(
                    'w-full min-h-[44px] flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-[13px] cursor-pointer',
                    paymentMethod === m
                      ? 'border-[#1E4D3B] bg-[#EAF2EE] font-semibold text-[#1E4D3B]'
                      : 'border-[#E5E0D5] bg-white text-[#172B22]'
                  )}
                >
                  <span className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4" />
                    {m}
                  </span>
                  {paymentMethod === m && <Check className="h-4 w-4" />}
                </button>
              ))}
            </div>

            {paymentState === 'failed' && paymentError && (
              <Card className="border-[#F5CCC9] bg-[#FEF0EF] p-3.5 space-y-2">
                <p className="text-[13px] font-semibold text-[#B42318]">
                  Payment Failed (Simulated)
                </p>
                <p className="text-[12px] text-[#7A1C14]">{paymentError}</p>
              </Card>
            )}

            <div className="space-y-2 pt-1">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                loading={paymentState === 'processing'}
                onClick={() => handleSimulatePayment('success')}
              >
                <Lock className="h-4 w-4" />
                {paymentState === 'failed'
                  ? 'Retry Demo Deposit Payment'
                  : `Pay ${formatCurrency(pricing.depositAmount)} Demo Deposit`}
              </Button>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={paymentState === 'processing'}
                  onClick={() => handleSimulatePayment('failed')}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Simulate Failure
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={paymentState === 'processing'}
                  onClick={() => handleSimulatePayment('pending')}
                >
                  Simulate Pending
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 8: CONFIRMATION */}
        {step === 8 && confirmedBooking && (
          <div className="space-y-4">
            <Card className="p-5 text-center space-y-2 border-[#CBEAD9] bg-[#E7F5EE]/60">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#1F7A4C] text-white">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h2 className="text-[19px] font-bold text-[#172B22]">
                {confirmedBooking.bookingStatus === 'Confirmed'
                  ? 'Party Reserved!'
                  : 'Reservation Saved (Pending)'}
              </h2>
              <p className="text-[13px] text-[#52665C]">
                Reference:{' '}
                <strong className="text-[#172B22]">{confirmedBooking.reference}</strong>
              </p>
            </Card>

            <Card className="p-4 space-y-2.5 text-[13px]">
              <h3 className="text-[14px] font-semibold text-[#172B22]">
                Digital Receipt & Summary
              </h3>
              <div className="flex justify-between">
                <span className="text-[#52665C]">Event</span>
                <span className="font-medium text-[#172B22]">
                  {confirmedBooking.eventName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52665C]">Package</span>
                <span className="font-medium text-[#172B22]">
                  {confirmedBooking.packageName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52665C]">Barn</span>
                <span className="font-medium text-[#172B22]">
                  {confirmedBooking.barnName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52665C]">Date & Time</span>
                <span className="font-medium text-[#172B22]">
                  {formatShortDate(confirmedBooking.dateISO)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52665C]">Guests</span>
                <span className="font-medium text-[#172B22]">
                  {confirmedBooking.totalGuests}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#EFECE4] pt-2">
                <span className="text-[#52665C]">Demo Deposit Paid</span>
                <span className="font-bold text-[#1F7A4C] tabular-nums">
                  {formatCurrency(confirmedBooking.pricing.depositAmount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52665C]">Remaining Balance</span>
                <span className="font-semibold text-[#172B22] tabular-nums">
                  {formatCurrency(confirmedBooking.pricing.remainingBalance)}
                </span>
              </div>
            </Card>

            <div className="space-y-2">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                onClick={() => navigate(`/bookings/${confirmedBooking.id}`)}
              >
                <Calendar className="h-4 w-4" />
                View Booking
              </Button>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" size="md" onClick={handleAddToCalendar}>
                  <CalendarPlus className="h-4 w-4" />
                  Add to Calendar
                </Button>
                <Button variant="secondary" size="md" onClick={() => navigate('/')}>
                  Return Home
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  )
}

function GuestStepper({
  label,
  subtitle,
  value,
  min,
  max,
  onChange,
}: {
  label: string
  subtitle: string
  value: number
  min: number
  max: number
  onChange: (val: number) => void
}) {
  return (
    <Card className="p-4 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[14px] font-semibold text-[#172B22]">{label}</p>
        <p className="text-[12px] text-[#52665C]">{subtitle}</p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label={`Decrease ${label}`}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#DDD6C8] bg-[#FAF8F2] text-[#172B22] disabled:opacity-40 cursor-pointer"
        >
          <Minus className="h-4 w-4" />
        </button>
        <span className="w-8 text-center text-[16px] font-bold text-[#172B22] tabular-nums">
          {value}
        </span>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label={`Increase ${label}`}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#DDD6C8] bg-[#FAF8F2] text-[#172B22] disabled:opacity-40 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </Card>
  )
}

function ReviewRow({
  title,
  value,
  sub,
  onEdit,
}: {
  title: string
  value: string
  sub?: string
  onEdit: () => void
}) {
  return (
    <Card className="p-3.5 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#52665C]">
          {title}
        </p>
        <p className="mt-0.5 text-[14px] font-semibold text-[#172B22]">{value}</p>
        {sub && <p className="text-[12px] text-[#52665C]">{sub}</p>}
      </div>
      <button
        type="button"
        onClick={onEdit}
        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2 text-[12px] font-medium text-[#1E4D3B] hover:bg-[#EAF2EE] cursor-pointer shrink-0"
      >
        <Edit3 className="h-3.5 w-3.5" />
        Edit
      </button>
    </Card>
  )
}
