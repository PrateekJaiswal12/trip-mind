// import type { Flight, Hotel } from "@/features/ai/data/mock-travel";

export type TripStatus = "draft" | "planned";

export type TripPlan = Record<string, unknown>;

// export type PlanDay = {
//   day: number;
//   date: string;
//   title: string;
//   activities: string[];
// };

// export type TripPlan = {
//   summary: string;
//   flight: Flight;
//   hotel: Hotel;
//   days: PlanDay[];
// };

export type Trip = {
  id: string;
  userId: string;
  origin: string;
  destination: string;
  startDate: string;
  days: number;
  budget: number;
  preferences: string | null;
  status: TripStatus;
  plan: TripPlan | null;
  createdAt: Date | null;
};
