"use server";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";

import { db } from "@/db/drizzle";
import { trip } from "@/db/trip-schema";
import { requireAuth } from "@/features/auth/actions";
import { auth } from "@/lib/auth";

const CALENDAR_EVENTS_URL =
  "https://www.googleapis.com/calendar/v3/calendars/primary/events";

type CalendarPlanDay = {
  day: number;
  date?: string;
  activities: string[];
};

export type AddToCalendarResult =
  | { success: true; eventsCreated: number }
  | { success: false; error: string };

function isIsoDate(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function addDays(date: string, offset: number) {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + offset);
  return next.toISOString().slice(0, 10);
}

function getDayDate(startDate: string, planDay: CalendarPlanDay) {
  if (isIsoDate(planDay.date)) {
    return planDay.date;
  }

  return addDays(startDate, Math.max(0, planDay.day - 1));
}

function extractPlanDays(plan: unknown): CalendarPlanDay[] {
  if (typeof plan !== "object" || plan === null || !("days" in plan)) {
    return [];
  }

  const rawDays = (plan as { days?: unknown }).days;
  if (!Array.isArray(rawDays)) {
    return [];
  }

  const days: CalendarPlanDay[] = [];
  for (const item of rawDays) {
    if (typeof item !== "object" || item === null) continue;
    const candidate = item as {
      day?: unknown;
      date?: unknown;
      activities?: unknown;
    };

    const dayNumber =
      typeof candidate.day === "number" && Number.isFinite(candidate.day)
        ? candidate.day
        : days.length + 1;

    const activities = Array.isArray(candidate.activities)
      ? candidate.activities.filter(
          (activity): activity is string =>
            typeof activity === "string" && activity.trim().length > 0,
        )
      : [];

    if (activities.length === 0) continue;

    days.push({
      day: dayNumber,
      date: isIsoDate(candidate.date) ? candidate.date : undefined,
      activities,
    });
  }

  return days;
}

async function createCalendarEvent(
  accessToken: string,
  title: string,
  date: string,
) {
  const response = await fetch(CALENDAR_EVENTS_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      summary: title,
      start: { date },
      end: { date: addDays(date, 1) },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(
      `Google Calendar API error (${response.status}): ${error.slice(0, 200)}`,
    );
  }
}

export async function addTripToCalendar(
  tripId: string,
): Promise<AddToCalendarResult> {
  const session = await requireAuth();

  try {
    const [record] = await db.select().from(trip).where(eq(trip.id, tripId));

    if (!record || record.userId !== session.user.id) {
      return { success: false, error: "Trip not found." };
    }

    if (record.status !== "planned") {
      return {
        success: false,
        error: "Trip must be planned before adding to calendar.",
      };
    }

    const planDays = extractPlanDays(record.plan);

    if (planDays.length === 0) {
      return {
        success: false,
        error: "Trip plan is missing itinerary days.",
      };
    }

    const requestHeaders = await headers();
    const accounts = await auth.api.listUserAccounts({
      headers: requestHeaders,
    });
    const googleAccount = accounts.find(
      (account) => account.providerId === "google",
    );

    if (!googleAccount) {
      return {
        success: false,
        error:
          "No linked Google account found. Please sign in with Google again.",
      };
    }

    const tokenResult = await auth.api.getAccessToken({
      body: { accountId: googleAccount.id },
      headers: requestHeaders,
    });

    const accessToken = tokenResult?.accessToken;

    if (!accessToken) {
      return {
        success: false,
        error:
          "Could not get Google access token. Please sign in with Google again.",
      };
    }

    let eventsCreated = 0;

    for (const planDay of planDays) {
      const date = getDayDate(record.startDate, planDay);

      for (const activity of planDay.activities) {
        await createCalendarEvent(accessToken, activity, date);
        eventsCreated += 1;
      }
    }

    return { success: true, eventsCreated };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to add trip to calendar.",
    };
  }
}
