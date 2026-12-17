export type Flight = {
  id: string;
  airline: string;
  origin: string;
  destination: string;
  date: string;
  departure: string;
  arrival: string;
  duration: string;
  price: number;
  stops: number;
};

export type Hotel = {
  id: string;
  name: string;
  destination: string;
  checkIn: string;
  nights: number;
  pricePerNight: number;
  totalPrice: number;
  rating: number;
  amenities: string[];
};

const flights: Flight[] = [
  {
    id: "FL-101",
    airline: "SkyWays",
    origin: "New York City",
    destination: "London",
    date: "2026-09-01",
    departure: "08:30",
    arrival: "20:15",
    duration: "7h 45m",
    price: 620,
    stops: 0,
  },
  {
    id: "FL-102",
    airline: "Atlantic Air",
    origin: "New York City",
    destination: "London",
    date: "2026-09-01",
    departure: "18:10",
    arrival: "06:40",
    duration: "7h 30m",
    price: 540,
    stops: 0,
  },
  {
    id: "FL-103",
    airline: "BudgetJet",
    origin: "New York City",
    destination: "London",
    date: "2026-09-01",
    departure: "13:45",
    arrival: "02:10",
    duration: "9h 25m",
    price: 410,
    stops: 1,
  },
  {
    id: "FL-201",
    airline: "Pacific Wings",
    origin: "San Francisco",
    destination: "Tokyo",
    date: "2026-09-01",
    departure: "11:00",
    arrival: "14:30",
    duration: "11h 30m",
    price: 890,
    stops: 0,
  },
  {
    id: "FL-202",
    airline: "Sunrise Airlines",
    origin: "San Francisco",
    destination: "Tokyo",
    date: "2026-09-01",
    departure: "22:15",
    arrival: "03:50",
    duration: "12h 35m",
    price: 760,
    stops: 1,
  },
  {
    id: "FL-301",
    airline: "EuroConnect",
    origin: "Paris",
    destination: "Barcelona",
    date: "2026-09-01",
    departure: "09:20",
    arrival: "11:05",
    duration: "1h 45m",
    price: 180,
    stops: 0,
  },
  {
    id: "FL-401",
    airline: "IndiGo Sky",
    origin: "Mumbai",
    destination: "Singapore",
    date: "2026-09-01",
    departure: "02:30",
    arrival: "09:45",
    duration: "5h 15m",
    price: 320,
    stops: 0,
  },
  {
    id: "FL-501",
    airline: "Southern Cross",
    origin: "Sydney",
    destination: "Tokyo",
    date: "2026-09-01",
    departure: "19:40",
    arrival: "02:20",
    duration: "9h 40m",
    price: 710,
    stops: 0,
  },
];

const hotels: Hotel[] = [
  {
    id: "HT-101",
    name: "The Thames View",
    destination: "London",
    checkIn: "2026-09-01",
    nights: 4,
    pricePerNight: 185,
    totalPrice: 740,
    rating: 4.5,
    amenities: ["breakfast", "wifi", "gym"],
  },
  {
    id: "HT-102",
    name: "Covent Garden Inn",
    destination: "London",
    checkIn: "2026-09-01",
    nights: 4,
    pricePerNight: 140,
    totalPrice: 560,
    rating: 4.2,
    amenities: ["wifi", "breakfast"],
  },
  {
    id: "HT-103",
    name: "Kings Cross Budget Stay",
    destination: "London",
    checkIn: "2026-09-01",
    nights: 4,
    pricePerNight: 95,
    totalPrice: 380,
    rating: 3.8,
    amenities: ["wifi"],
  },
  {
    id: "HT-201",
    name: "Shibuya Sky Hotel",
    destination: "Tokyo",
    checkIn: "2026-09-01",
    nights: 5,
    pricePerNight: 210,
    totalPrice: 1050,
    rating: 4.7,
    amenities: ["wifi", "gym", "spa"],
  },
  {
    id: "HT-202",
    name: "Asakusa Riverside",
    destination: "Tokyo",
    checkIn: "2026-09-01",
    nights: 5,
    pricePerNight: 160,
    totalPrice: 800,
    rating: 4.4,
    amenities: ["wifi", "breakfast"],
  },
  {
    id: "HT-301",
    name: "Gothic Quarter Suites",
    destination: "Barcelona",
    checkIn: "2026-09-01",
    nights: 3,
    pricePerNight: 150,
    totalPrice: 450,
    rating: 4.6,
    amenities: ["wifi", "pool", "breakfast"],
  },
  {
    id: "HT-401",
    name: "Marina Bay Lodge",
    destination: "Singapore",
    checkIn: "2026-09-01",
    nights: 4,
    pricePerNight: 175,
    totalPrice: 700,
    rating: 4.5,
    amenities: ["wifi", "pool", "gym"],
  },
  {
    id: "HT-501",
    name: "Harbour Lights Hotel",
    destination: "Sydney",
    checkIn: "2026-09-01",
    nights: 4,
    pricePerNight: 195,
    totalPrice: 780,
    rating: 4.3,
    amenities: ["wifi", "breakfast", "gym"],
  },
];

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function matchesCity(value: string, query: string) {
  return normalize(value).includes(normalize(query));
}

