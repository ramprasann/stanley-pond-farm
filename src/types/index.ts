export type PackageCategory = 'kids-birthday' | 'adult-party' | 'red-barn'

export type GuestPricingMode =
  | 'kids-base-free-adults' // Option 1: Base covers N children, extra children $, adults free
  | 'split-kids-adults' // Option 2: Separate kids & adults pricing (with documented conflicting config)
  | 'total-guests' // Option 3, Adult Party, Red Barn A & B: Base covers N total guests, extra guests $

export interface Option2PricingVariant {
  id: 'catalogue-demo' | 'booking-page-demo'
  label: string
  description: string
  baseChildrenPrice: number
  includedChildren: number
  extraChildPrice: number
  baseAdultsPrice: number
  includedAdults: number
  extraAdultPrice: number
  perChildFlat?: number
  perAdultFlat?: number
}

export interface PartyPackage {
  id: string
  slug: string
  name: string
  shortName: string
  category: PackageCategory
  categoryLabel: string
  tagline: string
  description: string
  images: string[]
  basePrice: number
  includedGuestsLabel: string
  includedChildren?: number
  includedAdults?: number
  includedTotalGuests?: number
  extraChildPrice?: number
  extraAdultPrice?: number
  extraGuestPrice?: number
  adultsFree?: boolean
  pricingMode: GuestPricingMode
  durationHours: number | null // null = unverified / not specified
  durationLabel: string
  seatingType: 'covered-outdoor' | 'private-ac' | 'red-barn-ac'
  seatingLabel: string
  requiresBarnSelection: boolean
  assignedBarnId?: string
  eligibleBarnIds: string[]
  includedActivities: string[]
  excludedActivities: string[]
  optionalFlowerPickingPrice: number | null // $5 per picker if optional, null if included or excluded
  flowerPickingIncluded: boolean
  pickersCupIncluded: boolean
  setupCleanupNote?: string
  bookingRequirements: string[]
  pricingConfirmationNote?: string
  popular?: boolean
}

export interface BarnVenue {
  id: string
  name: string
  isDemoName: boolean
  image: string
  seatingType: 'Indoor' | 'Outdoor Covered'
  airConditioned: boolean
  capacity: number
  additionalCharge: number
  amenities: string[]
  compatiblePackageIds: string[]
  description: string
  isBookablePartyVenue: boolean
}

export interface FarmFacility {
  id: string
  name: string
  category: 'party-venue' | 'recreation' | 'nature'
  image: string
  description: string
  amenities: string[]
  isBookablePartyVenue: boolean
  eligiblePackages: string[]
}

export interface FarmActivity {
  id: string
  name: string
  slug: string
  image: string
  highlight?: string
  shortDescription: string
  fullDescription: string
  visitorInstructions: string[]
  includedInPackages: string[]
  excludedFromPackages: string[]
}

export type BookingStatus = 'Confirmed' | 'Pending Review' | 'Reschedule Requested' | 'Cancellation Requested' | 'Completed' | 'Cancelled'
export type PaymentStatus = 'Deposit Paid' | 'Paid in Full' | 'Pending Payment' | 'Payment Failed' | 'Refund Pending'

export interface PricingBreakdown {
  basePrice: number
  additionalChildrenCount: number
  additionalChildrenCost: number
  additionalAdultsCount: number
  additionalAdultsCost: number
  additionalGuestsCount: number
  additionalGuestsCost: number
  flowerPickersCount: number
  flowerPickingCost: number
  venueCharge: number
  subtotal: number
  taxRate: number
  taxAmount: number
  serviceFee: number
  totalAmount: number
  depositAmount: number
  remainingBalance: number
  totalAttendance: number
}

export interface PaymentRecord {
  id: string
  bookingId: string
  dateISO: string
  amount: number
  methodLabel: string
  status: 'Succeeded' | 'Failed' | 'Pending'
  reference: string
  note?: string
}

export interface Booking {
  id: string
  reference: string
  packageId: string
  packageName: string
  barnId: string
  barnName: string
  dateISO: string
  timeSlot: string
  durationLabel: string
  childrenCount: number
  adultsCount: number
  totalGuests: number
  flowerPickersCount: number
  eventName: string
  eventType: string
  celebrantName?: string
  specialRequirements?: string
  additionalNotes?: string
  customerName: string
  customerEmail: string
  customerPhone: string
  pricing: PricingBreakdown
  bookingStatus: BookingStatus
  paymentStatus: PaymentStatus
  createdAtISO: string
}

export interface VisitPlan {
  id: string
  visitType: 'weekend-fun-zone' | 'weekday-u-pick'
  dateISO: string
  adultsAndKidsOver2: number
  children2AndUnder: number
  estimatedAdmission: number
  notes?: string
  createdAtISO: string
}

export interface SpecialEventEnquiry {
  id: string
  reference: string
  eventType: string
  preferredDateISO: string
  estimatedGuests: number
  venuePreference: string
  customerName: string
  customerEmail: string
  customerPhone: string
  specialRequirements?: string
  status: 'Submitted' | 'Under Review' | 'Responded'
  createdAtISO: string
}

export interface ConsultationRequest {
  id: string
  reference: string
  preferredDateISO: string
  preferredTimeSlot: string
  eventType: string
  estimatedAttendance: number
  customerName: string
  customerEmail: string
  customerPhone: string
  discussionNotes?: string
  status: 'Requested' | 'Confirmed'
  createdAtISO: string
}

export interface AppNotification {
  id: string
  title: string
  message: string
  timestampLabel: string
  read: boolean
  category: 'booking' | 'payment' | 'enquiry' | 'farm'
  deepLink?: string
}

export interface CustomerProfile {
  id: string
  fullName: string
  email: string
  phone: string
  isGuest: boolean
  rememberLogin: boolean
  notificationsEnabled: boolean
  smsRemindersEnabled: boolean
  emailUpdatesEnabled: boolean
}

export interface BookingDraft {
  packageId: string
  childrenCount: number
  adultsCount: number
  totalGuestsInput: number
  barnId: string
  dateISO: string
  timeSlot: string
  flowerPickersCount: number
  eventName: string
  eventType: string
  celebrantName: string
  specialRequirements: string
  additionalNotes: string
  customerName: string
  customerEmail: string
  customerPhone: string
  option2Variant: 'catalogue-demo' | 'booking-page-demo'
}
