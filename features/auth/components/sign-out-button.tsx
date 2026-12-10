"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSignOut() {
    setLoading(true);

    const { error } = await authClient.signOut();

    if (error) {
      toast.error(error.message || "Failed to sign out");
      setLoading(false);
      return;
    }

    toast.success("Signed out successfully");
    router.push("/sign-in");
    router.refresh();
  }

  return (
    <Button onClick={handleSignOut} disabled={loading}>
      {loading ? "Signing out..." : "Sign out"}
    </Button>
  );
}
