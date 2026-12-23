import { CheckCircle2, ChevronRight, Info, XCircle } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { AppHeader } from '@/components/navigation/AppHeader'
import { Button } from '@/components/ui/Button'
import { Badge, Card } from '@/components/ui/Primitives'
import { FARM_ACTIVITIES } from '@/data/farmData'

export function ActivitiesListScreen() {
  const navigate = useNavigate()

  return (
    <AppShell
      hideBottomNav
      header={
        <AppHeader
          title="Farm Activities"
          subtitle="All 11 Stanley Pond Farm experiences"
          showBack
        />
      }
    >
      <div className="space-y-3 px-4 py-4 pb-8 animate-screen-enter">
        {FARM_ACTIVITIES.map((act) => (
          <Card
            key={act.id}
            onClick={() => navigate(`/activities/${act.id}`)}
            className="flex items-center gap-3 p-3"
          >
            <img
              src={act.image}
              alt={act.name}
              className="h-18 w-18 shrink-0 rounded-xl object-cover bg-[#EAF2EE]"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2 className="text-[14px] font-semibold text-[#172B22]">{act.name}</h2>
                {act.highlight && <Badge tone="sunflower">{act.highlight}</Badge>}
              </div>
              <p className="mt-0.5 line-clamp-2 text-[12px] text-[#52665C]">
                {act.shortDescription}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#6E8076]" />
          </Card>
        ))}
      </div>
    </AppShell>
  )
}

export function ActivityDetailScreen() {
  const { activityId } = useParams()
  const navigate = useNavigate()

  const activity =
    FARM_ACTIVITIES.find((a) => a.id === activityId) ?? FARM_ACTIVITIES[0]

  return (
    <AppShell
      hideBottomNav
      header={
        <AppHeader
          title={activity.name}
          subtitle="Farm Activity"
          showBack
        />
      }
      bottomBar={
        <div className="shrink-0 border-t border-[#E5E0D5] bg-white px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom,0px))] grid grid-cols-2 gap-2.5">
          <Button variant="outline" size="md" onClick={() => navigate('/visit')}>
            Plan Farm Visit
          </Button>
          <Button variant="primary" size="md" onClick={() => navigate('/book/party')}>
            Book a Party
          </Button>
        </div>
      }
    >
      <div className="space-y-4 pb-8 animate-screen-enter">
        <img
          src={activity.image}
          alt={activity.name}
          className="h-48 w-full object-cover bg-[#EAF2EE]"
        />

        <div className="space-y-4 px-4">
          <div>
            {activity.highlight && (
              <Badge tone="sunflower" className="mb-1.5">
                {activity.highlight}
              </Badge>
            )}
            <h1 className="text-[20px] font-bold text-[#172B22]">{activity.name}</h1>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#52665C]">
              {activity.fullDescription}
            </p>
          </div>

          <Card className="p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-[14px] font-semibold text-[#172B22]">
              <Info className="h-4 w-4 text-[#1E4D3B]" />
              <span>Visitor Instructions</span>
            </div>
            <ul className="list-disc pl-5 space-y-1 text-[13px] text-[#52665C]">
              {activity.visitorInstructions.map((inst) => (
                <li key={inst}>{inst}</li>
              ))}
            </ul>
          </Card>

          <Card className="p-4 space-y-2.5">
            <h2 className="text-[14px] font-semibold text-[#172B22]">
              Package & Admission Availability
            </h2>
            <div className="space-y-1.5">
              {activity.includedInPackages.map((pkgName) => (
                <p
                  key={pkgName}
                  className="flex items-center gap-2 text-[13px] text-[#172B22]"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#1F7A4C] shrink-0" />
                  <span>Included: {pkgName}</span>
                </p>
              ))}
              {activity.excludedFromPackages.map((pkgName) => (
                <p
                  key={pkgName}
                  className="flex items-center gap-2 text-[13px] text-[#6E8076]"
                >
                  <XCircle className="h-4 w-4 text-[#B42318]/70 shrink-0" />
                  <span>Excluded: {pkgName}</span>
                </p>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  )
}
