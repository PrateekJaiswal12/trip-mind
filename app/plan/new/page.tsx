import { Suspense } from "react";

import { requireAuth } from "@/features/auth/actions";
import { PlanForm } from "@/features/trip/components/plan-form";
import { PlanFormSkeleton } from "@/features/trip/components/plan-form-skeleton";

async function NewPlanContent() {
  await requireAuth();

  return <PlanForm />;
}

export default function NewPlanPage() {
  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <Suspense fallback={<PlanFormSkeleton />}>
        <NewPlanContent />
      </Suspense>
    </div>
  );
}
