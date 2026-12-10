import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/features/auth/actions";

export default async function Home() {

  const user = await getCurrentUser();

  return (
    <div className="flex flex-col flex-1 items-center justify-center gap-6 p-4 dark:bg-black">
      <h1 className="text-4xl font-semibold text-center">TripMind</h1>
      {user ? (
        <Button nativeButton={false} render={<Link href="/dashboard" />}>Go to Dashboard</Button>
      ) : (
        <Button nativeButton={false} render={<Link href="/sign-in" />}>Continue with Google</Button>
      )}
    </div>
  );
}
