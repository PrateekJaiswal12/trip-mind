import { headers } from "next/headers";
import { eq } from "drizzle-orm";

import { trip } from "@/db/trip-schema";
import { db } from "@/db/drizzle";
import { auth } from "@/lib/auth"
import { runStreamingTripPlan } from "@/features/ai/run-streaming-plan";


const streamHeaders = {
    "Content-Type": "application/x-ndjson; charset=utf-8",
    "Cache-Control": "no-cache",
}

export async function POST(request: Request) {
    const session = await auth.api.getSession({ headers: await headers() });

    if(!session) {
        return new Response("Unauthorized", {status: 401});
    }

    const { tripId } = await request.json();

    if(!tripId) {
        return new Response("Valid trip ID is required", {status: 400});
    }

    const [ record ] = await db
    .select()
    .from(trip)
    .where(eq(trip.id, tripId));

    if(!record || record.userId !== session.user.id) {
        return new Response("Trip not found", {status: 404});
    }

    const stream = await runStreamingTripPlan(
        {
            id: record.id,
            origin: record.origin,
            destination: record.destination,
            startDate: record.startDate,
            days: record.days,
            budget: record.budget,
            preferences: record.preferences
        },
        {
            userId: session.user.id,
            tripId: record.id
        },
    )

    return new Response(stream, { headers: streamHeaders });
}