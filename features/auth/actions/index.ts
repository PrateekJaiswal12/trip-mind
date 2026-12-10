"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { getSession } from "better-auth/api"

async function getAuthSession() {
    return auth.api.getSession({
        headers: await headers(),
    })
}

export async function getCurrentUser() {
    const session = await getAuthSession();
    return session?.user ?? null;
} 

export async function requireAuth() {
    const session = await getAuthSession();
    if(!session) redirect("/sign-in");
    return session;
}

export async function requireUnAuth() {
    const session = await getAuthSession();
    if(session) redirect("/dashboard");
    return session;
}