import { useState } from 'react'
import {
  Bell,
  ChevronRight,
  CreditCard,
  ExternalLink,
  Heart,
  HelpCircle,
  Info,
  LogOut,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Shield,
  Sparkles,
  User,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { AppHeader } from '@/components/navigation/AppHeader'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Input } from '@/components/ui/Input'
import { Badge, Card } from '@/components/ui/Primitives'
import { useApp } from '@/context/AppContext'
import { useOverlay } from '@/context/OverlayContext'
import { FARM_INFO, PARTY_PACKAGES } from '@/data/farmData'
import { formatCurrency } from '@/utils/format'

export function ProfileScreen() {
  const navigate = useNavigate()
  const { state, updateProfile, logout } = useApp()
  const { showToast } = useOverlay()

  const [editOpen, setEditOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const [fullName, setFullName] = useState(state.customer.fullName)
  const [email, setEmail] = useState(state.customer.email)
  const [phone, setPhone] = useState(state.customer.phone)

  const handleSaveProfile = () => {
    if (!fullName.trim() || !email.trim()) {
      showToast('Missing fields', 'error', 'Name and email are required.')
      return
    }
    updateProfile({ fullName, email, phone })
    setEditOpen(false)
    showToast('Profile updated', 'success')
  }

  const handleLogout = () => {
    logout()
    setLogoutOpen(false)
    showToast('Signed out', 'info')
    navigate('/auth')
  }

  const menuItems = [
    {
      label: 'Saved Packages',
      sub: `${state.favorites.length} saved`,
      icon: Heart,
      onClick: () => navigate('/profile/saved'),
    },
    {
      label: 'Payment History & Receipts',
      sub: `${state.payments.length} records`,
      icon: CreditCard,
      onClick: () => navigate('/profile/payments'),
    },
    {
      label: 'Event Enquiries',
      sub: `${state.enquiries.length} submitted`,
      icon: Sparkles,
      onClick: () => navigate('/enquiries'),
    },
    {
      label: 'Consultation Requests',
      sub: `${state.consultations.length} requested`,
      icon: MessageSquare,
      onClick: () => navigate('/consultation'),
    },
    {
      label: 'Notifications & Alerts',
      sub: 'Booking & farm updates',
      icon: Bell,
      onClick: () => navigate('/notifications'),
    },
    {
      label: 'Help, Support & Directions',
      sub: `Contact ${FARM_INFO.contactName} • ${FARM_INFO.phone}`,
      icon: Phone,
      onClick: () => navigate('/profile/support'),
    },
    {
      label: 'FAQs & Farm Policies',
      sub: 'Fishing, U-Pick, weather & deposits',
      icon: HelpCircle,
      onClick: () => navigate('/profile/faqs'),
    },
    {
      label: 'About Stanley Pond Farm',
      sub: 'Story, hours & farm stand',
      icon: Info,
      onClick: () => navigate('/profile/about'),
    },
  ]

  return (
    <AppShell header={<AppHeader title="Profile" subtitle="Account & farm support" />}>
      <div className="space-y-4 px-4 py-4 pb-6 animate-screen-enter">
        {/* Profile Header Card */}
        <Card className="p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#1E4D3B] text-white font-bold text-[15px]">
              {state.customer.isGuest ? (
                <User className="h-5 w-5" />
              ) : (
                state.customer.fullName
                  .split(' ')
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase()
              )}
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-[16px] font-semibold text-[#172B22]">
                {state.customer.isGuest ? 'Guest Visitor' : state.customer.fullName}
              </h2>
              <p className="truncate text-[12px] text-[#52665C]">
                {state.customer.isGuest
                  ? 'Sign in to reserve parties & view receipts'
                  : state.customer.email}
              </p>
            </div>
          </div>
          {state.customer.isGuest ? (
            <Button size="sm" onClick={() => navigate('/auth')}>
              Sign In
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setFullName(state.customer.fullName)
                setEmail(state.customer.email)
                setPhone(state.customer.phone)
                setEditOpen(true)
              }}
            >
              Edit
            </Button>
          )}
        </Card>

        {/* Notification Preferences */}
        <Card className="p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#172B22]">
              Event & Payment Reminders
            </span>
            <input
              type="checkbox"
              checked={state.customer.notificationsEnabled}
              onChange={(e) =>
                updateProfile({ notificationsEnabled: e.target.checked })
              }
              className="h-4.5 w-4.5 accent-[#1E4D3B] cursor-pointer"
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#172B22]">
              SMS Day-Of Updates
            </span>
            <input
              type="checkbox"
              checked={state.customer.smsRemindersEnabled}
              onChange={(e) =>
                updateProfile({ smsRemindersEnabled: e.target.checked })
              }
              className="h-4.5 w-4.5 accent-[#1E4D3B] cursor-pointer"
            />
          </div>
        </Card>

        {/* Menu List */}
        <Card className="divide-y divide-[#EFECE4] p-0 overflow-hidden">
          {menuItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className="w-full min-h-[54px] flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-[#FAF8F2] cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className="h-4.5 w-4.5 text-[#1E4D3B] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium text-[#172B22]">{item.label}</p>
                    <p className="truncate text-[11px] text-[#52665C]">{item.sub}</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#6E8076] shrink-0" />
              </button>
            )
          })}
        </Card>

        {/* Privacy & Logout */}
        <Card className="p-3.5 flex items-center gap-2.5 text-[12px] text-[#52665C]">
          <Shield className="h-4 w-4 text-[#1E4D3B] shrink-0" />
          <span>
            Demo mode: All bookings and profile details stay on this device. No personal data is transmitted.
          </span>
        </Card>

        {!state.customer.isGuest && (
          <Button
            variant="outline"
            size="md"
            fullWidth
            className="text-[#B42318] border-[#F5CCC9]"
            onClick={() => setLogoutOpen(true)}
          >
            <LogOut className="h-4 w-4" />
            Log Out
          </Button>
        )}
      </div>

      <BottomSheet
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Personal Information"
      >
        <div className="space-y-3.5">
          <Input
            label="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            label="Phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <Button variant="primary" size="lg" fullWidth onClick={handleSaveProfile}>
            Save Changes
          </Button>
        </div>
      </BottomSheet>

      <ConfirmDialog
        open={logoutOpen}
        title="Log Out?"
        description="You can sign back in anytime. Your saved demo bookings will remain on this device."
        confirmLabel="Log Out"
        tone="danger"
        onConfirm={handleLogout}
        onCancel={() => setLogoutOpen(false)}
      />
    </AppShell>
  )
}

