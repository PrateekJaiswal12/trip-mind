import { Skeleton } from "@/components/ui/skeleton";

export default function HomeLoading() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 p-4 dark:bg-black">
      <Skeleton className="h-10 w-40" />
      <Skeleton className="h-9 w-40 rounded-md" />
    </div>
  );
}
