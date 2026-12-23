import {
  CalendarHeart,
  ChevronRight,
  MessageSquare,
  PartyPopper,
  Sparkles,
  Sun,
  Warehouse,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { AppHeader } from '@/components/navigation/AppHeader'
import { Card } from '@/components/ui/Primitives'
import { useApp } from '@/context/AppContext'

export function BookEntryScreen() {
  const navigate = useNavigate()
  const { startBookingForPackage } = useApp()

  const options = [
    {
      title: 'Book a Birthday Party',
      subtitle: 'Kids’ birthday packages (Options 1, 2 & 3) with Fun Zone & barn seating',
      icon: PartyPopper,
      accent: 'bg-[#EAF2EE] text-[#1E4D3B]',
      onClick: () => {
        startBookingForPackage('pkg-option-1')
        navigate('/book/party?group=birthday')
      },
    },
    {
      title: 'Book an Adult Party or Red Barn Event',
      subtitle: 'Adult Party, Red Barn Package A & Package B with optional U-Pick',
      icon: Warehouse,
      accent: 'bg-[#FEF6DF] text-[#8B5E00]',
      onClick: () => {
        startBookingForPackage('pkg-red-barn-b')
        navigate('/book/party?group=adult-redbarn')
      },
    },
    {
      title: 'Plan a Farm Visit',
      subtitle: 'Weekend Fun Zone ($15) & Weekday U-Pick ($15 w/ cup) admission planner',
      icon: Sun,
      accent: 'bg-[#EAF2EE] text-[#1E4D3B]',
      onClick: () => navigate('/visit'),
    },
    {
      title: 'Request Consultation or Special Event',
      subtitle: 'Free 20-min planning call or wedding, school & corporate enquiry',
      icon: CalendarHeart,
      accent: 'bg-[#F3EFE6] text-[#172B22]',
      onClick: () => navigate('/consultation'),
    },
  ]

  return (
    <AppShell
      header={
        <AppHeader
          title="Book & Plan"
          subtitle="Choose how you’d like to visit Stanley Pond Farm"
        />
      }
    >
      <div className="space-y-3 px-4 py-4 pb-6 animate-screen-enter">
        {options.map((item) => {
          const Icon = item.icon
          return (
            <Card
              key={item.title}
              onClick={item.onClick}
              className="flex items-center justify-between gap-3 p-4"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-[15px] font-semibold text-[#172B22]">{item.title}</h2>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-[#52665C]">
                    {item.subtitle}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4.5 w-4.5 shrink-0 text-[#6E8076]" />
            </Card>
          )
        })}

        <Card
          onClick={() => navigate('/enquiries')}
          className="mt-2 flex items-center justify-between gap-3 border-[#C8DDD2] bg-[#EAF2EE]/45 p-4"
        >
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-[#1E4D3B] shrink-0" />
            <div>
              <p className="text-[14px] font-semibold text-[#172B22]">
                Weddings, Field Trips & Group Events
              </p>
              <p className="text-[12px] text-[#52665C]">
                Submit a custom Special Event Enquiry
              </p>
            </div>
          </div>
          <MessageSquare className="h-4 w-4 text-[#1E4D3B] shrink-0" />
        </Card>
      </div>
    </AppShell>
  )
}
