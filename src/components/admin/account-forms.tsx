"use client";

import { useActionState } from "react";
import { changeEmail, changePassword, login, setup, type FormState } from "@/lib/auth/actions";
import { Input, Notice, primaryButton } from "./form";

const initial: FormState = {};

export function LoginForm() {
  const [state, action, pending] = useActionState(login, initial);
  return (
    <form action={action} className="grid gap-5">
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <Input id="email" name="email" type="email" label="Email" autoComplete="username" defaultValue={state.email} required />
      <Input id="password" name="password" type="password" label="Password" autoComplete="current-password" required />
      <button disabled={pending} className={primaryButton}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

function NewPassword() {
  return (
    <>
      <Input
        id="password"
        name="password"
        type="password"
        label="New password (at least 10 characters)"
        autoComplete="new-password"
        minLength={10}
        required
      />
      <Input id="repeat" name="repeat" type="password" label="Repeat new password" autoComplete="new-password" required />
    </>
  );
}

export function SetupForm({ needsKey }: { needsKey: boolean }) {
  const [state, action, pending] = useActionState(setup, initial);
  return (
    <form action={action} className="grid gap-5">
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <Input id="email" name="email" type="email" label="Email" autoComplete="username" defaultValue={state.email} required />
      {needsKey && <Input id="key" name="key" type="password" label="Setup key (ADMIN_SETUP_KEY on the server)" autoComplete="off" required />}
      <NewPassword />
      <button disabled={pending} className={primaryButton}>
        {pending ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}

export function EmailForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState(changeEmail, initial);
  return (
    <form action={action} className="grid max-w-md gap-5">
      {state.error && <Notice tone="error">{state.error}</Notice>}
      {state.success && <Notice tone="success">{state.success}</Notice>}
      <Input id="new-email" name="email" type="email" label="Email" autoComplete="username" defaultValue={state.email ?? email} required />
      <Input id="email-current" name="current" type="password" label="Current password" autoComplete="current-password" required />
      <button disabled={pending} className={`${primaryButton} justify-self-start`}>
        {pending ? "Changing…" : "Change email"}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, initial);
  return (
    <form action={action} className="grid max-w-md gap-5">
      {state.error && <Notice tone="error">{state.error}</Notice>}
      {state.success && <Notice tone="success">{state.success}</Notice>}
      <Input id="current" name="current" type="password" label="Current password" autoComplete="current-password" required />
      <NewPassword />
      <button disabled={pending} className={`${primaryButton} justify-self-start`}>
        {pending ? "Changing…" : "Change password"}
      </button>
    </form>
  );
}
