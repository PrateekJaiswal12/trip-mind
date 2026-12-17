export type TripPlanPreview = {
  summary: string | null;
  airline: string | null;
  flightStops: number | null;
  hotelName: string | null;
  hotelRating: number | null;
  daysCount: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Safely extracts display-ready highlights from an untyped JSONB trip plan.
 */
export function extractTripPlanPreview(plan: unknown): TripPlanPreview | null {
  if (!isRecord(plan)) {
    return null;
  }

  const summary =
    typeof plan.summary === "string" && plan.summary.trim().length > 0
      ? plan.summary.trim()
      : null;

  const flight = isRecord(plan.flight) ? plan.flight : null;
  const airline =
    flight && typeof flight.airline === "string" && flight.airline.trim().length > 0
      ? flight.airline.trim()
      : null;
  const flightStops =
    flight && typeof flight.stops === "number" && Number.isFinite(flight.stops)
      ? flight.stops
      : null;

  const hotel = isRecord(plan.hotel) ? plan.hotel : null;
  const hotelName =
    hotel && typeof hotel.name === "string" && hotel.name.trim().length > 0
      ? hotel.name.trim()
      : null;
  const hotelRating =
    hotel && typeof hotel.rating === "number" && Number.isFinite(hotel.rating)
      ? hotel.rating
      : null;

  const daysCount = Array.isArray(plan.days) ? plan.days.length : 0;

  if (!summary && !airline && !hotelName && daysCount === 0) {
    return null;
  }

  return {
    summary,
    airline,
    flightStops,
    hotelName,
    hotelRating,
    daysCount,
  };
}
