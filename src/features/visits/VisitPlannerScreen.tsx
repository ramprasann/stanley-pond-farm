import { useState } from 'react'
import { Calendar, Clock, Info, MapPin, Minus, Plus, Sun } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { AppHeader } from '@/components/navigation/AppHeader'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge, Card } from '@/components/ui/Primitives'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { useApp } from '@/context/AppContext'
import { useOverlay } from '@/context/OverlayContext'
import { FARM_INFO } from '@/data/farmData'
import { formatCurrency, formatShortDate } from '@/utils/format'

export function VisitPlannerScreen() {
  const { state, saveVisitPlan } = useApp()
  const { showToast } = useOverlay()

  const [visitType, setVisitType] = useState<'weekend-fun-zone' | 'weekday-u-pick'>(
    'weekend-fun-zone'
  )
  const [dateISO, setDateISO] = useState('2027-01-09')
  const [adultsAndKidsOver2, setAdultsAndKidsOver2] = useState(2)
  const [children2AndUnder, setChildren2AndUnder] = useState(1)
  const [notes, setNotes] = useState('')

  const estimatedAdmission =
    visitType === 'weekend-fun-zone'
      ? adultsAndKidsOver2 * FARM_INFO.admission.weekendPrice
      : adultsAndKidsOver2 * FARM_INFO.admission.weekdayUPickPrice

  const handleSavePlan = () => {
    saveVisitPlan({
      visitType,
      dateISO,
      adultsAndKidsOver2,
      children2AndUnder,
      estimatedAdmission,
      notes: notes.trim() || undefined,
    })
    showToast(
      'Visit plan saved',
      'success',
      'General admission is paid at the farm unless online ticketing is confirmed.'
    )
  }

  return (
    <AppShell
      hideBottomNav
      header={
        <AppHeader
          title="Plan a Farm Visit"
          subtitle="General admission & U-Pick planner"
          showBack
        />
      }
    >
      <div className="space-y-4 px-4 py-4 pb-8 animate-screen-enter">
        <SegmentedControl
          value={visitType}
          onChange={setVisitType}
          options={[
            { value: 'weekend-fun-zone', label: 'Weekend Fun Zone' },
            { value: 'weekday-u-pick', label: 'Weekday U-Pick' },
          ]}
        />

        {/* Hours & Rules Card */}
        <Card className="p-4 space-y-2 border-[#F3DC96] bg-[#FEF6DF]/55">
          <div className="flex items-center gap-2 text-[#8B5E00] font-semibold text-[14px]">
            <Sun className="h-4.5 w-4.5" />
            <span>
              {visitType === 'weekend-fun-zone'
                ? 'Weekend Fun Zone & U-Pick'
                : 'Weekday U-Pick Sunflowers'}
            </span>
          </div>
          {visitType === 'weekend-fun-zone' ? (
            <div className="space-y-1 text-[12px] text-[#52665C]">
              <p>
                <strong className="text-[#172B22]">Admission:</strong> $15 per person
                (children aged 2 and under are free)
              </p>
              <p>
                <strong className="text-[#172B22]">Saturday:</strong> 10:00 AM – 4:00 PM
              </p>
              <p>
                <strong className="text-[#172B22]">Sunday:</strong> 12:00 PM – 4:00 PM
              </p>
            </div>
          ) : (
            <div className="space-y-1 text-[12px] text-[#52665C]">
              <p>
                <strong className="text-[#172B22]">Admission:</strong> $15 per person
                (picker’s cup included)
              </p>
              <p>
                <strong className="text-[#172B22]">Tuesday & Thursday:</strong> 8:00 AM –
                10:00 AM
              </p>
            </div>
          )}
        </Card>

        {/* Visit Date */}
        <Input
          label="Planned Visit Date"
          type="date"
          value={dateISO}
          onChange={(e) => setDateISO(e.target.value)}
        />

        {/* Visitor Counts */}
        <Card className="p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-[14px] font-semibold text-[#172B22]">
              {visitType === 'weekend-fun-zone'
                ? 'Visitors (Ages 3+)'
                : 'U-Pick Visitors'}
            </p>
            <p className="text-[12px] text-[#52665C]">$15 per person</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAdultsAndKidsOver2((v) => Math.max(1, v - 1))}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#DDD6C8] bg-[#FAF8F2] cursor-pointer"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-8 text-center text-[15px] font-bold tabular-nums">
              {adultsAndKidsOver2}
            </span>
            <button
              type="button"
              onClick={() => setAdultsAndKidsOver2((v) => v + 1)}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#DDD6C8] bg-[#FAF8F2] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </Card>

        {visitType === 'weekend-fun-zone' && (
          <Card className="p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[14px] font-semibold text-[#172B22]">
                Children (Ages 2 & Under)
              </p>
              <p className="text-[12px] text-[#1F7A4C] font-medium">Free admission</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setChildren2AndUnder((v) => Math.max(0, v - 1))}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#DDD6C8] bg-[#FAF8F2] cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center text-[15px] font-bold tabular-nums">
                {children2AndUnder}
              </span>
              <button
                type="button"
                onClick={() => setChildren2AndUnder((v) => v + 1)}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#DDD6C8] bg-[#FAF8F2] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </Card>
        )}

        <Input
          label="Visit Notes (Optional)"
          placeholder="e.g., Bringing towels for Splash Pad"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        {/* Estimate & Notice */}
        <Card className="p-4 space-y-2 bg-white">
          <div className="flex items-center justify-between">
            <span className="text-[13px] text-[#52665C]">Estimated Admission</span>
            <span className="text-[19px] font-bold text-[#1E4D3B] tabular-nums">
              {formatCurrency(estimatedAdmission)}
            </span>
          </div>
          <div className="flex items-start gap-2 rounded-xl bg-[#FAF8F2] p-2.5 text-[11px] text-[#52665C]">
            <Info className="h-4 w-4 text-[#1E4D3B] shrink-0 mt-0.5" />
            <span>
              This is a visit-planning estimate, not a paid online admission ticket. Pay upon arrival at the farm.
            </span>
          </div>
          <Button variant="primary" size="lg" fullWidth onClick={handleSavePlan}>
            Save Visit Plan
          </Button>
        </Card>

        {/* Directions */}
        <Card className="p-4 space-y-2">
          <p className="text-[13px] font-semibold text-[#172B22]">
            Directions & Parking
          </p>
          <p className="flex items-start gap-2 text-[12px] text-[#52665C]">
            <MapPin className="h-4 w-4 text-[#1E4D3B] shrink-0 mt-0.5" />
            <span>{FARM_INFO.address}</span>
          </p>
          <p className="flex items-start gap-2 text-[12px] text-[#52665C]">
            <Clock className="h-4 w-4 text-[#1E4D3B] shrink-0 mt-0.5" />
            <span>Arrive 10–15 minutes early; bring towels for Splash Pad and own bait/tackle for fishing.</span>
          </p>
        </Card>

        {/* Saved Visit Plans */}
        {state.visitPlans.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-[14px] font-semibold text-[#172B22]">
              Saved Visit Plans
            </h2>
            {state.visitPlans.map((vp) => (
              <Card key={vp.id} className="p-3.5 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge tone="primary">
                      {vp.visitType === 'weekend-fun-zone'
                        ? 'Weekend Fun Zone'
                        : 'Weekday U-Pick'}
                    </Badge>
                  </div>
                  <p className="mt-1 text-[13px] font-medium text-[#172B22] flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#1E4D3B]" />
                    {formatShortDate(vp.dateISO)} • {vp.adultsAndKidsOver2} visitors
                  </p>
                </div>
                <span className="text-[14px] font-bold text-[#1E4D3B] tabular-nums">
                  {formatCurrency(vp.estimatedAdmission)}
                </span>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  )
}
