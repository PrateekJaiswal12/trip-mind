import { PlanFormSkeleton } from "@/features/trip/components/plan-form-skeleton";

export default function NewPlanLoading() {
  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <PlanFormSkeleton />
    </div>
  );
}
