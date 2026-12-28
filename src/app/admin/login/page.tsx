import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/account-forms";
import { AuthCard } from "@/components/admin/auth-card";
import { getAdmin, readAdmin } from "@/lib/auth/session";

export const metadata = { title: "Sign in" };

async function Login() {
  if (await getAdmin()) redirect("/admin");
  if (readAdmin())
    return (
      <AuthCard title="Sign in" text="Manage the content on your website.">
        <LoginForm />
      </AuthCard>
    );
  if (process.env.NODE_ENV === "development") redirect("/admin/setup");
  return (
    <AuthCard
      title="No admin account yet"
      text="Create the account on your own computer with “npm run dev”, then copy the project's data folder to this server."
    />
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthCard title="Sign in" text="Loading…" />}>
      <Login />
    </Suspense>
  );
}
