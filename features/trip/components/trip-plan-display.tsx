import { Plane, Building2, CalendarDays } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { TripPlan } from "@/features/trip/types";

type TripPlanDisplayProps = {
  plan: TripPlan;
};

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function TripPlanDisplay({ plan }: TripPlanDisplayProps) {
  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Overview</CardTitle>
          <CardDescription>{plan.summary}</CardDescription>
        </CardHeader>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plane className="size-4" />
              Selected flight
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p className="font-medium">
              {plan.flight.airline} · {plan.flight.id}
            </p>
            <p className="text-muted-foreground">
              {plan.flight.origin} → {plan.flight.destination}
            </p>
            <p>
              {formatDate(plan.flight.date)} · {plan.flight.departure} –{" "}
              {plan.flight.arrival}
            </p>
            <p className="text-muted-foreground">
              {plan.flight.duration} ·{" "}
              {plan.flight.stops === 0
                ? "Nonstop"
                : `${plan.flight.stops} stop${plan.flight.stops > 1 ? "s" : ""}`}
            </p>
            <p className="font-medium">${plan.flight.price.toLocaleString()}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="size-4" />
              Selected hotel
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p className="font-medium">{plan.hotel.name}</p>
            <p className="text-muted-foreground">{plan.hotel.destination}</p>
            <p>
              Check-in {formatDate(plan.hotel.checkIn)} · {plan.hotel.nights}{" "}
              {plan.hotel.nights === 1 ? "night" : "nights"}
            </p>
            <p className="text-muted-foreground">
              ★ {plan.hotel.rating} · {plan.hotel.amenities.join(", ")}
            </p>
            <p className="font-medium">
              ${plan.hotel.totalPrice.toLocaleString()} total
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4">
        {plan.days.map((day) => (
          <Card key={day.day}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="size-4" />
                Day {day.day}: {day.title}
              </CardTitle>
              <CardDescription>{formatDate(day.date)}</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                {day.activities.map((activity) => (
                  <li key={activity} className="flex gap-2">
                    <span className="text-primary">•</span>
                    <span>{activity}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
