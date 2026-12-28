import { PasswordForm } from "@/components/admin/account-forms";
import { PageTitle } from "@/components/admin/page-title";

// Every admin page checks the sign-in first and may redirect, so it can't render instantly.
export const instant = false;

export const metadata = { title: "Change password" };

export default function AccountPage() {
  return (
    <>
      <PageTitle title="Change password" text="Changing it signs out every other device." />
      <div className="rounded-xl border border-black/10 bg-white p-5 md:p-7">
        <PasswordForm />
      </div>
    </>
  );
}
