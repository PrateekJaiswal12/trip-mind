"use client";

import Link from "next/link";
import { Loader2, Sparkles, Wrench } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { usePlanStream } from "@/features/ai/hooks/use-plan-stream";
import { AddToCalendarButton } from "@/features/trip/components/add-to-calendar-button";
import { TripPlanDisplay } from "@/features/trip/components/trip-plan-display";
import type { TripPlan, TripStatus } from "@/features/trip/types";

type TripDetailViewProps = {
  trip: {
    id: string;
    origin: string;
    destination: string;
    startDate: string;
    days: number;
    budget: number;
    preferences: string | null;
    status: string;
    plan: TripPlan | null;
  };
};

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatToolName(name: string) {
  return name.replace(/_/g, " ");
}

function StatusBadge({ status }: { status: TripStatus }) {
  const isPlanned = status === "planned";

  return (
    <span
      className={
        isPlanned
          ? "rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary"
          : "rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground"
      }
    >
      {isPlanned ? "Planned" : "Draft"}
    </span>
  );
}

export function TripDetailView({ trip }: TripDetailViewProps) {
  const status = trip.status as TripStatus;
  const { generatePlan, isGenerating, streamingText, toolsUsed } =
    usePlanStream();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <StatusBadge status={status} />
          </div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            {trip.origin} → {trip.destination}
          </h1>
          <p className="mt-1 text-muted-foreground">
            {formatDate(trip.startDate)} · {trip.days}{" "}
            {trip.days === 1 ? "day" : "days"} · ${trip.budget.toLocaleString()}{" "}
            budget
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button
            disabled={isGenerating || status === "planned"}
            onClick={() => generatePlan(trip.id)}
          >
            {isGenerating ? (
              <Loader2 data-icon="inline-start" className="animate-spin" />
            ) : (
              <Sparkles data-icon="inline-start" />
            )}
            {isGenerating ? "Generating..." : "Generate plan"}
          </Button>
          <AddToCalendarButton
            tripId={trip.id}
            disabled={status !== "planned"}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Trip details</CardTitle>
            <CardDescription>Your submitted preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <span className="text-muted-foreground">From:</span> {trip.origin}
            </p>
            <p>
              <span className="text-muted-foreground">To:</span>{" "}
              {trip.destination}
            </p>
            <p>
              <span className="text-muted-foreground">Start:</span>{" "}
              {formatDate(trip.startDate)}
            </p>
            <p>
              <span className="text-muted-foreground">Duration:</span>{" "}
              {trip.days} {trip.days === 1 ? "day" : "days"}
            </p>
            <p>
              <span className="text-muted-foreground">Budget:</span> $
              {trip.budget.toLocaleString()} USD
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Preferences</CardTitle>
            <CardDescription>What matters to you on this trip</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {trip.preferences || "No preferences added."}
            </p>
          </CardContent>
        </Card>
      </div>

      {isGenerating && (
        <Card>
          <CardHeader>
            <CardTitle>Planning your trip</CardTitle>
            <CardDescription>
              The agent is searching options and building your itinerary
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {toolsUsed.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {toolsUsed.map((tool) => (
                  <span
                    key={tool}
                    className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-medium"
                  >
                    <Wrench className="size-3" />
                    {formatToolName(tool)}
                  </span>
                ))}
              </div>
            )}
            <div className="max-h-64 overflow-y-auto rounded-lg bg-muted/40 p-4 text-sm leading-relaxed whitespace-pre-wrap">
              {streamingText || "Starting planner agent..."}
            </div>
          </CardContent>
        </Card>
      )}

      {trip.plan ? (
        <TripPlanDisplay plan={trip.plan} />
      ) : !isGenerating ? (
        <Card>
          <CardHeader>
            <CardTitle>Itinerary</CardTitle>
            <CardDescription>
              Generate a plan to see your day-by-day itinerary
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-dashed px-6 py-10 text-center">
              <Sparkles className="mx-auto mb-3 size-5 text-muted-foreground" />
              <p className="text-sm font-medium">No plan yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Hit &quot;Generate plan&quot; to search flights, hotels, and
                build your itinerary with AI.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Button
        variant="ghost"
        className="self-start"
        nativeButton={false}
        render={<Link href="/dashboard" />}
      >
        ← Back to dashboard
      </Button>
    </div>
  );
}
