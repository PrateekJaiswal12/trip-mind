"use client";

import { CalendarPlus, Loader2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { addTripToCalendar } from "@/features/trip/actions/add-to-calendar";

type AddToCalendarButtonProps = {
  tripId: string;
  disabled?: boolean;
};

export function AddToCalendarButton({
  tripId,
  disabled = false,
}: AddToCalendarButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [added, setAdded] = useState(false);

  function handleClick() {
    startTransition(async () => {
      try {
        const result = await addTripToCalendar(tripId);
        if (!result.success) {
          toast.error(result.error);
          return;
        }
        setAdded(true);
        toast.success(
          `Added ${result.eventsCreated} event${result.eventsCreated === 1 ? "" : "s"} to Google Calendar`,
        );
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to add trip to calendar",
        );
      }
    });
  }

  return (
    <Button
      variant="outline"
      disabled={disabled || isPending || added}
      onClick={handleClick}
    >
      {isPending ? (
        <Loader2 data-icon="inline-start" className="animate-spin" />
      ) : (
        <CalendarPlus data-icon="inline-start" />
      )}
      {isPending
        ? "Adding..."
        : added
          ? "Added to calendar"
          : "Add to Google Calendar"}
    </Button>
  );
}
