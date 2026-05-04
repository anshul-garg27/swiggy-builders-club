// Fixture data: Dineout (table-booking) venues.
// Higher-end, bookable, real Indian dining brands.

export interface DineoutSlot {
  slot_time: string; // ISO timestamp
  seats_available: number;
}

export interface DineoutVenue {
  venue_id: string;
  name: string;
  cuisines: string[];
  city: string;
  pincode: string;
  rating: number;
  price_for_two: number;
  has_private_dining: boolean;
  vegetarian_options: boolean;
  offer?: string;
}

export const DINEOUT_VENUES: DineoutVenue[] = [
  {
    venue_id: "dv_001",
    name: "Indian Accent",
    cuisines: ["Modern Indian", "Fine Dining"],
    city: "New Delhi",
    pincode: "110003",
    rating: 4.8,
    price_for_two: 6000,
    has_private_dining: true,
    vegetarian_options: true,
    offer: "20% off on food bill on weekdays",
  },
  {
    venue_id: "dv_002",
    name: "Farzi Cafe",
    cuisines: ["Modern Indian", "Fusion"],
    city: "New Delhi",
    pincode: "110017",
    rating: 4.4,
    price_for_two: 2500,
    has_private_dining: false,
    vegetarian_options: true,
    offer: "Complimentary dessert for parties of 4+",
  },
  {
    venue_id: "dv_003",
    name: "The Bombay Canteen",
    cuisines: ["Modern Indian", "Regional"],
    city: "Mumbai",
    pincode: "400013",
    rating: 4.6,
    price_for_two: 3500,
    has_private_dining: false,
    vegetarian_options: true,
  },
  {
    venue_id: "dv_004",
    name: "Toit Brewpub",
    cuisines: ["Continental", "Brewpub"],
    city: "Bangalore",
    pincode: "560038",
    rating: 4.5,
    price_for_two: 2200,
    has_private_dining: false,
    vegetarian_options: true,
    offer: "Happy Hours 4pm-7pm on weekdays",
  },
  {
    venue_id: "dv_005",
    name: "Olive Bar & Kitchen",
    cuisines: ["Mediterranean", "European"],
    city: "New Delhi",
    pincode: "110030",
    rating: 4.5,
    price_for_two: 4500,
    has_private_dining: true,
    vegetarian_options: true,
  },
  {
    venue_id: "dv_006",
    name: "Ziya by Vineet Bhatia (The Oberoi)",
    cuisines: ["Modern Indian", "Fine Dining"],
    city: "Mumbai",
    pincode: "400039",
    rating: 4.7,
    price_for_two: 7500,
    has_private_dining: true,
    vegetarian_options: true,
  },
  {
    venue_id: "dv_007",
    name: "Absolute Barbecues",
    cuisines: ["Grill", "International"],
    city: "Hyderabad",
    pincode: "500081",
    rating: 4.3,
    price_for_two: 1800,
    has_private_dining: false,
    vegetarian_options: true,
    offer: "Buy 1 Get 1 on weekday lunches",
  },
  {
    venue_id: "dv_008",
    name: "Saptami (Novotel)",
    cuisines: ["Multi-cuisine", "Buffet"],
    city: "Chennai",
    pincode: "600041",
    rating: 4.4,
    price_for_two: 3200,
    has_private_dining: true,
    vegetarian_options: true,
  },
];

export function searchDineout(opts: {
  query?: string;
  cuisine?: string;
  location?: string;
  max_price?: number;
  max_results?: number;
}): DineoutVenue[] {
  let results = [...DINEOUT_VENUES];
  const q = opts.query?.toLowerCase();
  const cuisine = opts.cuisine?.toLowerCase();
  const loc = opts.location?.toLowerCase();

  if (q) {
    results = results.filter(
      (v) => v.name.toLowerCase().includes(q) || v.cuisines.some((c) => c.toLowerCase().includes(q))
    );
  }
  if (cuisine) {
    results = results.filter((v) => v.cuisines.some((c) => c.toLowerCase().includes(cuisine)));
  }
  if (loc) {
    results = results.filter((v) => v.city.toLowerCase().includes(loc) || v.pincode === opts.location);
  }
  if (opts.max_price !== undefined) {
    results = results.filter((v) => v.price_for_two <= opts.max_price!);
  }
  return results.slice(0, opts.max_results ?? 10);
}

export function findVenue(id: string): DineoutVenue | undefined {
  return DINEOUT_VENUES.find((v) => v.venue_id === id);
}

// Generates realistic slot availability for a given date and party size.
// Deterministic by (venue_id + date) so demos are reproducible.
export function generateSlots(venueId: string, date: string, partySize: number): DineoutSlot[] {
  const baseSeed = venueId.charCodeAt(venueId.length - 1) + date.length;
  const times = ["12:30", "13:00", "13:30", "19:00", "19:30", "20:00", "20:30", "21:00"];
  return times.map((time, i) => {
    const pseudo = (baseSeed + i * 7) % 20;
    const seatsAvailable = Math.max(0, 20 - pseudo - partySize);
    return {
      slot_time: `${date}T${time}:00+05:30`,
      seats_available: seatsAvailable,
    };
  });
}
