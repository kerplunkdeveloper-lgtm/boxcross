// Ticket catalogue for the New Year party. Prices are decided HERE on the
// server — the browser only says which ticket and how many people.
//
// GROUP pricing is not final yet: set NEWYEAR_GROUP_PRICE (₹ per person) and
// NEWYEAR_GROUP_MIN (minimum people) in .env. Until then group tickets can
// only be enquired about, not paid for.
const groupPrice = Number(process.env.NEWYEAR_GROUP_PRICE) || 0;
const groupMin = Number(process.env.NEWYEAR_GROUP_MIN) || 0;

module.exports = {
  eventName: "Fitness Rave 2027",
  eventDate: "31 Dec 2026",
  MAX_GROUP_PEOPLE: 50,
  tickets: {
    solo: { label: "Solo", people: 1, price: Number(process.env.NEWYEAR_SOLO_PRICE) || 2499, regularPrice: 3499, perPerson: false },
    couple: { label: "Couple", people: 2, price: 4999, perPerson: false },
    group: {
      label: "Group",
      min: groupMin,
      price: groupPrice, // per person
      perPerson: true,
      payable: groupPrice > 0 && groupMin > 1,
    },
  },
};
