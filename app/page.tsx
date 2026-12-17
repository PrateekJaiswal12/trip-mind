import { Suspense } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/features/auth/actions";

async function HomeAction() {
  const user = await getCurrentUser();

  return user ? (
    <Button nativeButton={false} render={<Link href="/dashboard" />}>
      Go to Dashboard
    </Button>
  ) : (
    <Button nativeButton={false} render={<Link href="/sign-in" />}>
      Continue with Google
    </Button>
  );
}

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 p-4 dark:bg-black">
      <h1 className="text-center text-4xl font-semibold">TripMind</h1>
      <Suspense fallback={<Skeleton className="h-9 w-40 rounded-md" />}>
        <HomeAction />
      </Suspense>
    </div>
  );
}
