"use server";

import { and, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { db } from "@/db/drizzle";
import { trip } from "@/db/trip-schema";
import { requireAuth } from "@/features/auth/actions";
import { TripPlan, TripStatus } from "@/features/trip/types";


function createTripId() {
    return crypto.randomUUID();
}

export async function createTrip(formData: FormData) {
    const session = await requireAuth();

    const origin = formData.get("origin")?.toString().trim();
    const destination = formData.get("destination")?.toString().trim();
    const startDate = formData.get("startDate")?.toString().trim();
    const days = Number(formData.get("days"));
    const budget = Number(formData.get("budget"));
    const preferences = formData.get("preferences")?.toString().trim() || null;

    if(!origin || !destination || !startDate || !days || !budget) {
        throw new Error("Missing required fields");
    }

    if (origin === destination) {
        throw new Error("Origin and destination cannot be the same");
    }

    if(days < 1 || days > 30) {
        throw new Error("Days must be between 1 and 30");
    }

    if(budget < 1) {
        throw new Error("Budget must be a more than $1.");
    }

    const tripId = createTripId();

    await db.insert(trip).values({
        id: tripId,
        userId: session.user.id,
        origin,
        destination,
        startDate,
        days,
        budget,
        preferences,
        status: "draft",
    });

    redirect(`/plan/${tripId}`);
}

export async function getTrips() {
    const session = await requireAuth();

    return db
    .select()
    .from(trip)
    .where(eq(trip.userId, session.user.id))
    .orderBy(desc(trip.createdAt));
}

export async function getTrip(id: string) {
    const session = await requireAuth();

    const [ record ] = await db.select().from(trip).where(eq(trip.id, id));

    if(!record || record.userId !== session.user.id) {
        return null;
    }

    return {
        ...record,
        plan: (record.plan as TripPlan | null) ?? null
    };
}

export async function updateTrip(id: string, plan: TripPlan) {
    const session = await requireAuth();

    const [ record ] = await db.select().from(trip).where(eq(trip.id, id));

    if(!record || record.userId !== session.user.id) {
        return null;
    }

    await db
    .update(trip)
    .set({ 
        plan,
        status: "planned" satisfies TripStatus 
    })
    .where(eq(trip.id, id));

    return { success: true };
}

export async function deleteTrip(id: string) {
    const session = await requireAuth();

    const deleted = await db
        .delete(trip)
        .where(and(eq(trip.id, id), eq(trip.userId, session.user.id)))
        .returning({ id: trip.id });

    if (deleted.length === 0) {
        return { success: false };
    }

    revalidatePath("/dashboard");
    return { success: true };
}