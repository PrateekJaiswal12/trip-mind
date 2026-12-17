import { TripDetailSkeleton } from "@/features/trip/components/trip-detail-skeleton";

export default function TripDetailLoading() {
  return (
    <div className="flex flex-1 p-6">
      <TripDetailSkeleton />
    </div>
  );
}
