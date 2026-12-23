import { DEMO_CHECKOUT_CONFIG, OPTION_2_PRICING_VARIANTS } from '@/data/farmData'
import type { BarnVenue, PartyPackage, PricingBreakdown } from '@/types'

export interface PricingInput {
  pkg: PartyPackage
  barn?: BarnVenue
  childrenCount: number
  adultsCount: number
  totalGuestsInput: number
  flowerPickersCount: number
  option2Variant?: 'catalogue-demo' | 'booking-page-demo'
}

export function calculatePackagePricing({
  pkg,
  barn,
  childrenCount,
  adultsCount,
  totalGuestsInput,
  flowerPickersCount,
  option2Variant = 'catalogue-demo',
}: PricingInput): PricingBreakdown {
  let basePrice = pkg.basePrice
  let additionalChildrenCount = 0
  let additionalChildrenCost = 0
  let additionalAdultsCount = 0
  let additionalAdultsCost = 0
  let additionalGuestsCount = 0
  let additionalGuestsCost = 0
  let totalAttendance = 0

  if (pkg.pricingMode === 'kids-base-free-adults') {
    // Option 1: Base $200 covers 10 children; extra children $15 each; adults free
    const safeChildren = Math.max(0, childrenCount)
    const safeAdults = Math.max(0, adultsCount)
    const included = pkg.includedChildren ?? 10
    additionalChildrenCount = Math.max(0, safeChildren - included)
    additionalChildrenCost = additionalChildrenCount * (pkg.extraChildPrice ?? 15)
    totalAttendance = safeChildren + safeAdults
  } else if (pkg.pricingMode === 'split-kids-adults') {
    // Option 2: Conflicting website pricing — use selected demo configuration
    const safeChildren = Math.max(0, childrenCount)
    const safeAdults = Math.max(0, adultsCount)
    const variant = OPTION_2_PRICING_VARIANTS[option2Variant]

    if (variant.id === 'booking-page-demo') {
      basePrice = 0
      additionalChildrenCount = safeChildren
      additionalChildrenCost = safeChildren * (variant.perChildFlat ?? 15)
      additionalAdultsCount = safeAdults
      additionalAdultsCost = safeAdults * (variant.perAdultFlat ?? 10)
    } else {
      basePrice = variant.baseChildrenPrice + (safeAdults > 0 ? variant.baseAdultsPrice : 0)
      additionalChildrenCount = Math.max(0, safeChildren - variant.includedChildren)
      additionalChildrenCost = additionalChildrenCount * variant.extraChildPrice
      additionalAdultsCount = Math.max(0, safeAdults - variant.includedAdults)
      additionalAdultsCost = additionalAdultsCount * variant.extraAdultPrice
    }
    totalAttendance = safeChildren + safeAdults
  } else {
    // Option 3, Adult Party, Red Barn A & B: Base covers N total guests; extra guests $5 or $10
    const safeGuests = Math.max(0, totalGuestsInput)
    const included = pkg.includedTotalGuests ?? 10
    additionalGuestsCount = Math.max(0, safeGuests - included)
    additionalGuestsCost = additionalGuestsCount * (pkg.extraGuestPrice ?? 5)
    totalAttendance = safeGuests
  }

  // Optional flower picking ($5 per picker for Option 3 & Adult Party)
  const validPickers =
    pkg.optionalFlowerPickingPrice !== null
      ? Math.min(Math.max(0, flowerPickersCount), totalAttendance)
      : 0
  const flowerPickingCost =
    pkg.optionalFlowerPickingPrice !== null ? validPickers * pkg.optionalFlowerPickingPrice : 0

  const venueCharge = barn?.additionalCharge ?? 0

  const subtotal =
    basePrice +
    additionalChildrenCost +
    additionalAdultsCost +
    additionalGuestsCost +
    flowerPickingCost +
    venueCharge

  const taxRate = DEMO_CHECKOUT_CONFIG.taxRate
  const taxAmount = Math.round(subtotal * taxRate * 100) / 100
  const serviceFee = DEMO_CHECKOUT_CONFIG.serviceFee
  const totalAmount = Math.round((subtotal + taxAmount + serviceFee) * 100) / 100
  const depositAmount =
    Math.round(totalAmount * DEMO_CHECKOUT_CONFIG.depositPercentage * 100) / 100
  const remainingBalance = Math.round((totalAmount - depositAmount) * 100) / 100

  return {
    basePrice,
    additionalChildrenCount,
    additionalChildrenCost,
    additionalAdultsCount,
    additionalAdultsCost,
    additionalGuestsCount,
    additionalGuestsCost,
    flowerPickersCount: validPickers,
    flowerPickingCost,
    venueCharge,
    subtotal,
    taxRate,
    taxAmount,
    serviceFee,
    totalAmount,
    depositAmount,
    remainingBalance,
    totalAttendance,
  }
}
