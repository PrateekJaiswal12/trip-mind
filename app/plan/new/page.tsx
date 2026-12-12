import { requireAuth } from "@/features/auth/actions";
import { PlanForm } from "@/features/trip/components/plan-form";

export default async function NewPlanPage() {
  await requireAuth();

  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <PlanForm />
    </div>
  );
}
