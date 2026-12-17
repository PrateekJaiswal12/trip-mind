export type TripContext = {
    userId: string;
    tripId: string;
}

export type TripDetails = {
    id: string;
    origin: string;
    destination: string;
    startDate: string;
    days: number;
    budget: number;
    preferences: string | null;
}