import {
  Bell,
  Calendar,
  Clock,
  Compass,
  MapPin,
  MessageSquare,
  PartyPopper,
  Sun,
  Users,
  Warehouse,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { Badge, Card, SectionHeader } from '@/components/ui/Primitives'
import { Button } from '@/components/ui/Button'
import { useApp } from '@/context/AppContext'
import { FARM_INFO, PARTY_PACKAGES } from '@/data/farmData'
import { formatCompactDate, formatCurrency } from '@/utils/format'

export function HomeScreen() {
  const navigate = useNavigate()
  const { state, unreadNotificationCount, startBookingForPackage } = useApp()

  const upcomingBooking = state.bookings.find(
    (b) => b.bookingStatus !== 'Completed' && b.bookingStatus !== 'Cancelled'
  )

  const highlightPackages = [
    PARTY_PACKAGES.find((p) => p.id === 'pkg-option-1')!,
    PARTY_PACKAGES.find((p) => p.id === 'pkg-adult-party')!,
    PARTY_PACKAGES.find((p) => p.id === 'pkg-red-barn-b')!,
  ]

  const quickActions = [
    {
      label: 'Book Party',
      icon: PartyPopper,
      bg: 'bg-[#EAF2EE] text-[#1E4D3B]',
      onClick: () => navigate('/book/party'),
    },
    {
      label: 'Farm Visit',
      icon: Sun,
      bg: 'bg-[#FEF6DF] text-[#8B5E00]',
      onClick: () => navigate('/visit'),
    },
    {
      label: 'Our Barns',
      icon: Warehouse,
      bg: 'bg-[#EAF2EE] text-[#1E4D3B]',
      onClick: () => navigate('/barns'),
    },
    {
      label: 'Consultation',
      icon: MessageSquare,
      bg: 'bg-[#F3EFE6] text-[#172B22]',
      onClick: () => navigate('/consultation'),
    },
  ]

  const experiences = [
    {
      title: 'Fun Zone',
      subtitle: '11 activities',
      image: 'https://www.stanleypondfarm.com/assets/about-jumping-pillow-B7gEIvWc.jpg',
      onClick: () => navigate('/activities'),
    },
    {
      title: 'U-Pick Flowers',
      subtitle: 'Sunflowers & cups',
      image: 'https://www.stanleypondfarm.com/assets/boy-sunflower-JYccQOQg.jpg',
      onClick: () => navigate('/u-pick'),
    },
    {
      title: 'Fishing',
      subtitle: '2 stocked ponds',
      image: 'https://www.stanleypondfarm.com/assets/fish-week-1-bt0arSkz.jpg',
      onClick: () => navigate('/fishing'),
    },
  ]

  return (
    <AppShell
      header={
        <header className="shrink-0 border-b border-[#E5E0D5] bg-white px-4 pt-[max(12px,env(safe-area-inset-top,0px))] pb-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="/favicon.png"
                alt="Stanley Pond Adventure Farm"
                className="h-9 w-auto shrink-0 object-contain"
              />
              <div className="min-w-0">
                <p className="truncate text-[14px] font-bold leading-tight text-[#172B22]">
                  Stanley Pond Farm
                </p>
                <p className="truncate text-[11px] text-[#52665C]">
                  Astatula, FL • Adventure Farm
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/notifications')}
              aria-label="Notifications"
              className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FAF8F2] text-[#172B22] hover:bg-[#F0ECE1] cursor-pointer"
            >
              <Bell className="h-[19px] w-[19px]" />
              {unreadNotificationCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#E6A817] px-1 text-[10px] font-bold text-[#172B22]">
                  {unreadNotificationCount}
                </span>
              )}
            </button>
          </div>
        </header>
      }
    >
      <div className="space-y-5 px-4 py-4 pb-6 animate-screen-enter">
        {/* Hero Banner: Kids Play & Adults Enjoy */}
        <div className="relative overflow-hidden rounded-2xl border border-[#E5E0D5] bg-[#1E4D3B]">
          <img
            src="https://www.stanleypondfarm.com/assets/hero-cow-train-Cjkq7quK.jpg"
            alt="Children and families enjoying the Cow Train at Stanley Pond Farm"
            className="h-44 w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#132920]/90 via-[#132920]/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-4 text-white">
            <span className="inline-flex items-center rounded-full bg-[#F4C430] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#172B22]">
              Family Farm & Parties
            </span>
            <h2 className="mt-1.5 text-[17px] font-bold leading-snug">
              Where Kids Play & Adults Enjoy Together
            </h2>
            <div className="mt-2.5 flex gap-2">
              <Button
                variant="sunflower"
                size="sm"
                onClick={() => navigate('/book/party')}
              >
                Book a Party
              </Button>
              <button
                type="button"
                onClick={() => navigate('/visit')}
                className="min-h-[36px] rounded-xl bg-white/15 px-3 text-[12px] font-semibold text-white backdrop-blur-[2px] hover:bg-white/25 cursor-pointer"
              >
                Plan a Visit
              </button>
            </div>
          </div>
        </div>

        {/* Upcoming Booking Card or Plan Your First Party CTA */}
        {upcomingBooking ? (
          <Card
            onClick={() => navigate(`/bookings/${upcomingBooking.id}`)}
            className="border-[#C8DDD2] bg-white p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1E4D3B]">
                  Upcoming Event
                </span>
                <h2 className="mt-0.5 truncate text-[16px] font-semibold text-[#172B22]">
                  {upcomingBooking.eventName}
                </h2>
              </div>
              <Badge
                tone={
                  upcomingBooking.paymentStatus === 'Deposit Paid' ||
                  upcomingBooking.paymentStatus === 'Paid in Full'
                    ? 'success'
                    : 'warning'
                }
              >
                {upcomingBooking.paymentStatus}
              </Badge>
            </div>

            <div className="mt-3 space-y-1.5 text-[13px] text-[#52665C]">
              <p className="truncate font-medium text-[#172B22]">
                {upcomingBooking.packageName}
              </p>
              <div className="flex items-center gap-1.5">
                <Warehouse className="h-3.5 w-3.5 shrink-0 text-[#1E4D3B]" />
                <span className="truncate">{upcomingBooking.barnName}</span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#1E4D3B]" />
                  {formatCompactDate(upcomingBooking.dateISO)} •{' '}
                  {upcomingBooking.timeSlot.split(' (')[0]}
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-[#172B22]">
                  <Users className="h-3.5 w-3.5 text-[#1E4D3B]" />
                  {upcomingBooking.totalGuests}
                </span>
              </div>
            </div>
          </Card>
        ) : (
          <Card className="border-[#C8DDD2] bg-[#EAF2EE]/60 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[15px] font-semibold text-[#172B22]">
                  Plan Your First Party
                </h2>
                <p className="mt-0.5 text-[12px] text-[#52665C]">
                  Choose a package, pick your barn, and reserve your date.
                </p>
              </div>
              <Button size="sm" onClick={() => navigate('/book/party')}>
                Start
              </Button>
            </div>
          </Card>
        )}

        {/* Four Quick Actions */}
        <div className="grid grid-cols-4 gap-2">
          {quickActions.map((action) => {
            const Icon = action.icon
            return (
              <button
                key={action.label}
                type="button"
                onClick={action.onClick}
                className="flex flex-col items-center gap-1.5 rounded-2xl border border-[#E5E0D5] bg-white px-1.5 py-3 text-center transition-colors active:bg-[#FAF8F2] cursor-pointer"
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${action.bg}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-[11px] font-medium leading-tight text-[#172B22]">
                  {action.label}
                </span>
              </button>
            )
          })}
        </div>

        {/* Explore Packages */}
        <section className="space-y-2.5">
          <SectionHeader
            title="Explore Packages"
            actionLabel="See all"
            onAction={() => navigate('/explore')}
          />
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 no-scrollbar">
            {highlightPackages.map((pkg) => (
              <div
                key={pkg.id}
                className="w-[230px] shrink-0 overflow-hidden rounded-2xl border border-[#E5E0D5] bg-white flex flex-col"
              >
                <img
                  src={pkg.images[0]}
                  alt={pkg.name}
                  className="h-28 w-full object-cover bg-[#EAF2EE]"
                />
                <div className="flex flex-1 flex-col justify-between p-3">
                  <div>
                    <span className="text-[11px] font-medium text-[#1E4D3B]">
                      {pkg.categoryLabel}
                    </span>
                    <h3 className="mt-0.5 truncate text-[14px] font-semibold text-[#172B22]">
                      {pkg.name}
                    </h3>
                    <p className="mt-0.5 text-[12px] text-[#52665C] truncate">
                      {pkg.includedGuestsLabel}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-[15px] font-bold text-[#172B22] tabular-nums">
                      {formatCurrency(pkg.basePrice)}
                    </span>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        startBookingForPackage(pkg.id)
                        navigate(`/packages/${pkg.id}`)
                      }}
                    >
                      View
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Farm Experiences */}
        <section className="space-y-2.5">
          <SectionHeader
            title="Farm Experiences"
            actionLabel="All 11 activities"
            onAction={() => navigate('/activities')}
          />
          <div className="grid grid-cols-3 gap-2.5">
            {experiences.map((exp) => (
              <button
                key={exp.title}
                type="button"
                onClick={exp.onClick}
                className="overflow-hidden rounded-2xl border border-[#E5E0D5] bg-white text-left transition-colors active:bg-[#FAF8F2] cursor-pointer"
              >
                <img
                  src={exp.image}
                  alt={exp.title}
                  className="h-20 w-full object-cover bg-[#EAF2EE]"
                />
                <div className="p-2">
                  <p className="truncate text-[12px] font-semibold text-[#172B22]">
                    {exp.title}
                  </p>
                  <p className="truncate text-[10px] text-[#52665C]">{exp.subtitle}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 7. Standard Farm Opening Hours & Location */}
        <section className="space-y-2.5">
          <SectionHeader
            title="Hours & Location"
            actionLabel="Plan Visit"
            onAction={() => navigate('/visit')}
          />
          <Card className="p-0 overflow-hidden">
            <div className="divide-y divide-[#EFECE4]">
              <div className="p-3.5 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#EAF2EE] text-[#1E4D3B]">
                    <Clock className="h-3.5 w-3.5" />
                  </div>
                  <p className="text-[13px] font-semibold text-[#172B22]">
                    Farm Opening Hours
                  </p>
                </div>
                <div className="space-y-1.5 pl-9 text-[12px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#52665C]">Saturday (Fun Zone & U-Pick)</span>
                    <span className="font-semibold text-[#172B22] tabular-nums">
                      10 AM – 4 PM
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#52665C]">Sunday (Fun Zone & U-Pick)</span>
                    <span className="font-semibold text-[#172B22] tabular-nums">
                      12 PM – 4 PM
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#52665C]">Tue & Thu (Weekday U-Pick)</span>
                    <span className="font-semibold text-[#172B22] tabular-nums">
                      8 AM – 10 AM
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 p-3.5">
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FEF6DF] text-[#8B5E00] mt-0.5">
                    <MapPin className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-[#172B22]">
                      15426 County Road 48
                    </p>
                    <p className="text-[12px] text-[#52665C]">Astatula, FL 34705</p>
                  </div>
                </div>
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(FARM_INFO.address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 rounded-full bg-[#FAF8F2] border border-[#E5E0D5] px-3 py-1.5 text-[11px] font-semibold text-[#1E4D3B] hover:bg-[#EAF2EE]"
                >
                  Directions
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-[#EFECE4] bg-[#FAF8F2]/70 p-3">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate('/visit')}
              >
                <Sun className="h-3.5 w-3.5" />
                Visit Info
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/gallery')}
              >
                <Compass className="h-3.5 w-3.5" />
                Gallery & Stand
              </Button>
            </div>
          </Card>
        </section>
      </div>
    </AppShell>
  )
}
