import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  BARN_VENUES,
  DEMO_BLOCKED_DATES_BY_BARN,
  INITIAL_BOOKINGS,
  INITIAL_CUSTOMER_PROFILE,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAYMENTS,
  PARTY_PACKAGES,
} from '@/data/farmData'
import type {
  AppNotification,
  Booking,
  BookingDraft,
  BookingStatus,
  ConsultationRequest,
  CustomerProfile,
  PaymentRecord,
  PaymentStatus,
  SpecialEventEnquiry,
  VisitPlan,
} from '@/types'
import { getTodayEasternISO } from '@/utils/format'
import { calculatePackagePricing } from '@/utils/pricing'

const STORAGE_KEY = 'stanley_pond_farm_app_v1'

interface PersistedState {
  isAuthenticated: boolean
  hasSeenWelcome: boolean
  customer: CustomerProfile
  bookings: Booking[]
  payments: PaymentRecord[]
  favorites: string[]
  compareIds: string[]
  visitPlans: VisitPlan[]
  enquiries: SpecialEventEnquiry[]
  consultations: ConsultationRequest[]
  notifications: AppNotification[]
  bookingDraft: BookingDraft
}

const DEFAULT_DRAFT: BookingDraft = {
  packageId: 'pkg-option-1',
  childrenCount: 10,
  adultsCount: 5,
  totalGuestsInput: 30,
  barnId: 'barn-pavilion-a',
  dateISO: '2027-01-16',
  timeSlot: '10:00 AM – 2:00 PM (Demo Slot)',
  flowerPickersCount: 0,
  eventName: '',
  eventType: "Kids' Birthday Party",
  celebrantName: '',
  specialRequirements: '',
  additionalNotes: '',
  customerName: INITIAL_CUSTOMER_PROFILE.fullName,
  customerEmail: INITIAL_CUSTOMER_PROFILE.email,
  customerPhone: INITIAL_CUSTOMER_PROFILE.phone,
  option2Variant: 'catalogue-demo',
}

function getDefaultState(): PersistedState {
  return {
    isAuthenticated: true,
    hasSeenWelcome: false,
    customer: INITIAL_CUSTOMER_PROFILE,
    bookings: INITIAL_BOOKINGS,
    payments: INITIAL_PAYMENTS,
    favorites: ['pkg-option-1', 'pkg-red-barn-b'],
    compareIds: [],
    visitPlans: [],
    enquiries: [],
    consultations: [],
    notifications: INITIAL_NOTIFICATIONS,
    bookingDraft: DEFAULT_DRAFT,
  }
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return getDefaultState()
    const parsed = JSON.parse(raw) as Partial<PersistedState>
    const base = getDefaultState()
    return {
      ...base,
      ...parsed,
      customer: { ...base.customer, ...parsed.customer },
      bookingDraft: { ...base.bookingDraft, ...parsed.bookingDraft },
    }
  } catch {
    return getDefaultState()
  }
}

