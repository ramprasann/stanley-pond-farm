import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Calendar, CheckCircle2, Info, MessageSquare } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { AppHeader } from '@/components/navigation/AppHeader'
import { Button } from '@/components/ui/Button'
import { Input, Textarea } from '@/components/ui/Input'
import { Badge, Card } from '@/components/ui/Primitives'
import { useApp } from '@/context/AppContext'
import { useOverlay } from '@/context/OverlayContext'
import { BARN_VENUES } from '@/data/farmData'
import { formatShortDate } from '@/utils/format'

const EVENT_TYPES = [
  'Weddings',
  'Baby showers',
  'Engagement parties',
  'Corporate events',
  'Family gatherings',
  'School groups',
  'Field trips',
  'Other celebrations',
]

const enquirySchema = z.object({
  eventType: z.string().min(1, 'Select event type'),
  preferredDateISO: z.string().min(1, 'Preferred date is required'),
  estimatedGuests: z.number().min(1, 'Enter estimated guests'),
  venuePreference: z.string().min(1, 'Select a venue preference'),
  customerName: z.string().min(2, 'Full name is required'),
  customerEmail: z.string().email('Valid email is required'),
  customerPhone: z.string().min(7, 'Phone number is required'),
  specialRequirements: z.string().optional(),
})

