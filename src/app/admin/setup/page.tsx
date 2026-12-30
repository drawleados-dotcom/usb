import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SetupForm } from "@/components/admin/account-forms";
import { AuthCard } from "@/components/admin/auth-card";
import { readAdmin } from "@/lib/auth/session";
import { canSetUp, needsSetupKey } from "@/lib/auth/setup-key";

export const metadata = { title: "Create admin account" };

async function Setup() {
  await io();
  if (!canSetUp() || readAdmin()) redirect("/admin/login");
  return (
    <AuthCard title="Create your admin account" text="This is the only account that can edit the website.">
      <SetupForm needsKey={needsSetupKey} />
    </AuthCard>
  );
}

export default function SetupPage() {
  return (
    <Suspense fallback={<AuthCard title="Create your admin account" text="Loading…" />}>
      <Setup />
    </Suspense>
  );
}
