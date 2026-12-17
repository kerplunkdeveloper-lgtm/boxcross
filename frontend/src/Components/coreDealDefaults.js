// Fallback content used until the admin saves the deal from the dashboard.
// Programme ids must match the card ids in WorkFormatOffer.jsx.
export const DEFAULT_CORE_DEAL = {
  isActive: true,
  headingLine1: "The CORE Deal.",
  headingLine2: "Nothing to guess.",
  intro: "Everything you are buying, in one place.",
  rows: [
    { label: "Coached sessions", value: "[ADMIN: per week]" },
    { label: "Class booking", value: "[ADMIN: how members book]" },
    { label: "Start date", value: "[ADMIN: activation rule]" },
    { label: "Taxes / other charges", value: "[ADMIN: GST inclusive?]" },
    { label: "Bonus month", value: "[ADMIN: any conditions]" },
  ],
  membershipLabel: "CORE Membership",
  price: 14999,
  durationLine1: "12 months + 1 free",
  durationLine2: "13 months total",
  totalMonths: 13,
  programmes: [
    { id: "boxing", label: "Boxing", price: 0 },
    { id: "strength-training", label: "Strength", price: 0 },
    { id: "hyrox", label: "HYROX Training", price: 0 },
  ],
  joinHeadingLine1: "Your next 13 months",
  joinHeadingLine2: "Start with one decision.",
};