export function SpecialEnquiryScreen() {
  const { state, submitEnquiry } = useApp()
  const { showToast } = useOverlay()
  const [lastRef, setLastRef] = useState<string | null>(null)

  const form = useForm<z.infer<typeof enquirySchema>>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      eventType: 'Weddings',
      preferredDateISO: '2027-02-14',
      estimatedGuests: 60,
      venuePreference: 'Private Air-Conditioned Red Barn',
      customerName: state.customer.isGuest ? '' : state.customer.fullName,
      customerEmail: state.customer.isGuest ? '' : state.customer.email,
      customerPhone: state.customer.isGuest ? '' : state.customer.phone,
      specialRequirements: '',
    },
  })

  const onSubmit = (data: z.infer<typeof enquirySchema>) => {
    const created = submitEnquiry(data)
    setLastRef(created.reference)
    showToast('Enquiry submitted', 'success', `Reference: ${created.reference}`)
  }

  return (
    <AppShell
      hideBottomNav
      header={
        <AppHeader
          title="Special Event Enquiry"
          subtitle="Weddings, school trips, corporate & group events"
          showBack
        />
      }
    >
      <div className="space-y-4 px-4 py-4 pb-8 animate-screen-enter">
        {lastRef && (
          <Card className="border-[#CBEAD9] bg-[#E7F5EE] p-4 space-y-1">
            <div className="flex items-center gap-2 text-[#1F7A4C] font-semibold text-[14px]">
              <CheckCircle2 className="h-4.5 w-4.5" />
              <span>Enquiry Submitted ({lastRef})</span>
            </div>
            <p className="text-[12px] text-[#172B22]">
              Shawn & our farm events team will follow up with custom availability and pricing.
            </p>
          </Card>
        )}

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3.5">
          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-[#172B22]">
              Event Type
            </label>
            <select
              {...form.register('eventType')}
              className="w-full min-h-[44px] rounded-xl border border-[#DDD6C8] bg-white px-3.5 text-[14px] text-[#172B22]"
            >
              {EVENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Preferred Date"
            type="date"
            error={form.formState.errors.preferredDateISO?.message}
            {...form.register('preferredDateISO')}
          />

          <Input
            label="Estimated Guests"
            type="number"
            min={1}
            error={form.formState.errors.estimatedGuests?.message}
            {...form.register('estimatedGuests', { valueAsNumber: true })}
          />

          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-[#172B22]">
              Venue Preference
            </label>
            <select
              {...form.register('venuePreference')}
              className="w-full min-h-[44px] rounded-xl border border-[#DDD6C8] bg-white px-3.5 text-[14px] text-[#172B22]"
            >
              {BARN_VENUES.map((b) => (
                <option key={b.id} value={b.name}>
                  {b.name}
                </option>
              ))}
              <option value="Full Farm Grounds / Flexible">
                Full Farm Grounds / Flexible
              </option>
            </select>
          </div>

          <Input
            label="Full Name"
            error={form.formState.errors.customerName?.message}
            {...form.register('customerName')}
          />
          <Input
            label="Email Address"
            type="email"
            error={form.formState.errors.customerEmail?.message}
            {...form.register('customerEmail')}
          />
          <Input
            label="Phone Number"
            type="tel"
            error={form.formState.errors.customerPhone?.message}
            {...form.register('customerPhone')}
          />
          <Textarea
            label="Special Requirements"
            placeholder="Share event vision, catering, or schedule notes..."
            {...form.register('specialRequirements')}
          />

          <Button type="submit" variant="primary" size="lg" fullWidth>
            Submit Event Enquiry
          </Button>
        </form>

        {state.enquiries.length > 0 && (
          <div className="space-y-2.5 pt-2">
            <h2 className="text-[14px] font-semibold text-[#172B22]">
              Your Submitted Enquiries
            </h2>
            {state.enquiries.map((enq) => (
              <Card key={enq.id} className="p-3.5 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-[#1E4D3B]">
                    {enq.reference}
                  </span>
                  <Badge tone="primary">{enq.status}</Badge>
                </div>
                <p className="text-[14px] font-semibold text-[#172B22]">
                  {enq.eventType} • {enq.estimatedGuests} guests
                </p>
                <p className="text-[12px] text-[#52665C]">
                  {formatShortDate(enq.preferredDateISO)} • {enq.venuePreference}
                </p>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  )
}

const consultSchema = z.object({
  preferredDateISO: z.string().min(1, 'Preferred date is required'),
  preferredTimeSlot: z.string().min(1, 'Select preferred time'),
  eventType: z.string().min(1, 'Select event type'),
  estimatedAttendance: z.number().min(1, 'Enter estimated attendance'),
  customerName: z.string().min(2, 'Name is required'),
  customerEmail: z.string().email('Valid email is required'),
  customerPhone: z.string().min(7, 'Phone is required'),
  discussionNotes: z.string().optional(),
})

export function ConsultationScreen() {
  const { state, submitConsultation } = useApp()
  const { showToast } = useOverlay()
  const [lastRef, setLastRef] = useState<string | null>(null)

  const form = useForm<z.infer<typeof consultSchema>>({
    resolver: zodResolver(consultSchema),
    defaultValues: {
      preferredDateISO: '2027-01-12',
      preferredTimeSlot: '10:00 AM – 10:20 AM (Requested)',
      eventType: "Kids' Birthday Party",
      estimatedAttendance: 25,
      customerName: state.customer.isGuest ? '' : state.customer.fullName,
      customerEmail: state.customer.isGuest ? '' : state.customer.email,
      customerPhone: state.customer.isGuest ? '' : state.customer.phone,
      discussionNotes: '',
    },
  })

  const onSubmit = (data: z.infer<typeof consultSchema>) => {
    const created = submitConsultation(data)
    setLastRef(created.reference)
    showToast(
      'Consultation requested',
      'success',
      `Reference: ${created.reference}`
    )
  }

  return (
    <AppShell
      hideBottomNav
      header={
        <AppHeader
          title="Free 20-Min Consultation"
          subtitle="Party-planning call request"
          showBack
        />
      }
    >
      <div className="space-y-4 px-4 py-4 pb-8 animate-screen-enter">
        <Card className="border-[#C8DDD2] bg-[#EAF2EE]/55 p-3.5 flex gap-2.5">
          <Info className="h-4.5 w-4.5 text-[#1E4D3B] shrink-0 mt-0.5" />
          <p className="text-[12px] text-[#172B22]">
            Request a free 20-minute party-planning call. Requested time slots are confirmed by our team and do not represent live calendar availability.
          </p>
        </Card>

        {lastRef && (
          <Card className="border-[#CBEAD9] bg-[#E7F5EE] p-4 space-y-1">
            <div className="flex items-center gap-2 text-[#1F7A4C] font-semibold text-[14px]">
              <CheckCircle2 className="h-4.5 w-4.5" />
              <span>Consultation Requested ({lastRef})</span>
            </div>
            <p className="text-[12px] text-[#172B22]">
              We’ll reach out to confirm your 20-minute planning call.
            </p>
          </Card>
        )}

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3.5">
          <Input
            label="Preferred Date"
            type="date"
            error={form.formState.errors.preferredDateISO?.message}
            {...form.register('preferredDateISO')}
          />

          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-[#172B22]">
              Preferred Time Window
            </label>
            <select
              {...form.register('preferredTimeSlot')}
              className="w-full min-h-[44px] rounded-xl border border-[#DDD6C8] bg-white px-3.5 text-[14px] text-[#172B22]"
            >
              <option value="10:00 AM – 10:20 AM (Requested)">
                10:00 AM – 10:20 AM (Requested)
              </option>
              <option value="1:00 PM – 1:20 PM (Requested)">
                1:00 PM – 1:20 PM (Requested)
              </option>
              <option value="4:00 PM – 4:20 PM (Requested)">
                4:00 PM – 4:20 PM (Requested)
              </option>
            </select>
          </div>

          <Input
            label="Event Type"
            placeholder="Birthday, Red Barn Event, Reunion..."
            error={form.formState.errors.eventType?.message}
            {...form.register('eventType')}
          />

          <Input
            label="Estimated Attendance"
            type="number"
            min={1}
            error={form.formState.errors.estimatedAttendance?.message}
            {...form.register('estimatedAttendance', { valueAsNumber: true })}
          />

          <Input
            label="Full Name"
            error={form.formState.errors.customerName?.message}
            {...form.register('customerName')}
          />
          <Input
            label="Email Address"
            type="email"
            error={form.formState.errors.customerEmail?.message}
            {...form.register('customerEmail')}
          />
          <Input
            label="Phone Number"
            type="tel"
            error={form.formState.errors.customerPhone?.message}
            {...form.register('customerPhone')}
          />
          <Textarea
            label="Discussion Notes"
            placeholder="What would you like to discuss?"
            {...form.register('discussionNotes')}
          />

          <Button type="submit" variant="primary" size="lg" fullWidth>
            <MessageSquare className="h-4 w-4" />
            Request Free 20-Min Call
          </Button>
        </form>

        {state.consultations.length > 0 && (
          <div className="space-y-2.5 pt-2">
            <h2 className="text-[14px] font-semibold text-[#172B22]">
              Consultation History
            </h2>
            {state.consultations.map((con) => (
              <Card key={con.id} className="p-3.5 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-[#1E4D3B]">
                    {con.reference}
                  </span>
                  <Badge tone="sunflower">{con.status}</Badge>
                </div>
                <p className="text-[14px] font-semibold text-[#172B22]">
                  {con.eventType} ({con.estimatedAttendance} guests)
                </p>
                <p className="text-[12px] text-[#52665C] flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-[#1E4D3B]" />
                  {formatShortDate(con.preferredDateISO)} • {con.preferredTimeSlot}
                </p>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  )
}