interface AppContextValue {
  state: PersistedState
  unreadNotificationCount: number
  login: (email: string, remember?: boolean) => void
  register: (data: { fullName: string; email: string; phone: string }) => void
  continueAsGuest: () => void
  logout: () => void
  completeWelcome: () => void
  updateProfile: (updates: Partial<CustomerProfile>) => void
  toggleFavorite: (packageId: string) => void
  toggleCompare: (packageId: string) => { added: boolean; limitReached: boolean }
  clearCompare: () => void
  startBookingForPackage: (packageId: string) => void
  updateBookingDraft: (updates: Partial<BookingDraft>) => void
  selectPackageInDraft: (packageId: string) => void
  isBarnDateAvailable: (barnId: string, dateISO: string) => boolean
  createBookingWithPayment: (params: {
    outcome: 'success' | 'pending'
    methodLabel: string
  }) => Booking
  recordFailedPaymentAttempt: (methodLabel: string, reason: string) => void
  requestBookingReschedule: (bookingId: string, requestedDate: string, note: string) => void
  requestBookingCancellation: (bookingId: string, reason: string) => void
  saveVisitPlan: (plan: Omit<VisitPlan, 'id' | 'createdAtISO'>) => VisitPlan
  submitEnquiry: (
    enquiry: Omit<SpecialEventEnquiry, 'id' | 'reference' | 'status' | 'createdAtISO'>
  ) => SpecialEventEnquiry
  submitConsultation: (
    req: Omit<ConsultationRequest, 'id' | 'reference' | 'status' | 'createdAtISO'>
  ) => ConsultationRequest
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  resetDemoData: () => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadInitialState())

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage quota errors
    }
  }, [state])

  const unreadNotificationCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  )

  const login = useCallback((email: string, remember = true) => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      hasSeenWelcome: true,
      customer: {
        ...prev.customer,
        email: email.trim() || prev.customer.email,
        isGuest: false,
        rememberLogin: remember,
      },
      bookingDraft: {
        ...prev.bookingDraft,
        customerName: prev.customer.fullName,
        customerEmail: email.trim() || prev.customer.email,
        customerPhone: prev.customer.phone,
      },
    }))
  }, [])

  const register = useCallback(
    (data: { fullName: string; email: string; phone: string }) => {
      setState((prev) => ({
        ...prev,
        isAuthenticated: true,
        hasSeenWelcome: true,
        customer: {
          ...prev.customer,
          id: `cust-${Date.now()}`,
          fullName: data.fullName.trim(),
          email: data.email.trim(),
          phone: data.phone.trim(),
          isGuest: false,
          rememberLogin: true,
        },
        bookingDraft: {
          ...prev.bookingDraft,
          customerName: data.fullName.trim(),
          customerEmail: data.email.trim(),
          customerPhone: data.phone.trim(),
        },
      }))
    },
    []
  )

  const continueAsGuest = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
      hasSeenWelcome: true,
      customer: {
        ...prev.customer,
        isGuest: true,
      },
    }))
  }, [])

  const logout = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
      hasSeenWelcome: true,
      customer: {
        ...prev.customer,
        isGuest: true,
      },
    }))
  }, [])

  const completeWelcome = useCallback(() => {
    setState((prev) => ({ ...prev, hasSeenWelcome: true }))
  }, [])

  const updateProfile = useCallback((updates: Partial<CustomerProfile>) => {
    setState((prev) => {
      const nextCustomer = { ...prev.customer, ...updates }
      return {
        ...prev,
        customer: nextCustomer,
        bookingDraft: {
          ...prev.bookingDraft,
          customerName: nextCustomer.fullName,
          customerEmail: nextCustomer.email,
          customerPhone: nextCustomer.phone,
        },
      }
    })
  }, [])

  const toggleFavorite = useCallback((packageId: string) => {
    setState((prev) => {
      const exists = prev.favorites.includes(packageId)
      return {
        ...prev,
        favorites: exists
          ? prev.favorites.filter((id) => id !== packageId)
          : [...prev.favorites, packageId],
      }
    })
  }, [])

  const toggleCompare = useCallback(
    (packageId: string): { added: boolean; limitReached: boolean } => {
      let result = { added: false, limitReached: false }
      setState((prev) => {
        if (prev.compareIds.includes(packageId)) {
          result = { added: false, limitReached: false }
          return {
            ...prev,
            compareIds: prev.compareIds.filter((id) => id !== packageId),
          }
        }
        if (prev.compareIds.length >= 3) {
          result = { added: false, limitReached: true }
          return prev
        }
        result = { added: true, limitReached: false }
        return {
          ...prev,
          compareIds: [...prev.compareIds, packageId],
        }
      })
      return result
    },
    []
  )

  const clearCompare = useCallback(() => {
    setState((prev) => ({ ...prev, compareIds: [] }))
  }, [])

  const buildDraftForPackage = (
    packageId: string,
    prevDraft: BookingDraft,
    customer: CustomerProfile
  ): BookingDraft => {
    const pkg = PARTY_PACKAGES.find((p) => p.id === packageId) ?? PARTY_PACKAGES[0]
    const defaultBarn =
      pkg.assignedBarnId ??
      (pkg.eligibleBarnIds.includes(prevDraft.barnId)
        ? prevDraft.barnId
        : pkg.eligibleBarnIds[0])

    return {
      ...prevDraft,
      packageId: pkg.id,
      barnId: defaultBarn,
      childrenCount: pkg.includedChildren ?? 10,
      adultsCount: pkg.pricingMode === 'split-kids-adults' ? 10 : 5,
      totalGuestsInput: pkg.includedTotalGuests ?? 10,
      flowerPickersCount: 0, // Reset incompatible add-on selections
      eventType:
        pkg.category === 'adult-party'
          ? 'Adult Party'
          : pkg.category === 'red-barn'
            ? 'Red Barn Event'
            : "Kids' Birthday Party",
      customerName: customer.isGuest ? prevDraft.customerName : customer.fullName,
      customerEmail: customer.isGuest ? prevDraft.customerEmail : customer.email,
      customerPhone: customer.isGuest ? prevDraft.customerPhone : customer.phone,
    }
  }

  const startBookingForPackage = useCallback((packageId: string) => {
    setState((prev) => ({
      ...prev,
      bookingDraft: buildDraftForPackage(packageId, prev.bookingDraft, prev.customer),
    }))
  }, [])

  const selectPackageInDraft = useCallback((packageId: string) => {
    setState((prev) => ({
      ...prev,
      bookingDraft: buildDraftForPackage(packageId, prev.bookingDraft, prev.customer),
    }))
  }, [])

  const updateBookingDraft = useCallback((updates: Partial<BookingDraft>) => {
    setState((prev) => ({
      ...prev,
      bookingDraft: { ...prev.bookingDraft, ...updates },
    }))
  }, [])

  const isBarnDateAvailable = useCallback(
    (barnId: string, dateISO: string): boolean => {
      if (!barnId || !dateISO) return false
      const today = getTodayEasternISO()
      if (dateISO < today) return false

      const blocked = DEMO_BLOCKED_DATES_BY_BARN[barnId] ?? []
      if (blocked.includes(dateISO)) return false

      // Prevent overlapping mock reservations for the same barn while allowing different barns
      const hasConflict = state.bookings.some(
        (b) =>
          b.barnId === barnId &&
          b.dateISO === dateISO &&
          b.bookingStatus !== 'Cancelled'
      )
      return !hasConflict
    },
    [state.bookings]
  )

  const createBookingWithPayment = useCallback(
    ({
      outcome,
      methodLabel,
    }: {
      outcome: 'success' | 'pending'
      methodLabel: string
    }): Booking => {
      const pkg =
        PARTY_PACKAGES.find((p) => p.id === state.bookingDraft.packageId) ??
        PARTY_PACKAGES[0]
      const barn =
        BARN_VENUES.find((b) => b.id === state.bookingDraft.barnId) ?? BARN_VENUES[0]

      // Calculate pricing dynamically from current draft
      const pricing = calculatePackagePricing({
        pkg,
        barn,
        childrenCount: state.bookingDraft.childrenCount,
        adultsCount: state.bookingDraft.adultsCount,
        totalGuestsInput: state.bookingDraft.totalGuestsInput,
        flowerPickersCount: state.bookingDraft.flowerPickersCount,
        option2Variant: state.bookingDraft.option2Variant,
      })

      const id = `bk-${Date.now()}`
      const reference = `SPF-2027-${Math.floor(1000 + Math.random() * 9000)}`
      const todayISO = getTodayEasternISO()

      const bookingStatus: BookingStatus =
        outcome === 'success' ? 'Confirmed' : 'Pending Review'
      const paymentStatus: PaymentStatus =
        outcome === 'success' ? 'Deposit Paid' : 'Pending Payment'

      const newBooking: Booking = {
        id,
        reference,
        packageId: pkg.id,
        packageName: pkg.name,
        barnId: barn.id,
        barnName: barn.name,
        dateISO: state.bookingDraft.dateISO,
        timeSlot: state.bookingDraft.timeSlot,
        durationLabel: pkg.durationLabel,
        childrenCount:
          pkg.pricingMode === 'total-guests' ? 0 : state.bookingDraft.childrenCount,
        adultsCount:
          pkg.pricingMode === 'total-guests' ? 0 : state.bookingDraft.adultsCount,
        totalGuests: pricing.totalAttendance,
        flowerPickersCount: pricing.flowerPickersCount,
        eventName:
          state.bookingDraft.eventName.trim() || `${pkg.shortName} Celebration`,
        eventType: state.bookingDraft.eventType,
        celebrantName: state.bookingDraft.celebrantName.trim() || undefined,
        specialRequirements:
          state.bookingDraft.specialRequirements.trim() || undefined,
        additionalNotes: state.bookingDraft.additionalNotes.trim() || undefined,
        customerName: state.bookingDraft.customerName.trim(),
        customerEmail: state.bookingDraft.customerEmail.trim(),
        customerPhone: state.bookingDraft.customerPhone.trim(),
        pricing,
        bookingStatus,
        paymentStatus,
        createdAtISO: todayISO,
      }

      const newPayment: PaymentRecord = {
        id: `pay-${Date.now()}`,
        bookingId: id,
        dateISO: todayISO,
        amount: pricing.depositAmount,
        methodLabel,
        status: outcome === 'success' ? 'Succeeded' : 'Pending',
        reference: `DEMO-TXN-${Math.floor(10000 + Math.random() * 90000)}`,
        note: `${outcome === 'success' ? 'Demo Deposit Paid' : 'Demo Payment Pending'} for ${reference}`,
      }

      const newNotif: AppNotification = {
        id: `notif-${Date.now()}`,
        title:
          outcome === 'success'
            ? `Booking Confirmed: ${reference}`
            : `Payment Pending: ${reference}`,
        message: `${newBooking.eventName} at ${barn.name} on ${newBooking.dateISO}.`,
        timestampLabel: 'Just now',
        read: false,
        category: 'booking',
        deepLink: `/bookings/${id}`,
      }

      setState((prev) => ({
        ...prev,
        bookings: [newBooking, ...prev.bookings],
        payments: [newPayment, ...prev.payments],
        notifications: [newNotif, ...prev.notifications],
      }))

      return newBooking
    },
    [state.bookingDraft]
  )

  const recordFailedPaymentAttempt = useCallback(
    (methodLabel: string, reason: string) => {
      const todayISO = getTodayEasternISO()
      const failedRecord: PaymentRecord = {
        id: `pay-fail-${Date.now()}`,
        bookingId: 'draft',
        dateISO: todayISO,
        amount: 0,
        methodLabel,
        status: 'Failed',
        reference: `DEMO-FAIL-${Math.floor(1000 + Math.random() * 9000)}`,
        note: reason,
      }
      setState((prev) => ({
        ...prev,
        payments: [failedRecord, ...prev.payments],
      }))
    },
    []
  )

  const requestBookingReschedule = useCallback(
    (bookingId: string, requestedDate: string, note: string) => {
      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                bookingStatus: 'Reschedule Requested',
                additionalNotes: `${b.additionalNotes ? b.additionalNotes + ' | ' : ''}Reschedule requested for ${requestedDate}${note ? `: ${note}` : ''}`,
              }
            : b
        ),
        notifications: [
          {
            id: `notif-${Date.now()}`,
            title: 'Reschedule Request Received',
            message: `Your reschedule request for ${requestedDate} is pending farm team review.`,
            timestampLabel: 'Just now',
            read: false,
            category: 'booking',
            deepLink: `/bookings/${bookingId}`,
          },
          ...prev.notifications,
        ],
      }))
    },
    []
  )

  const requestBookingCancellation = useCallback(
    (bookingId: string, reason: string) => {
      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                bookingStatus: 'Cancellation Requested',
                additionalNotes: `${b.additionalNotes ? b.additionalNotes + ' | ' : ''}Cancellation requested${reason ? `: ${reason}` : ''}`,
              }
            : b
        ),
        notifications: [
          {
            id: `notif-${Date.now()}`,
            title: 'Cancellation Request Submitted',
            message:
              'Your cancellation request has been sent to Stanley Pond Farm for policy review.',
            timestampLabel: 'Just now',
            read: false,
            category: 'booking',
            deepLink: `/bookings/${bookingId}`,
          },
          ...prev.notifications,
        ],
      }))
    },
    []
  )

  const saveVisitPlan = useCallback(
    (plan: Omit<VisitPlan, 'id' | 'createdAtISO'>): VisitPlan => {
      const created: VisitPlan = {
        ...plan,
        id: `visit-${Date.now()}`,
        createdAtISO: getTodayEasternISO(),
      }
      setState((prev) => ({
        ...prev,
        visitPlans: [created, ...prev.visitPlans],
      }))
      return created
    },
    []
  )

  const submitEnquiry = useCallback(
    (
      enquiry: Omit<SpecialEventEnquiry, 'id' | 'reference' | 'status' | 'createdAtISO'>
    ): SpecialEventEnquiry => {
      const created: SpecialEventEnquiry = {
        ...enquiry,
        id: `enq-${Date.now()}`,
        reference: `ENQ-${Math.floor(10000 + Math.random() * 90000)}`,
        status: 'Submitted',
        createdAtISO: getTodayEasternISO(),
      }
      setState((prev) => ({
        ...prev,
        enquiries: [created, ...prev.enquiries],
        notifications: [
          {
            id: `notif-${Date.now()}`,
            title: `Event Enquiry Received (${created.reference})`,
            message: `We received your ${created.eventType} enquiry for ${created.preferredDateISO}.`,
            timestampLabel: 'Just now',
            read: false,
            category: 'enquiry',
            deepLink: '/enquiries',
          },
          ...prev.notifications,
        ],
      }))
      return created
    },
    []
  )

  const submitConsultation = useCallback(
    (
      req: Omit<ConsultationRequest, 'id' | 'reference' | 'status' | 'createdAtISO'>
    ): ConsultationRequest => {
      const created: ConsultationRequest = {
        ...req,
        id: `con-${Date.now()}`,
        reference: `CON-${Math.floor(10000 + Math.random() * 90000)}`,
        status: 'Requested',
        createdAtISO: getTodayEasternISO(),
      }
      setState((prev) => ({
        ...prev,
        consultations: [created, ...prev.consultations],
        notifications: [
          {
            id: `notif-${Date.now()}`,
            title: `Consultation Requested (${created.reference})`,
            message: `20-min planning call requested for ${created.preferredDateISO}.`,
            timestampLabel: 'Just now',
            read: false,
            category: 'enquiry',
            deepLink: '/consultation',
          },
          ...prev.notifications,
        ],
      }))
      return created
    },
    []
  )

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }))
  }, [])

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }))
  }, [])

  const resetDemoData = useCallback(() => {
    const fresh = getDefaultState()
    setState(fresh)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh))
    } catch {
      // Ignore
    }
  }, [])

  return (
    <AppContext.Provider
      value={{
        state,
        unreadNotificationCount,
        login,
        register,
        continueAsGuest,
        logout,
        completeWelcome,
        updateProfile,
        toggleFavorite,
        toggleCompare,
        clearCompare,
        startBookingForPackage,
        updateBookingDraft,
        selectPackageInDraft,
        isBarnDateAvailable,
        createBookingWithPayment,
        recordFailedPaymentAttempt,
        requestBookingReschedule,
        requestBookingCancellation,
        saveVisitPlan,
        submitEnquiry,
        submitConsultation,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
