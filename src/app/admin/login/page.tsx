import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/account-forms";
import { AuthCard } from "@/components/admin/auth-card";
import { getAdmin, readAdmin } from "@/lib/auth/session";
import { canSetUp } from "@/lib/auth/setup-key";

export const metadata = { title: "Sign in" };

async function Login() {
  if (await getAdmin()) redirect("/admin");
  if (readAdmin())
    return (
      <AuthCard title="Sign in" text="Manage the content on your website.">
        <LoginForm />
      </AuthCard>
    );
  if (canSetUp()) redirect("/admin/setup");
  return (
    <AuthCard
      title="No admin account yet"
      text="Set ADMIN_SETUP_KEY (at least 20 characters) in this server's environment variables, restart the website, then open this page again."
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
