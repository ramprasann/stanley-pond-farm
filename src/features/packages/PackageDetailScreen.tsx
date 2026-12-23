import { useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Flower2,
  Heart,
  Info,
  Share2,
  Users,
  Warehouse,
  XCircle,
} from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { AppHeader } from '@/components/navigation/AppHeader'
import { Button } from '@/components/ui/Button'
import { Badge, Card } from '@/components/ui/Primitives'
import { useApp } from '@/context/AppContext'
import { useOverlay } from '@/context/OverlayContext'
import { BARN_VENUES, PARTY_PACKAGES } from '@/data/farmData'
import { formatCurrency } from '@/utils/format'

export function PackageDetailScreen() {
  const { packageId } = useParams()
  const navigate = useNavigate()
  const { state, toggleFavorite, startBookingForPackage } = useApp()
  const { showToast } = useOverlay()
  const [imageIndex, setImageIndex] = useState(0)

  const pkg = PARTY_PACKAGES.find((p) => p.id === packageId) ?? PARTY_PACKAGES[0]
  const isFav = state.favorites.includes(pkg.id)
  const assignedBarn = pkg.assignedBarnId
    ? BARN_VENUES.find((b) => b.id === pkg.assignedBarnId)
    : undefined

  const handleBookNow = () => {
    startBookingForPackage(pkg.id)
    navigate('/book/party')
  }

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {})
    }
    showToast('Package link copied', 'info', `${pkg.name} ready to share.`)
  }

  return (
    <AppShell
      hideBottomNav
      header={
        <AppHeader
          title={pkg.shortName}
          subtitle={pkg.categoryLabel}
          showBack
          rightSlot={
            <>
              <button
                type="button"
                onClick={handleShare}
                aria-label="Share package"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#172B22] hover:bg-[#FAF8F2] cursor-pointer"
              >
                <Share2 className="h-4.5 w-4.5" />
              </button>
              <button
                type="button"
                onClick={() => toggleFavorite(pkg.id)}
                aria-label={isFav ? 'Remove from saved' : 'Save package'}
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#172B22] hover:bg-[#FAF8F2] cursor-pointer"
              >
                <Heart
                  className={`h-4.5 w-4.5 ${
                    isFav ? 'fill-[#B42318] text-[#B42318]' : 'text-[#52665C]'
                  }`}
                />
              </button>
            </>
          }
        />
      }
      bottomBar={
        <div className="shrink-0 border-t border-[#E5E0D5] bg-white px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom,0px))] flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] text-[#52665C]">Starting at</p>
            <p className="text-[18px] font-bold text-[#1E4D3B] tabular-nums">
              {formatCurrency(pkg.basePrice)}
            </p>
          </div>
          <Button variant="primary" size="lg" className="flex-1" onClick={handleBookNow}>
            Book This Party
          </Button>
        </div>
      }
    >
      <div className="space-y-4 pb-6 animate-screen-enter">
        {/* Image Gallery */}
        <div className="relative bg-[#EAF2EE]">
          <img
            src={pkg.images[imageIndex] ?? pkg.images[0]}
            alt={pkg.name}
            className="h-52 w-full object-cover"
          />
          {pkg.images.length > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 rounded-full bg-black/40 px-2.5 py-1">
              {pkg.images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setImageIndex(idx)}
                  aria-label={`View photo ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === imageIndex ? 'w-5 bg-white' : 'w-2 bg-white/50'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4 px-4">
          {/* Title & Price */}
          <div>
            <div className="flex items-center gap-2">
              <Badge tone="primary">{pkg.categoryLabel}</Badge>
              {pkg.popular && <Badge tone="sunflower">Popular</Badge>}
            </div>
            <h1 className="mt-2 text-[20px] font-bold text-[#172B22]">{pkg.name}</h1>
            <p className="mt-1 text-[13px] leading-relaxed text-[#52665C]">
              {pkg.description}
            </p>
          </div>

          {/* Option 2 Pricing Confirmation Notice */}
          {pkg.pricingConfirmationNote && (
            <div className="rounded-2xl border border-[#F5DFAA] bg-[#FEF5E1] p-3.5 flex gap-2.5">
              <AlertTriangle className="h-4.5 w-4.5 shrink-0 text-[#9A6700] mt-0.5" />
              <div className="text-[12px] text-[#7A5200]">
                <p className="font-semibold">Demo Pricing — Requires Client Confirmation</p>
                <p className="mt-0.5 leading-relaxed">{pkg.pricingConfirmationNote}</p>
              </div>
            </div>
          )}

          {/* Key Specs */}
          <Card className="p-4 space-y-3">
            <div className="flex items-start gap-2.5">
              <Users className="h-4 w-4 text-[#1E4D3B] mt-0.5 shrink-0" />
              <div>
                <p className="text-[13px] font-semibold text-[#172B22]">Guest Allowance</p>
                <p className="text-[12px] text-[#52665C]">{pkg.includedGuestsLabel}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="h-4 w-4 text-[#1E4D3B] mt-0.5 shrink-0" />
              <div>
                <p className="text-[13px] font-semibold text-[#172B22]">Event Duration</p>
                <p className="text-[12px] text-[#52665C]">{pkg.durationLabel}</p>
                {pkg.setupCleanupNote && (
                  <p className="mt-0.5 text-[11px] font-medium text-[#1E4D3B]">
                    {pkg.setupCleanupNote}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Warehouse className="h-4 w-4 text-[#1E4D3B] mt-0.5 shrink-0" />
              <div>
                <p className="text-[13px] font-semibold text-[#172B22]">Seating & Barn</p>
                <p className="text-[12px] text-[#52665C]">
                  {pkg.requiresBarnSelection
                    ? `${pkg.seatingLabel} — Pick Your Barn during booking`
                    : assignedBarn
                      ? `${assignedBarn.name} (Fixed venue)`
                      : pkg.seatingLabel}
                </p>
              </div>
            </div>
          </Card>

          {/* Included & Excluded Activities */}
          <Card className="p-4 space-y-3">
            <h2 className="text-[14px] font-semibold text-[#172B22]">
              What’s Included
            </h2>
            <ul className="space-y-2">
              {pkg.includedActivities.map((item) => (
                <li key={item} className="flex items-start gap-2 text-[13px] text-[#172B22]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1F7A4C] mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {pkg.excludedActivities.length > 0 && (
              <div className="pt-2 border-t border-[#EFECE4]">
                <p className="text-[12px] font-semibold text-[#52665C] mb-1.5">
                  Not Included in This Package
                </p>
                <ul className="space-y-1.5">
                  {pkg.excludedActivities.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-[12px] text-[#6E8076]"
                    >
                      <XCircle className="h-4 w-4 shrink-0 text-[#B42318]/70 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Card>

          {/* Add-ons */}
          {pkg.optionalFlowerPickingPrice !== null && (
            <Card className="p-4 flex items-start gap-3 border-[#F3DC96] bg-[#FEF6DF]/50">
              <Flower2 className="h-5 w-5 text-[#8B5E00] shrink-0 mt-0.5" />
              <div>
                <p className="text-[13px] font-semibold text-[#172B22]">
                  Optional Add-on: Sunflower & Zinnia Picking
                </p>
                <p className="text-[12px] text-[#52665C]">
                  Add flower picking for ${pkg.optionalFlowerPickingPrice} per picker during checkout.
                </p>
              </div>
            </Card>
          )}

          {/* Booking Requirements */}
          <Card className="p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#172B22]">
              <Info className="h-4 w-4 text-[#1E4D3B]" />
              <span>Booking Requirements</span>
            </div>
            <ul className="list-disc pl-5 space-y-1 text-[12px] text-[#52665C]">
              {pkg.bookingRequirements.map((req) => (
                <li key={req}>{req}</li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </AppShell>
  )
}
