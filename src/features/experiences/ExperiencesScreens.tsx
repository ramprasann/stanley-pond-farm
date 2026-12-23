import { useState } from 'react'
import { AlertCircle, Clock, Fish, Flower2, Info, ShoppingBag, Trophy } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { AppHeader } from '@/components/navigation/AppHeader'
import { Button } from '@/components/ui/Button'
import { Badge, Card } from '@/components/ui/Primitives'
import {
  FARM_INFO,
  FARM_PRODUCTS,
  FISH_OF_THE_WEEK,
  GALLERY_PHOTOS,
} from '@/data/farmData'
import { cn } from '@/utils/cn'

export function UPickScreen() {
  const navigate = useNavigate()
  return (
    <AppShell
      hideBottomNav
      header={
        <AppHeader
          title="U-Pick Sunflowers & Zinnias"
          subtitle="Seasonal flower picking & rules"
          showBack
        />
      }
    >
      <div className="space-y-4 pb-8 animate-screen-enter">
        <img
          src="https://www.stanleypondfarm.com/assets/zinnia-field-DPHK_yNz.jpg"
          alt="Sunflowers at Stanley Pond Farm"
          className="h-44 w-full object-cover bg-[#FEF6DF]"
        />
        <div className="space-y-4 px-4">
          <div className="rounded-2xl border border-[#F3DC96] bg-[#FEF6DF] p-3.5 flex gap-2.5">
            <AlertCircle className="h-4.5 w-4.5 text-[#8B5E00] shrink-0 mt-0.5" />
            <div className="text-[12px] text-[#7A5200]">
              <p className="font-semibold">Seasonal Bloom Notice (Configurable)</p>
              <p className="mt-0.5">
                Flower field bloom status varies by season and weather. Check farm announcements or call {FARM_INFO.phone} before traveling for U-Pick only.
              </p>
            </div>
          </div>

          <Card className="p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-[#1E4D3B] font-semibold text-[14px]">
              <Clock className="h-4 w-4" />
              <span>U-Pick Visiting Hours</span>
            </div>
            <div className="space-y-1.5 text-[13px] text-[#52665C]">
              <p>
                <strong className="text-[#172B22]">Weekday U-Pick:</strong> Tuesday & Thursday, 8:00 AM – 10:00 AM ($15 per person, picker’s cup included)
              </p>
              <p>
                <strong className="text-[#172B22]">Weekend Fun Zone & U-Pick:</strong> Saturday 10:00 AM – 4:00 PM & Sunday 12:00 PM – 4:00 PM ($15 per person; 2 & under free)
              </p>
            </div>
          </Card>

          <Card className="p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-[#1E4D3B] font-semibold text-[14px]">
              <Flower2 className="h-4 w-4" />
              <span>Party Package Flower-Picking Rules</span>
            </div>
            <ul className="list-disc pl-5 space-y-1.5 text-[12px] text-[#52665C]">
              <li>
                <strong className="text-[#172B22]">Option 2 & Red Barn Package B:</strong> Flower picking & picker’s cup included.
              </li>
              <li>
                <strong className="text-[#172B22]">Option 3 & Adult Party:</strong> Optional add-on for $5 per picker.
              </li>
              <li>
                <strong className="text-[#172B22]">Option 1 & Red Barn Package A:</strong> Flower picking excluded.
              </li>
            </ul>
          </Card>

          <Button variant="primary" size="lg" fullWidth onClick={() => navigate('/visit')}>
            Plan a U-Pick Visit
          </Button>
        </div>
      </div>
    </AppShell>
  )
}

