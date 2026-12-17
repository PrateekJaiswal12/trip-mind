import { Compass, Plus } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { requireAuth } from "@/features/auth/actions";
import { UserMenu } from "@/features/auth/components/user-menu";
import { getTrips } from "@/features/trip/actions";
import { TripDashboardSkeleton } from "@/features/trip/components/trip-dashboard-skeleton";
import { TripList } from "@/features/trip/components/trip-list";

function getFirstName(fullName: string) {
  const first = fullName.trim().split(/\s+/)[0];
  return first || "Traveler";
}

async function DashboardContent() {
  const session = await requireAuth();
  const trips = await getTrips();
  const todayIso = new Date().toISOString().slice(0, 10);
  const firstName = getFirstName(session.user.name);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
            <Compass className="size-3.5 text-primary-foreground dark:text-primary" />
            <span>TripMind Workspace</span>
          </div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            Welcome back, {firstName}
          </h1>
          <p className="text-sm text-muted-foreground">
            Track your planned itineraries, polish trip drafts, and launch new
            adventures.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <Button nativeButton={false} render={<Link href="/plan/new" />}>
            <Plus data-icon="inline-start" />
            New Trip
          </Button>
          <UserMenu user={session.user} />
        </div>
      </header>

      <main className="flex-1">
        <TripList initialTrips={trips} todayIso={todayIso} />
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<TripDashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
