import type { TripPlan } from "@/features/trip/types";

export function parsePlanFromText(text: string): TripPlan | null {
  const fencedMatch = text.match(/```json\s*([\s\S]*?)```/i);
  const rawJson = fencedMatch?.[1]?.trim() ?? extractTrailingJson(text);

  if (!rawJson) {
    return null;
  }

  try {
    const parsed = JSON.parse(rawJson) as TripPlan;

    if (
      !parsed.summary ||
      !parsed.flight ||
      !parsed.hotel ||
      !Array.isArray(parsed.days)
    ) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

function extractTrailingJson(text: string) {
  const start = text.lastIndexOf("{");
  const end = text.lastIndexOf("}");

  if (start === -1 || end === -1 || end <= start) {
    return null;
  }

  return text.slice(start, end + 1);
}