export function FishingScreen() {
  const navigate = useNavigate()
  return (
    <AppShell
      hideBottomNav
      header={
        <AppHeader
          title="Farm Fishing"
          subtitle="Two stocked catch-and-release ponds"
          showBack
        />
      }
    >
      <div className="space-y-4 pb-8 animate-screen-enter">
        <img
          src="https://www.stanleypondfarm.com/assets/fish-week-1-bt0arSkz.jpg"
          alt="Fishing pond at Stanley Pond Farm"
          className="h-44 w-full object-cover bg-[#EAF2EE]"
        />
        <div className="space-y-4 px-4">
          <Card className="p-4 space-y-2 border-[#C8DDD2] bg-[#EAF2EE]/45">
            <div className="flex items-center gap-2 font-semibold text-[14px] text-[#1E4D3B]">
              <Info className="h-4 w-4" />
              <span>Important Fishing Guidelines</span>
            </div>
            <ul className="list-disc pl-5 space-y-1 text-[13px] text-[#172B22]">
              <li>Two stocked catch-and-release ponds on site.</li>
              <li>
                <strong>Guests must bring their own bait and tackle.</strong>
              </li>
              <li>Included with all party packages.</li>
            </ul>
          </Card>

          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-[#8B5E00]" />
              <h2 className="text-[15px] font-semibold text-[#172B22]">
                Fish of the Week (Demo Gallery)
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {FISH_OF_THE_WEEK.map((fish) => (
                <Card key={fish.id} className="overflow-hidden p-0">
                  <img
                    src={fish.image}
                    alt={fish.species}
                    className="h-28 w-full object-cover bg-[#EAF2EE]"
                  />
                  <div className="p-3 space-y-0.5">
                    <p className="text-[13px] font-semibold text-[#172B22]">
                      {fish.species}
                    </p>
                    <p className="text-[11px] font-medium text-[#1E4D3B]">{fish.weight}</p>
                    <p className="text-[11px] text-[#52665C]">
                      {fish.angler} • {fish.pond}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          <Button variant="primary" size="lg" fullWidth onClick={() => navigate('/book/party')}>
            <Fish className="h-4 w-4" />
            Book a Party with Pond Access
          </Button>
        </div>
      </div>
    </AppShell>
  )
}

export function GalleryProductsScreen() {
  const [cat, setCat] = useState('All')
  const categories = ['All', 'Flowers', 'Barns', 'Activities', 'Fishing', 'Parties', 'Facilities']

  const photos =
    cat === 'All'
      ? GALLERY_PHOTOS
      : GALLERY_PHOTOS.filter((p) => p.category === cat)

  return (
    <AppShell
      hideBottomNav
      header={
        <AppHeader
          title="Gallery & Farm Stand"
          subtitle="Photos & on-site farm offerings"
          showBack
        />
      }
    >
      <div className="space-y-5 px-4 py-4 pb-8 animate-screen-enter">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 no-scrollbar">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={cn(
                'min-h-[34px] shrink-0 rounded-full border px-3 text-[12px] font-medium cursor-pointer',
                cat === c
                  ? 'border-[#1E4D3B] bg-[#1E4D3B] text-white'
                  : 'border-[#E5E0D5] bg-white text-[#52665C]'
              )}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="overflow-hidden rounded-2xl border border-[#E5E0D5] bg-white"
            >
              <img
                src={photo.image}
                alt={photo.title}
                className="h-32 w-full object-cover bg-[#EAF2EE]"
              />
              <div className="p-2.5">
                <p className="text-[11px] font-medium text-[#1E4D3B]">{photo.category}</p>
                <p className="truncate text-[12px] font-semibold text-[#172B22]">
                  {photo.title}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-2.5 pt-2">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-[#172B22] flex items-center gap-1.5">
              <ShoppingBag className="h-4 w-4 text-[#1E4D3B]" />
              On-Site Farm Offerings
            </h2>
            <Badge tone="sunflower">Available at Farm</Badge>
          </div>
          <p className="text-[12px] text-[#52665C]">
            Visit our farm stands in person during open hours — no online shipping or checkout required.
          </p>
          <div className="space-y-2.5">
            {FARM_PRODUCTS.map((prod) => (
              <Card key={prod.id} className="flex items-center gap-3 p-3">
                <img
                  src={prod.image}
                  alt={prod.name}
                  className="h-16 w-16 shrink-0 rounded-xl object-cover bg-[#FEF6DF]"
                />
                <div className="min-w-0">
                  <h3 className="text-[14px] font-semibold text-[#172B22]">{prod.name}</h3>
                  <p className="mt-0.5 text-[12px] text-[#52665C]">{prod.description}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  )
}
