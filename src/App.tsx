import { useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useSearchParams } from 'react-router-dom'
import { DeviceWrapper } from '@/components/layout/DeviceWrapper'
import { AppProvider, useApp } from '@/context/AppContext'
import { OverlayProvider, useOverlay } from '@/context/OverlayContext'
import { ActivitiesListScreen, ActivityDetailScreen } from '@/features/activities/ActivitiesScreens'
import { AuthFlow } from '@/features/auth/AuthFlow'
import { BarnsFacilitiesScreen } from '@/features/barns/BarnsFacilitiesScreen'
import { BookEntryScreen } from '@/features/book/BookEntryScreen'
import { PartyBookingFlowScreen } from '@/features/book/PartyBookingFlowScreen'
import { BookingDetailScreen } from '@/features/bookings/BookingDetailScreen'
import { BookingsScreen } from '@/features/bookings/BookingsScreen'
import {
  ConsultationScreen,
  SpecialEnquiryScreen,
} from '@/features/enquiries/EnquiriesAndConsultationScreens'
import {
  FishingScreen,
  GalleryProductsScreen,
  UPickScreen,
} from '@/features/experiences/ExperiencesScreens'
import { ExploreScreen } from '@/features/explore/ExploreScreen'
import { HomeScreen } from '@/features/home/HomeScreen'
import { NotificationsScreen } from '@/features/notifications/NotificationsScreen'
import { OnboardingScreen } from '@/features/onboarding/OnboardingScreen'
import { PackageDetailScreen } from '@/features/packages/PackageDetailScreen'
import {
  AboutScreen,
  FaqsScreen,
  PaymentHistoryScreen,
  ProfileScreen,
  SavedPackagesScreen,
  SupportScreen,
} from '@/features/profile/ProfileScreens'
import { VisitPlannerScreen } from '@/features/visits/VisitPlannerScreen'

function AuthRouteWrapper() {
  const [searchParams] = useSearchParams()
  const returnTo = searchParams.get('returnTo') || '/'
  return <AuthFlow initialMode="welcome" returnTo={returnTo} />
}

function AppRoutes() {
  const { state } = useApp()

  return (
    <Routes>
      <Route
        path="/"
        element={state.hasSeenWelcome ? <HomeScreen /> : <OnboardingScreen />}
      />
      <Route path="/onboarding" element={<OnboardingScreen />} />
      <Route path="/auth" element={<AuthRouteWrapper />} />
      <Route path="/splash" element={<AuthFlow initialMode="splash" />} />

      <Route path="/explore" element={<ExploreScreen />} />
      <Route path="/packages/:packageId" element={<PackageDetailScreen />} />

      <Route path="/book" element={<BookEntryScreen />} />
      <Route path="/book/party" element={<PartyBookingFlowScreen />} />

      <Route path="/bookings" element={<BookingsScreen />} />
      <Route path="/bookings/:bookingId" element={<BookingDetailScreen />} />

      <Route path="/visit" element={<VisitPlannerScreen />} />
      <Route path="/activities" element={<ActivitiesListScreen />} />
      <Route path="/activities/:activityId" element={<ActivityDetailScreen />} />
      <Route path="/barns" element={<BarnsFacilitiesScreen />} />
      <Route path="/u-pick" element={<UPickScreen />} />
      <Route path="/fishing" element={<FishingScreen />} />
      <Route path="/gallery" element={<GalleryProductsScreen />} />

      <Route path="/enquiries" element={<SpecialEnquiryScreen />} />
      <Route path="/consultation" element={<ConsultationScreen />} />
      <Route path="/notifications" element={<NotificationsScreen />} />

      <Route path="/profile" element={<ProfileScreen />} />
      <Route path="/profile/saved" element={<SavedPackagesScreen />} />
      <Route path="/profile/payments" element={<PaymentHistoryScreen />} />
      <Route path="/profile/support" element={<SupportScreen />} />
      <Route path="/profile/faqs" element={<FaqsScreen />} />
      <Route path="/profile/about" element={<AboutScreen />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function AppFrame() {
  const [showFrame, setShowFrame] = useState(true)
  const { resetDemoData } = useApp()
  const { showToast } = useOverlay()

  const handleResetDemo = () => {
    resetDemoData()
    showToast('Demo data reset', 'info', 'Restored initial Stanley Pond Farm state.')
  }

  return (
    <DeviceWrapper
      showFrame={showFrame}
      onToggleFrame={() => setShowFrame((f) => !f)}
      onResetDemo={handleResetDemo}
    >
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </DeviceWrapper>
  )
}

export function App() {
  return (
    <OverlayProvider>
      <AppProvider>
        <AppFrame />
      </AppProvider>
    </OverlayProvider>
  )
}

export default App
