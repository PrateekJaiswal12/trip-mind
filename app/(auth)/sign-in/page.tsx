import { SignInForm } from "@/features/auth/components/sign-in-form";
import { requireUnAuth } from "@/features/auth/actions";

export const instant = false;

export default async function SignInPage() {
    await requireUnAuth();

    return <SignInForm />;
}