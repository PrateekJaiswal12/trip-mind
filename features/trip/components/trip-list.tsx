"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  Building2,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Compass,
  FileEdit,
  MoreHorizontal,
  Plane,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Wallet,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { deleteTrip, getTrips } from "@/features/trip/actions";
import { extractTripPlanPreview } from "@/features/trip/lib/plan-preview";
import { cn } from "@/lib/utils";

export type DashboardTrip = Awaited<ReturnType<typeof getTrips>>[number];

type StatusFilter = "all" | "planned" | "draft";
type SortOption = "upcoming" | "recent" | "budget-desc" | "days-desc";

type TripListProps = {
  initialTrips?: DashboardTrip[];
  todayIso?: string;
};

const MS_PER_DAY = 86_400_000;

function parseUtcDate(dateStr: string) {
  return new Date(`${dateStr}T00:00:00Z`);
}

function addUtcDays(dateStr: string, offset: number) {
  const date = parseUtcDate(dateStr);
  date.setUTCDate(date.getUTCDate() + offset);
  return date;
}

function formatDateRange(startDate: string, days: number) {
  const start = parseUtcDate(startDate);
  const end = addUtcDays(startDate, Math.max(0, days - 1));

  if (Number.isNaN(start.getTime())) {
    return startDate;
  }

  const sameYear = start.getUTCFullYear() === end.getUTCFullYear();
  const sameMonth = sameYear && start.getUTCMonth() === end.getUTCMonth();

  if (days <= 1) {
    return start.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    });
  }

  const startFormatted = start.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: sameYear ? undefined : "numeric",
    timeZone: "UTC",
  });

  const endFormatted = end.toLocaleDateString(undefined, {
    month: sameMonth ? undefined : "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

  return `${startFormatted} – ${endFormatted}`;
}

function getTripTiming(startDate: string, days: number, todayIso: string) {
  const startMs = parseUtcDate(startDate).getTime();
  const endMs = addUtcDays(startDate, Math.max(0, days - 1)).getTime();
  const todayMs = parseUtcDate(todayIso).getTime();

  if (Number.isNaN(startMs) || Number.isNaN(todayMs)) {
    return null;
  }

  const diffDays = Math.round((startMs - todayMs) / MS_PER_DAY);

  if (diffDays === 0) {
    return { label: "Starts today", tone: "active" as const, diffDays };
  }
  if (diffDays < 0 && endMs >= todayMs) {
    return { label: "In progress", tone: "active" as const, diffDays };
  }
  if (diffDays === 1) {
    return { label: "Tomorrow", tone: "soon" as const, diffDays };
  }
  if (diffDays > 1 && diffDays <= 14) {
    return { label: `In ${diffDays} days`, tone: "soon" as const, diffDays };
  }
  if (diffDays > 14) {
    return { label: `In ${diffDays} days`, tone: "upcoming" as const, diffDays };
  }
  return { label: "Past trip", tone: "past" as const, diffDays };
}

function StatusBadge({ status }: { status: string }) {
  const isPlanned = status === "planned";

  if (isPlanned) {
    return (
      <Badge className="border-primary/30 bg-primary/20 text-primary-foreground dark:bg-primary/15 dark:text-primary">
        <CheckCircle2 data-icon="inline-start" />
        Planned
      </Badge>
    );
  }

  return (
    <Badge variant="secondary" className="text-muted-foreground">
      <FileEdit data-icon="inline-start" />
      Draft
    </Badge>
  );
}

function TripCard({
  item,
  todayIso,
  onRequestDelete,
}: {
  item: DashboardTrip;
  todayIso: string;
  onRequestDelete: (trip: DashboardTrip) => void;
}) {
  const isPlanned = item.status === "planned";
  const preview = isPlanned ? extractTripPlanPreview(item.plan) : null;
  const timing = getTripTiming(item.startDate, item.days, todayIso);
  const dateRange = formatDateRange(item.startDate, item.days);

  return (
    <Card
      className={cn(
        "group relative flex h-full flex-col justify-between transition-all duration-150 hover:shadow-md hover:ring-foreground/20",
        !isPlanned && "bg-card/80",
      )}
    >
      <div className="flex flex-col gap-4">
        <CardHeader className="gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <StatusBadge status={item.status} />
              {timing && (
                <span
                  className={cn(
                    "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                    timing.tone === "active" &&
                      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
                    timing.tone === "soon" &&
                      "bg-amber-500/15 text-amber-700 dark:text-amber-300",
                    timing.tone === "upcoming" &&
                      "bg-muted text-muted-foreground",
                    timing.tone === "past" &&
                      "text-muted-foreground/75",
                  )}
                >
                  {timing.label}
                </span>
              )}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    className="relative z-10 text-muted-foreground hover:text-foreground"
                    aria-label={`Actions for ${item.origin} to ${item.destination}`}
                  />
                }
              >
                <MoreHorizontal className="size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem
                  render={<Link href={`/plan/${item.id}`} />}
                >
                  <ArrowRight className="size-4" />
                  {isPlanned ? "View itinerary" : "Continue draft"}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => onRequestDelete(item)}
                >
                  <Trash2 className="size-4" />
                  Delete trip
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="space-y-1">
            <CardTitle className="text-lg leading-snug tracking-tight">
              <Link
                href={`/plan/${item.id}`}
                className="outline-none after:absolute after:inset-0 after:content-[''] focus-visible:underline"
              >
                <span>{item.origin}</span>
                <span className="mx-1.5 text-muted-foreground">→</span>
                <span>{item.destination}</span>
              </Link>
            </CardTitle>
            <CardDescription className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="size-3.5 shrink-0" />
                {dateRange}
              </span>
              <span>
                {item.days} {item.days === 1 ? "day" : "days"}
              </span>
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="gap-3">
          {isPlanned && preview ? (
            <div className="space-y-2.5">
              {preview.summary && (
                <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                  {preview.summary}
                </p>
              )}
              {(preview.airline || preview.hotelName) && (
                <div className="grid gap-1.5 rounded-lg bg-muted/50 p-2.5 text-xs">
                  {preview.airline && (
                    <div className="flex items-center gap-2 text-foreground/90">
                      <Plane className="size-3.5 shrink-0 text-muted-foreground" />
                      <span className="truncate font-medium">
                        {preview.airline}
                      </span>
                      {preview.flightStops !== null && (
                        <span className="ml-auto shrink-0 text-muted-foreground">
                          {preview.flightStops === 0
                            ? "Nonstop"
                            : `${preview.flightStops} stop${preview.flightStops > 1 ? "s" : ""}`}
                        </span>
                      )}
                    </div>
                  )}
                  {preview.hotelName && (
                    <div className="flex items-center gap-2 text-foreground/90">
                      <Building2 className="size-3.5 shrink-0 text-muted-foreground" />
                      <span className="truncate font-medium">
                        {preview.hotelName}
                      </span>
                      {preview.hotelRating !== null && (
                        <span className="ml-auto shrink-0 text-muted-foreground">
                          ★ {preview.hotelRating}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed bg-muted/25 p-3">
              <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                <Sparkles className="size-3.5 text-muted-foreground" />
                {isPlanned
                  ? "Itinerary ready"
                  : "Draft ready for AI itinerary"}
              </div>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                {item.preferences
                  ? item.preferences
                  : "No travel preferences noted yet. Open this draft to generate flights, hotel, and day-by-day activities."}
              </p>
            </div>
          )}
        </CardContent>
      </div>

      <CardFooter className="justify-between border-t pt-4 text-xs">
        <div className="inline-flex items-center gap-1.5 font-medium text-muted-foreground">
          <Wallet className="size-3.5" />
          <span>${item.budget.toLocaleString()}</span>
          <span className="text-muted-foreground/70">budget</span>
        </div>

        <span className="inline-flex items-center gap-1 font-medium text-foreground transition-transform group-hover:translate-x-0.5">
          {isPlanned ? "View itinerary" : "Generate plan"}
          <ArrowRight className="size-3.5" />
        </span>
      </CardFooter>
    </Card>
  );
}

export function TripList({ initialTrips, todayIso }: TripListProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("upcoming");
  const [tripToDelete, setTripToDelete] = useState<DashboardTrip | null>(null);
  const [isDeleting, startDeleteTransition] = useTransition();

  const effectiveToday = todayIso ?? new Date().toISOString().slice(0, 10);

  const {
    data: trips,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["trips"],
    queryFn: getTrips,
    initialData: initialTrips,
  });

  const stats = useMemo(() => {
    const list = trips ?? [];
    const planned = list.filter((t) => t.status === "planned");
    const drafts = list.filter((t) => t.status !== "planned");
    const totalBudget = list.reduce((sum, t) => sum + t.budget, 0);

    const upcomingTrips = list
      .filter((t) => t.startDate >= effectiveToday)
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
    const nextTrip = upcomingTrips[0] ?? null;
    const nextTripTiming = nextTrip
      ? getTripTiming(nextTrip.startDate, nextTrip.days, effectiveToday)
      : null;

    return {
      total: list.length,
      plannedCount: planned.length,
      draftCount: drafts.length,
      totalBudget,
      nextTrip,
      nextTripTiming,
    };
  }, [trips, effectiveToday]);

  const filteredTrips = useMemo(() => {
    const list = trips ?? [];
    const query = searchQuery.trim().toLowerCase();

    const filtered = list.filter((item) => {
      if (statusFilter === "planned" && item.status !== "planned") return false;
      if (statusFilter === "draft" && item.status === "planned") return false;

      if (!query) return true;

      return (
        item.destination.toLowerCase().includes(query) ||
        item.origin.toLowerCase().includes(query) ||
        (item.preferences?.toLowerCase().includes(query) ?? false)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "upcoming") {
        const aUpcoming = a.startDate >= effectiveToday;
        const bUpcoming = b.startDate >= effectiveToday;
        if (aUpcoming !== bUpcoming) return aUpcoming ? -1 : 1;
        if (aUpcoming) return a.startDate.localeCompare(b.startDate);
        return b.startDate.localeCompare(a.startDate);
      }
      if (sortBy === "budget-desc") {
        return b.budget - a.budget;
      }
      if (sortBy === "days-desc") {
        return b.days - a.days;
      }
      const aCreated = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bCreated = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return bCreated - aCreated;
    });
  }, [trips, statusFilter, searchQuery, sortBy, effectiveToday]);

  function handleConfirmDelete() {
    if (!tripToDelete) return;
    const target = tripToDelete;

    startDeleteTransition(async () => {
      try {
        const result = await deleteTrip(target.id);
        if (!result.success) {
          toast.error("Could not find that trip to delete.");
          return;
        }
        toast.success(`Deleted trip to ${target.destination}`);
        setTripToDelete(null);
        await queryClient.invalidateQueries({ queryKey: ["trips"] });
        router.refresh();
      } catch {
        toast.error("Failed to delete trip. Please try again.");
      }
    });
  }

  if (isLoading && !trips) {
    return (
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Card key={index} className="flex flex-col justify-between">
            <CardHeader className="gap-2.5">
              <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-20 rounded-full" />
                <Skeleton className="size-6 rounded-md" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-3.5 w-1/2" />
              </div>
            </CardHeader>
            <CardContent>
              <Skeleton className="h-16 w-full rounded-lg" />
            </CardContent>
            <CardFooter className="justify-between border-t pt-4">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3.5 w-24" />
            </CardFooter>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
          <p className="text-sm font-medium text-destructive">
            Failed to load trips.
          </p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Try again
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!trips?.length) {
    return (
      <Empty className="border bg-card/50 py-16">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Compass />
          </EmptyMedia>
          <EmptyTitle>No trips planned yet</EmptyTitle>
          <EmptyDescription>
            Create your first trip draft with destination, dates, and budget—our
            AI planner will build your flights, stay, and day-by-day itinerary.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button nativeButton={false} render={<Link href="/plan/new" />}>
            <Plus data-icon="inline-start" />
            Plan your first trip
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  const hasActiveFilters = statusFilter !== "all" || searchQuery.trim() !== "";

  return (
    <div className="flex flex-col gap-6">
      {/* KPI Summary Strip */}
      <section
        aria-label="Trip summary"
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        <Card
          size="sm"
          className="cursor-pointer transition-colors hover:bg-muted/30"
          onClick={() => setStatusFilter("all")}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardDescription className="text-xs font-medium">
              Total Trips
            </CardDescription>
            <Compass className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="gap-1">
            <p className="font-heading text-2xl font-semibold tracking-tight">
              {stats.total}
            </p>
            <p className="text-xs text-muted-foreground">
              {stats.plannedCount} planned · {stats.draftCount}{" "}
              {stats.draftCount === 1 ? "draft" : "drafts"}
            </p>
          </CardContent>
        </Card>

        <Card
          size="sm"
          className="cursor-pointer transition-colors hover:bg-muted/30"
          onClick={() => setStatusFilter("planned")}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardDescription className="text-xs font-medium">
              Planned Itineraries
            </CardDescription>
            <CheckCircle2 className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="gap-1">
            <p className="font-heading text-2xl font-semibold tracking-tight">
              {stats.plannedCount}
            </p>
            <p className="text-xs text-muted-foreground">
              {stats.plannedCount > 0
                ? "Ready for travel & calendar"
                : "Generate a plan from a draft"}
            </p>
          </CardContent>
        </Card>

        <Card
          size="sm"
          className="cursor-pointer transition-colors hover:bg-muted/30"
          onClick={() => setStatusFilter("draft")}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardDescription className="text-xs font-medium">
              Drafts in Progress
            </CardDescription>
            <FileEdit className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="gap-1">
            <p className="font-heading text-2xl font-semibold tracking-tight">
              {stats.draftCount}
            </p>
            <p className="text-xs text-muted-foreground">
              {stats.draftCount > 0
                ? "Awaiting AI itinerary"
                : "All drafts planned"}
            </p>
          </CardContent>
        </Card>

        <Card size="sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardDescription className="text-xs font-medium">
              {stats.nextTrip ? "Next Departure" : "Total Budget"}
            </CardDescription>
            {stats.nextTrip ? (
              <CalendarClock className="size-4 text-muted-foreground" />
            ) : (
              <Wallet className="size-4 text-muted-foreground" />
            )}
          </CardHeader>
          <CardContent className="gap-1">
            {stats.nextTrip ? (
              <>
                <p className="truncate font-heading text-xl font-semibold tracking-tight">
                  {stats.nextTrip.destination}
                </p>
                <p className="text-xs text-muted-foreground">
                  {stats.nextTripTiming?.label} ·{" "}
                  {formatDateRange(stats.nextTrip.startDate, 1)}
                </p>
              </>
            ) : (
              <>
                <p className="font-heading text-2xl font-semibold tracking-tight">
                  ${stats.totalBudget.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">
                  Across {stats.total} {stats.total === 1 ? "trip" : "trips"}
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Filter, Search & Sort Controls */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          value={statusFilter}
          onValueChange={(value) => setStatusFilter(value as StatusFilter)}
        >
          <TabsList>
            <TabsTrigger value="all">
              All
              <span className="ml-1 rounded-full bg-foreground/10 px-1.5 py-0.5 text-[11px] leading-none">
                {stats.total}
              </span>
            </TabsTrigger>
            <TabsTrigger value="planned">
              Planned
              <span className="ml-1 rounded-full bg-foreground/10 px-1.5 py-0.5 text-[11px] leading-none">
                {stats.plannedCount}
              </span>
            </TabsTrigger>
            <TabsTrigger value="draft">
              Drafts
              <span className="ml-1 rounded-full bg-foreground/10 px-1.5 py-0.5 text-[11px] leading-none">
                {stats.draftCount}
              </span>
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search city or preferences..."
              aria-label="Search trips"
              className="pr-8 pl-8"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded-sm p-0.5 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <NativeSelect
            aria-label="Sort trips"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value as SortOption)}
            className="w-full sm:w-48"
          >
            <NativeSelectOption value="upcoming">
              Sort: Soonest departure
            </NativeSelectOption>
            <NativeSelectOption value="recent">
              Sort: Recently created
            </NativeSelectOption>
            <NativeSelectOption value="budget-desc">
              Sort: Highest budget
            </NativeSelectOption>
            <NativeSelectOption value="days-desc">
              Sort: Longest duration
            </NativeSelectOption>
          </NativeSelect>
        </div>
      </div>

      {/* Trip Cards Grid or Filtered Empty State */}
      {filteredTrips.length === 0 ? (
        <Empty className="border bg-card/40 py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Search />
            </EmptyMedia>
            <EmptyTitle>No matching trips</EmptyTitle>
            <EmptyDescription>
              {searchQuery.trim()
                ? `No ${statusFilter === "all" ? "" : `${statusFilter} `}trips matched "${searchQuery.trim()}".`
                : statusFilter === "planned"
                  ? "You don't have any planned itineraries yet. Open a draft to generate one."
                  : "You don't have any trip drafts right now."}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="flex-row justify-center">
            {hasActiveFilters && (
              <Button
                variant="outline"
                onClick={() => {
                  setStatusFilter("all");
                  setSearchQuery("");
                }}
              >
                Reset filters
              </Button>
            )}
            <Button nativeButton={false} render={<Link href="/plan/new" />}>
              <Plus data-icon="inline-start" />
              New Trip
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredTrips.map((item) => (
            <TripCard
              key={item.id}
              item={item}
              todayIso={effectiveToday}
              onRequestDelete={setTripToDelete}
            />
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={tripToDelete !== null}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setTripToDelete(null);
          }
        }}
      >
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this trip?</AlertDialogTitle>
            <AlertDialogDescription>
              {tripToDelete
                ? `This will permanently delete your ${tripToDelete.origin} → ${tripToDelete.destination} trip${tripToDelete.status === "planned" ? " and its itinerary" : ""}.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isDeleting}
              onClick={handleConfirmDelete}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
