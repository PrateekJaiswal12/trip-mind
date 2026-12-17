"use server";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";

import { trip } from "@/db/trip-schema";
import { db } from "@/db/drizzle";
import { requireAuth } from "@/features/auth/actions";
import type { TripPlan } from "@/features/trip/types";
import { auth } from "@/lib/auth";

const CALENDAR_EVENTS_URL =
  "https://www.googleapis.com/calendar/v3/calendars/primary/events";

function addDays(date: string, offset: number) {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + offset);
  return next.toISOString().slice(0, 10);
}

function getDayDate(
  startDate: string,
  planDay: { day: number; date?: string },
) {
  if (planDay.date) {
    return planDay.date;
  }

  return addDays(startDate, planDay.day - 1);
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

export async function addTripToCalendar(tripId: string) {
  const session = await requireAuth();

  const [record] = await db.select().from(trip).where(eq(trip.id, tripId));

  if (!record || record.userId !== session.user.id) {
    throw new Error("Trip not found.");
  }

  if (record.status !== "planned") {
    throw new Error("Trip must be planned before adding to calendar.");
  }

  const plan = record.plan as TripPlan | null;

  if (!plan?.days?.length) {
    throw new Error("Trip plan is missing itinerary days.");
  }

  const tokenResult = await auth.api.getAccessToken({
    body: { providerId: "google" },
    headers: await headers(),
  });

  const accessToken = tokenResult?.accessToken;

  if (!accessToken) {
    throw new Error(
      "Could not get Google access token. Please sign in with Google again.",
    );
  }

  let eventsCreated = 0;

  for (const planDay of plan.days) {
    const date = getDayDate(record.startDate, planDay);

    for (const activity of planDay.activities) {
      await createCalendarEvent(accessToken, activity, date);
      eventsCreated += 1;
    }
  }

  return { success: true, eventsCreated };
}