function buildGenericFlights(
  origin: string,
  destination: string,
  date: string,
  budget: number,
) {
  const basePrice = Math.min(Math.max(Math.round(budget * 0.35), 180), budget);

  return [
    {
      id: `FL-GEN-1`,
      airline: "TripMind Air",
      origin,
      destination,
      date,
      departure: "09:00",
      arrival: "13:30",
      duration: "4h 30m",
      price: basePrice,
      stops: 0,
    },
    {
      id: `FL-GEN-2`,
      airline: "Global Express",
      origin,
      destination,
      date,
      departure: "14:15",
      arrival: "19:45",
      duration: "5h 30m",
      price: Math.round(basePrice * 0.85),
      stops: 1,
    },
    {
      id: `FL-GEN-3`,
      airline: "ValueFly",
      origin,
      destination,
      date,
      departure: "06:40",
      arrival: "12:10",
      duration: "5h 30m",
      price: Math.round(basePrice * 0.7),
      stops: 1,
    },
  ] satisfies Flight[];
}

function buildGenericHotels(
  destination: string,
  checkIn: string,
  nights: number,
  budget: number,
) {
  const nightlyCap = Math.min(
    Math.max(Math.round((budget * 0.4) / nights), 80),
    Math.round(budget / nights),
  );

  return [
    {
      id: "HT-GEN-1",
      name: `${destination} Central Hotel`,
      destination,
      checkIn,
      nights,
      pricePerNight: nightlyCap,
      totalPrice: nightlyCap * nights,
      rating: 4.4,
      amenities: ["wifi", "breakfast", "gym"],
    },
    {
      id: "HT-GEN-2",
      name: `${destination} City Stay`,
      destination,
      checkIn,
      nights,
      pricePerNight: Math.round(nightlyCap * 0.8),
      totalPrice: Math.round(nightlyCap * 0.8) * nights,
      rating: 4.1,
      amenities: ["wifi", "breakfast"],
    },
    {
      id: "HT-GEN-3",
      name: `${destination} Budget Inn`,
      destination,
      checkIn,
      nights,
      pricePerNight: Math.round(nightlyCap * 0.65),
      totalPrice: Math.round(nightlyCap * 0.65) * nights,
      rating: 3.9,
      amenities: ["wifi"],
    },
  ] satisfies Hotel[];
}

export function searchFlights(input: {
  origin: string;
  destination: string;
  date: string;
  budget: number;
}) {
  const matched = flights
    .filter(
      (flight) =>
        matchesCity(flight.origin, input.origin) &&
        matchesCity(flight.destination, input.destination) &&
        flight.price <= input.budget,
    )
    .slice(0, 5);

  if (matched.length > 0) {
    return matched.map((flight) => ({ ...flight, date: input.date }));
  }

  return buildGenericFlights(
    input.origin,
    input.destination,
    input.date,
    input.budget,
  );
}

export function searchHotels(input: {
  destination: string;
  checkIn: string;
  nights: number;
  budget: number;
}) {
  const hotelBudget = input.budget;
  const matched = hotels
    .filter(
      (hotel) =>
        matchesCity(hotel.destination, input.destination) &&
        hotel.totalPrice <= hotelBudget,
    )
    .slice(0, 5)
    .map((hotel) => ({
      ...hotel,
      checkIn: input.checkIn,
      nights: input.nights,
      totalPrice: hotel.pricePerNight * input.nights,
    }));

  if (matched.length > 0) {
    return matched;
  }

  return buildGenericHotels(
    input.destination,
    input.checkIn,
    input.nights,
    input.budget,
  );
}