export function SupportScreen() {
  return (
    <AppShell
      hideBottomNav
      header={
        <AppHeader
          title="Help & Contact"
          subtitle="Stanley Pond Farm Support"
          showBack
        />
      }
    >
      <div className="space-y-4 px-4 py-4 pb-8 animate-screen-enter">
        <Card className="p-4 space-y-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1E4D3B]">
              Farm Contact
            </p>
            <h2 className="mt-0.5 text-[17px] font-bold text-[#172B22]">
              {FARM_INFO.contactName} — {FARM_INFO.name}
            </h2>
          </div>

          <div className="space-y-2.5 text-[13px]">
            <a
              href={`tel:${FARM_INFO.phoneRaw}`}
              className="flex items-center justify-between rounded-xl border border-[#E5E0D5] bg-[#FAF8F2] p-3 text-[#172B22]"
            >
              <span className="flex items-center gap-2 font-medium">
                <Phone className="h-4 w-4 text-[#1E4D3B]" />
                {FARM_INFO.phone}
              </span>
              <ExternalLink className="h-3.5 w-3.5 text-[#52665C]" />
            </a>

            <a
              href={`mailto:${FARM_INFO.email}`}
              className="flex items-center justify-between rounded-xl border border-[#E5E0D5] bg-[#FAF8F2] p-3 text-[#172B22]"
            >
              <span className="flex items-center gap-2 font-medium truncate">
                <Mail className="h-4 w-4 text-[#1E4D3B] shrink-0" />
                {FARM_INFO.email}
              </span>
              <ExternalLink className="h-3.5 w-3.5 text-[#52665C] shrink-0" />
            </a>

            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(FARM_INFO.address)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-xl border border-[#E5E0D5] bg-[#FAF8F2] p-3 text-[#172B22]"
            >
              <span className="flex items-start gap-2 font-medium">
                <MapPin className="h-4 w-4 text-[#1E4D3B] shrink-0 mt-0.5" />
                <span>{FARM_INFO.address}</span>
              </span>
              <ExternalLink className="h-3.5 w-3.5 text-[#52665C] shrink-0" />
            </a>
          </div>
        </Card>
      </div>
    </AppShell>
  )
}

export function FaqsScreen() {
  const faqs = [
    {
      q: 'Do we need to bring fishing gear?',
      a: 'Yes! Fishing in our two stocked catch-and-release ponds is included in party packages, and guests bring their own bait and tackle.',
    },
    {
      q: 'What are the weekend & weekday U-Pick hours?',
      a: 'Weekend Fun Zone & U-Pick is Saturday 10 AM–4 PM and Sunday 12 PM–4 PM ($15/person, ages 2 & under free). Weekday U-Pick is Tuesday & Thursday 8 AM–10 AM ($15/person, picker’s cup included).',
    },
    {
      q: 'How does Red Barn setup and cleanup work?',
      a: 'Red Barn Package A ($500) and Package B ($600) include 4 hours of event time, with setup and cleanup outside the 4-hour event period.',
    },
    {
      q: 'Are deposits and reschedules automatic?',
      a: 'In this demo app, deposit checkout is simulated and reschedule or cancellation requests are submitted for farm team policy review.',
    },
  ]

  return (
    <AppShell
      hideBottomNav
      header={<AppHeader title="FAQs & Policies" showBack />}
    >
      <div className="space-y-3 px-4 py-4 pb-8 animate-screen-enter">
        {faqs.map((item) => (
          <Card key={item.q} className="p-4 space-y-1.5">
            <h2 className="text-[14px] font-semibold text-[#172B22]">{item.q}</h2>
            <p className="text-[13px] leading-relaxed text-[#52665C]">{item.a}</p>
          </Card>
        ))}
      </div>
    </AppShell>
  )
}

export function AboutScreen() {
  return (
    <AppShell
      hideBottomNav
      header={<AppHeader title="About Stanley Pond Farm" showBack />}
    >
      <div className="space-y-4 px-4 py-4 pb-8 animate-screen-enter">
        <Card className="overflow-hidden p-0">
          <img
            src="https://www.stanleypondfarm.com/assets/about-jumping-pillow-B7gEIvWc.jpg"
            alt="Stanley Pond Farm"
            className="h-44 w-full object-cover"
          />
          <div className="p-4 space-y-2">
            <h2 className="text-[17px] font-bold text-[#172B22]">{FARM_INFO.name}</h2>
            <p className="text-[13px] leading-relaxed text-[#52665C]">
              Located in Astatula, Florida, Stanley Pond Farm offers family-friendly Fun Zone attractions, U-Pick sunflower & zinnia fields, stocked catch-and-release fishing ponds, and private air-conditioned & covered barn party venues.
            </p>
            <p className="text-[12px] text-[#52665C]">{FARM_INFO.address}</p>
          </div>
        </Card>
      </div>
    </AppShell>
  )
}

export function SavedPackagesScreen() {
  const navigate = useNavigate()
  const { state, toggleFavorite } = useApp()
  const saved = PARTY_PACKAGES.filter((p) => state.favorites.includes(p.id))

  return (
    <AppShell
      hideBottomNav
      header={<AppHeader title="Saved Packages" showBack />}
    >
      <div className="space-y-3 px-4 py-4 pb-8 animate-screen-enter">
        {saved.length === 0 ? (
          <Card className="py-10 text-center space-y-3">
            <p className="text-[14px] font-semibold text-[#172B22]">
              No saved packages yet
            </p>
            <Button onClick={() => navigate('/explore')}>Explore Packages</Button>
          </Card>
        ) : (
          saved.map((pkg) => (
            <Card key={pkg.id} className="p-3.5 flex items-center justify-between gap-3">
              <div
                className="min-w-0 flex-1 cursor-pointer"
                onClick={() => navigate(`/packages/${pkg.id}`)}
              >
                <p className="text-[14px] font-semibold text-[#172B22]">{pkg.name}</p>
                <p className="text-[12px] text-[#52665C]">
                  {formatCurrency(pkg.basePrice)} • {pkg.includedGuestsLabel}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => toggleFavorite(pkg.id)}
              >
                Remove
              </Button>
            </Card>
          ))
        )}
      </div>
    </AppShell>
  )
}

export function PaymentHistoryScreen() {
  const { state } = useApp()

  return (
    <AppShell
      hideBottomNav
      header={<AppHeader title="Payment History" subtitle="Demo receipts" showBack />}
    >
      <div className="space-y-3 px-4 py-4 pb-8 animate-screen-enter">
        {state.payments.map((pay) => (
          <Card key={pay.id} className="p-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Badge
                  tone={
                    pay.status === 'Succeeded'
                      ? 'success'
                      : pay.status === 'Failed'
                        ? 'error'
                        : 'warning'
                  }
                >
                  {pay.status}
                </Badge>
                <span className="text-[11px] text-[#52665C]">{pay.dateISO}</span>
              </div>
              <p className="mt-1 text-[13px] font-semibold text-[#172B22]">
                {pay.methodLabel}
              </p>
              <p className="text-[11px] text-[#52665C] truncate">
                {pay.reference} {pay.note ? `• ${pay.note}` : ''}
              </p>
            </div>
            <p className="text-[15px] font-bold text-[#172B22] tabular-nums shrink-0">
              {formatCurrency(pay.amount)}
            </p>
          </Card>
        ))}
      </div>
    </AppShell>
  )
}
