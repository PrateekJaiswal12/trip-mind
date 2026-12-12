"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createTrip } from "@/features/trip/actions";
import { cities } from "@/features/trip/data/cities";
import { NativeSelect } from "@/components/ui/native-select";

export function PlanForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      try {
        await createTrip(formData);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to create trip",
        );
      }
    });
  }

  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <CardTitle>Plan a new trip</CardTitle>
        <CardDescription>
          Tell us where you want to go and we&apos;ll build your itinerary.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="origin">From</Label>
              <NativeSelect
                id="origin"
                name="origin"
                value={origin}
                onChange={(event) => setOrigin(event.target.value)}
                required
                disabled={isPending}
              >
                <option value="">Select city</option>
                {cities.map((city) => (
                  <option
                    key={`origin-${city}`}
                    value={city}
                    disabled={city === destination}
                  >
                    {city}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="destination">To</Label>
              <NativeSelect
                id="destination"
                name="destination"
                value={destination}
                onChange={(event) => setDestination(event.target.value)}
                required
                disabled={isPending}
              >
                <option value="">Select city</option>
                {cities.map((city) => (
                  <option
                    key={`destination-${city}`}
                    value={city}
                    disabled={city === origin}
                  >
                    {city}
                  </option>
                ))}
              </NativeSelect>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="startDate">Start date</Label>
              <Input
                id="startDate"
                name="startDate"
                type="date"
                required
                disabled={isPending}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="days">Days</Label>
              <Input
                id="days"
                name="days"
                type="number"
                min={1}
                max={30}
                defaultValue={5}
                required
                disabled={isPending}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="budget">Budget (USD)</Label>
              <Input
                id="budget"
                name="budget"
                type="number"
                min={1}
                step={1}
                placeholder="2000"
                required
                disabled={isPending}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="preferences">Preferences</Label>
            <Textarea
              id="preferences"
              name="preferences"
              placeholder="I like food tours, no early mornings, prefer walkable neighborhoods..."
              disabled={isPending}
            />
          </div>

          <div className="flex gap-3 pt-1">
            <Button type="submit" disabled={isPending}>
              {isPending ? "Creating..." : "Create trip"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => router.push("/dashboard")}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
