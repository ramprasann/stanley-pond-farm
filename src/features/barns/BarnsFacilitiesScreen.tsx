import { useState } from 'react'
import { CheckCircle2, Warehouse } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { AppHeader } from '@/components/navigation/AppHeader'
import { Button } from '@/components/ui/Button'
import { Badge, Card } from '@/components/ui/Primitives'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { BARN_VENUES, FARM_FACILITIES } from '@/data/farmData'

export function BarnsFacilitiesScreen() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<'venues' | 'facilities'>('venues')

  return (
    <AppShell
      hideBottomNav
      header={
        <AppHeader
          title="Barns & Facilities"
          subtitle="Party venues vs recreational farm spaces"
          showBack
        />
      }
    >
      <div className="space-y-4 px-4 py-4 pb-8 animate-screen-enter">
        <SegmentedControl
          value={tab}
          onChange={setTab}
          options={[
            { value: 'venues', label: 'Party Venues' },
            { value: 'facilities', label: 'All Facilities' },
          ]}
        />

        {tab === 'venues' ? (
          <div className="space-y-3">
            <p className="text-[12px] text-[#52665C]">
              Bookable party venues. Demo barn names and capacities are shown until website dropdown values are confirmed.
            </p>
            {BARN_VENUES.map((barn) => (
              <Card key={barn.id} className="overflow-hidden p-0">
                <img
                  src={barn.image}
                  alt={barn.name}
                  className="h-36 w-full object-cover bg-[#EAF2EE]"
                />
                <div className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Badge tone="primary">Bookable Party Venue</Badge>
                      <h2 className="mt-1.5 text-[15px] font-semibold text-[#172B22]">
                        {barn.name}
                      </h2>
                    </div>
                    <Badge tone={barn.airConditioned ? 'success' : 'neutral'}>
                      {barn.airConditioned ? 'Air-Conditioned' : 'Outdoor Covered'}
                    </Badge>
                  </div>
                  <p className="text-[12px] text-[#52665C]">{barn.description}</p>
                  <p className="text-[12px] font-medium text-[#172B22]">
                    Capacity: up to {barn.capacity} guests
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {barn.amenities.map((a) => (
                      <span
                        key={a}
                        className="rounded-lg border border-[#EFECE4] bg-[#FAF8F2] px-2 py-0.5 text-[11px] text-[#52665C]"
                      >
                        {a}
                      </span>
                    ))}
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    fullWidth
                    onClick={() => navigate('/book/party')}
                    className="mt-2"
                  >
                    <Warehouse className="h-3.5 w-3.5" />
                    Book with This Barn
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-[12px] text-[#52665C]">
              Recreational activity barns and natural farm areas are distinct from reservable party seating venues.
            </p>
            {FARM_FACILITIES.map((fac) => (
              <Card key={fac.id} className="overflow-hidden p-0">
                <img
                  src={fac.image}
                  alt={fac.name}
                  className="h-32 w-full object-cover bg-[#EAF2EE]"
                />
                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[15px] font-semibold text-[#172B22]">
                      {fac.name}
                    </h2>
                    <Badge tone={fac.isBookablePartyVenue ? 'primary' : 'neutral'}>
                      {fac.isBookablePartyVenue ? 'Party Venue' : 'Recreation Area'}
                    </Badge>
                  </div>
                  <p className="text-[12px] text-[#52665C]">{fac.description}</p>
                  <div className="space-y-1 pt-1">
                    {fac.eligiblePackages.map((ep) => (
                      <p
                        key={ep}
                        className="flex items-center gap-1.5 text-[12px] text-[#1E4D3B]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        <span>{ep}</span>
                      </p>
                    ))}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  )
}
