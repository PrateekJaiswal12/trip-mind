"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, MapPin, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getTrips } from "@/features/trip/actions";

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function StatusBadge({ status }: { status: string }) {
  const isPlanned = status === "planned";

  return (
    <span
      className={
        isPlanned
          ? "rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary"
          : "rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground"
      }
    >
      {isPlanned ? "Planned" : "Draft"}
    </span>
  );
}

export function TripList() {
  const { data: trips, isLoading, error } = useQuery({
    queryKey: ["trips"],
    queryFn: getTrips,
  });

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Card key={index} className="animate-pulse">
            <CardHeader>
              <div className="h-4 w-2/3 rounded bg-muted" />
              <div className="mt-2 h-3 w-1/2 rounded bg-muted" />
            </CardHeader>
            <CardContent>
              <div className="h-3 w-full rounded bg-muted" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-sm text-destructive">
          Failed to load trips. Please refresh the page.
        </CardContent>
      </Card>
    );
  }

  if (!trips?.length) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-muted">
            <MapPin className="size-5 text-muted-foreground" />
          </div>
          <div>
            <p className="font-medium">No trips yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Plan your first adventure with TripMind.
            </p>
          </div>
          <Button nativeButton={false} render={<Link href="/plan/new" />}>
            <Plus data-icon="inline-start" />
            Plan New Trip
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {trips.map((item) => (
        <Link key={item.id} href={`/plan/${item.id}`} className="group">
          <Card className="h-full transition-colors hover:bg-muted/30">
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="leading-snug">
                  {item.origin} → {item.destination}
                </CardTitle>
                <StatusBadge status={item.status} />
              </div>
              <CardDescription className="flex items-center gap-1.5">
                <CalendarDays className="size-3.5" />
                {formatDate(item.startDate)} · {item.days}{" "}
                {item.days === 1 ? "day" : "days"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Budget: ${item.budget.toLocaleString()}
              </p>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
