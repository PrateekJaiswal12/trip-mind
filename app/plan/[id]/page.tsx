import { notFound } from "next/navigation";
import { Suspense } from "react";

import { requireAuth } from "@/features/auth/actions";
import { getTrip } from "@/features/trip/actions";
import { TripDetailSkeleton } from "@/features/trip/components/trip-detail-skeleton";
import { TripDetailView } from "@/features/trip/components/trip-detail-view";

async function TripDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAuth();

  const { id } = await params;
  const trip = await getTrip(id);

  if (!trip) {
    notFound();
  }

  return <TripDetailView trip={trip} />;
}

export default function TripDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="flex flex-1 p-6">
      <Suspense fallback={<TripDetailSkeleton />}>
        <TripDetailContent params={params} />
      </Suspense>
    </div>
  );
}
