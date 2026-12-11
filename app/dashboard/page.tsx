import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

import { SignOutButton } from "@/features/auth/components/sign-out-button";
import { requireAuth } from "@/features/auth/actions";


export default async function DashboardPage() {
    const session  = await requireAuth();

    return (
        <div className="mx-auto w-full max:w-5xl flex flex-1 flex-col gap-8 p-6">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="font-heading text-2xl tracking-tight font-semibold">Your Trips</h1>
                    <p className="text-muted-foreground">Welcome Back {session.user.name}.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button nativeButton={false} render={<Link href="/plan/new" />} variant="secondary">
                        <Plus className="mr-2 h-4 w-4" data-icon="inline-start" />
                        New Trip
                    </Button>
                <SignOutButton />
                </div>
            </header>
        </div>
    )
}