import { useMemo, useState } from 'react'
import {
  ArrowUpDown,
  Check,
  Flower2,
  GitCompareArrows,
  Heart,
  Search,
  Users,
  Warehouse,
  X,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { AppHeader } from '@/components/navigation/AppHeader'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { Button } from '@/components/ui/Button'
import { Badge, Card } from '@/components/ui/Primitives'
import { useApp } from '@/context/AppContext'
import { useOverlay } from '@/context/OverlayContext'
import { BARN_VENUES, FARM_ACTIVITIES, PARTY_PACKAGES } from '@/data/farmData'
import type { PartyPackage } from '@/types'
import { cn } from '@/utils/cn'
import { formatCurrency } from '@/utils/format'

type ExploreCategory =
  | 'All'
  | "Kids' Birthday"
  | 'Adult Parties'
  | 'Red Barn Events'
  | 'Activities'
  | 'U-Pick Flowers'
  | 'Barns'

type SortOption = 'recommended' | 'price-asc' | 'price-desc'

const CATEGORIES: ExploreCategory[] = [
  'All',
  "Kids' Birthday",
  'Adult Parties',
  'Red Barn Events',
  'Activities',
  'U-Pick Flowers',
  'Barns',
]

export function ExploreScreen() {
  const navigate = useNavigate()
  const { state, toggleFavorite, toggleCompare, clearCompare } = useApp()
  const { showToast } = useOverlay()

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<ExploreCategory>('All')
  const [sortBy, setSortBy] = useState<SortOption>('recommended')
  const [savedOnly, setSavedOnly] = useState(false)
  const [compareOpen, setCompareOpen] = useState(false)

  const query = search.trim().toLowerCase()

  const filteredPackages = useMemo(() => {
    let list = [...PARTY_PACKAGES]

    if (category === "Kids' Birthday") {
      list = list.filter((p) => p.category === 'kids-birthday')
    } else if (category === 'Adult Parties') {
      list = list.filter((p) => p.category === 'adult-party')
    } else if (category === 'Red Barn Events') {
      list = list.filter((p) => p.category === 'red-barn')
    } else if (category === 'U-Pick Flowers') {
      list = list.filter(
        (p) => p.flowerPickingIncluded || p.optionalFlowerPickingPrice !== null
      )
    } else if (category === 'Activities' || category === 'Barns') {
      list = []
    }

    if (savedOnly) {
      list = list.filter((p) => state.favorites.includes(p.id))
    }

    if (query) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.tagline.toLowerCase().includes(query) ||
          p.seatingLabel.toLowerCase().includes(query) ||
          p.includedActivities.some((a) => a.toLowerCase().includes(query))
      )
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.basePrice - b.basePrice)
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.basePrice - a.basePrice)
    }

    return list
  }, [category, savedOnly, state.favorites, query, sortBy])

  const filteredActivities = useMemo(() => {
    if (category !== 'All' && category !== 'Activities' && category !== 'U-Pick Flowers') {
      return []
    }
    let list = FARM_ACTIVITIES
    if (category === 'U-Pick Flowers') {
      list = list.filter((a) => a.id === 'act-flower-picking')
    }
    if (query) {
      list = list.filter(
        (a) =>
          a.name.toLowerCase().includes(query) ||
          a.shortDescription.toLowerCase().includes(query)
      )
    }
    return category === 'All' && !query ? [] : list
  }, [category, query])

  const filteredBarns = useMemo(() => {
    if (category !== 'Barns' && !(category === 'All' && query)) return []
    return BARN_VENUES.filter(
      (b) =>
        !query ||
        b.name.toLowerCase().includes(query) ||
        b.description.toLowerCase().includes(query)
    )
  }, [category, query])

  const comparedPackages: PartyPackage[] = useMemo(
    () =>
      state.compareIds
        .map((id) => PARTY_PACKAGES.find((p) => p.id === id))
        .filter((p): p is PartyPackage => Boolean(p)),
    [state.compareIds]
  )

  const handleCompareToggle = (pkgId: string) => {
    const res = toggleCompare(pkgId)
    if (res.limitReached) {
      showToast('Compare limit reached', 'info', 'You can compare up to 3 packages at once.')
    }
  }

  return (
    <AppShell
      header={
        <AppHeader
          title="Explore"
          subtitle="Party packages, barns & farm experiences"
          rightSlot={
            <button
              type="button"
              onClick={() => setSavedOnly((v) => !v)}
              aria-pressed={savedOnly}
              className={cn(
                'inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium cursor-pointer',
                savedOnly
                  ? 'border-[#1E4D3B] bg-[#1E4D3B] text-white'
                  : 'border-[#E5E0D5] bg-white text-[#172B22]'
              )}
            >
              <Heart className={cn('h-3.5 w-3.5', savedOnly && 'fill-current')} />
              <span>Saved ({state.favorites.length})</span>
            </button>
          }
        />
      }
      bottomBar={
        state.compareIds.length > 0 ? (
          <div className="shrink-0 border-t border-[#E5E0D5] bg-white px-4 py-2.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[12px] font-semibold text-[#172B22]">
                Comparing {state.compareIds.length} of 3 packages
              </p>
              <p className="text-[11px] text-[#52665C] truncate">
                {comparedPackages.map((p) => p.shortName).join(' vs ')}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <Button size="sm" variant="ghost" onClick={clearCompare}>
                Clear
              </Button>
              <Button size="sm" onClick={() => setCompareOpen(true)}>
                Compare
              </Button>
            </div>
          </div>
        ) : undefined
      }
    >
      <div className="space-y-4 px-4 py-3 pb-6 animate-screen-enter">
        {/* Search */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E8076]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search packages, barns, sunflowers, rides..."
            className="w-full min-h-[44px] rounded-xl border border-[#DDD6C8] bg-white pl-10 pr-9 text-[14px] text-[#172B22] placeholder:text-[#6E8076] focus:border-[#1E4D3B]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full text-[#52665C] hover:bg-[#FAF8F2]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 no-scrollbar">
          {CATEGORIES.map((cat) => {
            const active = category === cat
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  'min-h-[36px] shrink-0 rounded-full border px-3.5 text-[12px] font-medium transition-colors cursor-pointer',
                  active
                    ? 'border-[#1E4D3B] bg-[#1E4D3B] text-white'
                    : 'border-[#E5E0D5] bg-white text-[#52665C] hover:text-[#172B22]'
                )}
              >
                {cat}
              </button>
            )
          })}
        </div>

        {/* Sort row */}
        {filteredPackages.length > 0 && (
          <div className="flex items-center justify-between">
            <p className="text-[12px] font-medium text-[#52665C]">
              {filteredPackages.length} {filteredPackages.length === 1 ? 'package' : 'packages'}
            </p>
            <div className="flex items-center gap-1.5">
              <ArrowUpDown className="h-3.5 w-3.5 text-[#52665C]" />
              <select
                aria-label="Sort packages"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="rounded-lg border border-[#E5E0D5] bg-white px-2 py-1 text-[12px] font-medium text-[#172B22]"
              >
                <option value="recommended">Recommended</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        )}

        {/* Package Cards */}
        {filteredPackages.length > 0 && (
          <div className="space-y-3">
            {filteredPackages.map((pkg) => {
              const isFav = state.favorites.includes(pkg.id)
              const isCompared = state.compareIds.includes(pkg.id)
              return (
                <div
                  key={pkg.id}
                  className="overflow-hidden rounded-2xl border border-[#E5E0D5] bg-white"
                >
                  <div className="relative">
                    <img
                      src={pkg.images[0]}
                      alt={pkg.name}
                      className="h-36 w-full object-cover bg-[#EAF2EE]"
                    />
                    <div className="absolute left-3 top-3 flex gap-1.5">
                      <Badge tone="primary">{pkg.categoryLabel}</Badge>
                      {pkg.popular && <Badge tone="sunflower">Popular</Badge>}
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(pkg.id)}
                      aria-label={isFav ? 'Remove from saved' : 'Save package'}
                      className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#172B22] shadow-xs cursor-pointer"
                    >
                      <Heart
                        className={cn(
                          'h-4 w-4',
                          isFav ? 'fill-[#B42318] text-[#B42318]' : 'text-[#52665C]'
                        )}
                      />
                    </button>
                  </div>

                  <div className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-[16px] font-semibold text-[#172B22]">
                          {pkg.name}
                        </h3>
                        <p className="mt-0.5 text-[12px] text-[#52665C]">{pkg.tagline}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-[17px] font-bold text-[#1E4D3B] tabular-nums">
                          {formatCurrency(pkg.basePrice)}
                        </p>
                        <p className="text-[10px] text-[#52665C]">starting</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 text-[11px] text-[#52665C]">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#FAF8F2] px-2 py-1 border border-[#EFECE4]">
                        <Users className="h-3 w-3 text-[#1E4D3B]" />
                        {pkg.includedGuestsLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#FAF8F2] px-2 py-1 border border-[#EFECE4]">
                        <Warehouse className="h-3 w-3 text-[#1E4D3B]" />
                        {pkg.seatingLabel}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCompareToggle(pkg.id)}
                        className={cn(isCompared && 'border-[#1E4D3B] bg-[#EAF2EE] text-[#1E4D3B]')}
                      >
                        <GitCompareArrows className="h-3.5 w-3.5" />
                        {isCompared ? 'Added' : 'Compare'}
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        fullWidth
                        onClick={() => navigate(`/packages/${pkg.id}`)}
                      >
                        View Details
                      </Button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* U-Pick Flower Info Banner when U-Pick Flowers selected */}
        {category === 'U-Pick Flowers' && (
          <Card
            onClick={() => navigate('/u-pick')}
            className="border-[#F3DC96] bg-[#FEF6DF] p-4 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <Flower2 className="h-6 w-6 text-[#8B5E00] shrink-0" />
              <div>
                <p className="text-[14px] font-semibold text-[#172B22]">
                  U-Pick Sunflowers & Zinnias Guide
                </p>
                <p className="text-[12px] text-[#52665C]">
                  Weekday ($15 w/ cup) & Weekend hours, rules & availability
                </p>
              </div>
            </div>
            <Badge tone="sunflower">Open Guide</Badge>
          </Card>
        )}

        {/* Activities List */}
        {filteredActivities.length > 0 && (
          <div className="space-y-2.5">
            <h2 className="text-[14px] font-semibold text-[#172B22]">
              Farm Activities ({filteredActivities.length})
            </h2>
            {filteredActivities.map((act) => (
              <Card
                key={act.id}
                onClick={() => navigate(`/activities/${act.id}`)}
                className="flex items-center gap-3 p-3"
              >
                <img
                  src={act.image}
                  alt={act.name}
                  className="h-16 w-16 shrink-0 rounded-xl object-cover bg-[#EAF2EE]"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-[14px] font-semibold text-[#172B22]">
                      {act.name}
                    </p>
                    {act.highlight && <Badge tone="sunflower">{act.highlight}</Badge>}
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-[12px] text-[#52665C]">
                    {act.shortDescription}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Barns List */}
        {filteredBarns.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold text-[#172B22]">
                Reservable Barns ({filteredBarns.length})
              </h2>
              <button
                type="button"
                onClick={() => navigate('/barns')}
                className="text-[12px] font-medium text-[#1E4D3B] hover:underline cursor-pointer"
              >
                All Facilities
              </button>
            </div>
            {filteredBarns.map((barn) => (
              <Card key={barn.id} className="p-3.5 flex gap-3">
                <img
                  src={barn.image}
                  alt={barn.name}
                  className="h-18 w-18 shrink-0 rounded-xl object-cover bg-[#EAF2EE]"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold text-[#172B22]">{barn.name}</p>
                  <p className="mt-0.5 text-[12px] text-[#52665C]">
                    {barn.seatingType} • Up to {barn.capacity} guests •{' '}
                    {barn.airConditioned ? 'A/C' : 'Open-air'}
                  </p>
                  <p className="mt-1 text-[11px] text-[#52665C] line-clamp-2">
                    {barn.description}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Empty state */}
        {filteredPackages.length === 0 &&
          filteredActivities.length === 0 &&
          filteredBarns.length === 0 && (
            <Card className="py-10 text-center space-y-2">
              <p className="text-[15px] font-semibold text-[#172B22]">No matches found</p>
              <p className="text-[13px] text-[#52665C]">
                Try clearing your search or switching categories.
              </p>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSearch('')
                  setCategory('All')
                  setSavedOnly(false)
                }}
              >
                Reset Filters
              </Button>
            </Card>
          )}
      </div>

      {/* Package Comparison Sheet */}
      <BottomSheet
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        title="Compare Packages"
        subtitle="Side-by-side overview of your selected packages"
      >
        <div className="space-y-4">
          <div
            className="grid gap-2.5"
            style={{
              gridTemplateColumns: `repeat(${Math.max(1, comparedPackages.length)}, minmax(0, 1fr))`,
            }}
          >
            {comparedPackages.map((pkg) => (
              <div
                key={pkg.id}
                className="rounded-xl border border-[#E5E0D5] bg-[#FAF8F2] p-2.5 space-y-2"
              >
                <p className="text-[12px] font-bold text-[#172B22] leading-tight">
                  {pkg.shortName}
                </p>
                <p className="text-[15px] font-bold text-[#1E4D3B] tabular-nums">
                  {formatCurrency(pkg.basePrice)}
                </p>
                <div className="space-y-1 text-[11px] text-[#52665C]">
                  <p>
                    <strong className="text-[#172B22]">Guests:</strong>{' '}
                    {pkg.includedGuestsLabel}
                  </p>
                  <p>
                    <strong className="text-[#172B22]">Seating:</strong> {pkg.seatingLabel}
                  </p>
                  <p>
                    <strong className="text-[#172B22]">Duration:</strong>{' '}
                    {pkg.durationHours ? `${pkg.durationHours} hrs` : 'Demo slot'}
                  </p>
                  <p className="flex items-center gap-1">
                    <Check className="h-3 w-3 text-[#1F7A4C] shrink-0" />
                    <span>
                      Flowers:{' '}
                      {pkg.flowerPickingIncluded
                        ? 'Included'
                        : pkg.optionalFlowerPickingPrice
                          ? `+$${pkg.optionalFlowerPickingPrice}/picker`
                          : 'Excluded'}
                    </span>
                  </p>
                </div>
                <Button
                  size="sm"
                  fullWidth
                  onClick={() => {
                    setCompareOpen(false)
                    navigate(`/packages/${pkg.id}`)
                  }}
                >
                  Select
                </Button>
              </div>
            ))}
          </div>
        </div>
      </BottomSheet>
    </AppShell>
  )
}
