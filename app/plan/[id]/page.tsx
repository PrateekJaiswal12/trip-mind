import { notFound } from "next/navigation";

import { requireAuth } from "@/features/auth/actions";
import { getTrip } from "@/features/trip/actions";
import { TripDetailView } from "@/features/trip/components/trip-detail-view";

export default async function TripDetailPage({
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

  return (
    <div className="flex flex-1 p-6">
      <TripDetailView trip={trip} />
    </div>
  );
}
