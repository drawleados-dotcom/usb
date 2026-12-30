import { EmailForm, PasswordForm } from "@/components/admin/account-forms";
import { PageTitle } from "@/components/admin/page-title";
import { requireAdmin } from "@/lib/auth/session";

// Every admin page checks the sign-in first and may redirect, so it can't render instantly.
export const instant = false;

export const metadata = { title: "Account" };

const card = "rounded-xl border border-black/10 bg-white p-5 md:p-7";

export default async function AccountPage() {
  const { email } = await requireAdmin();
  return (
    <>
      <PageTitle title="Account" back={{ href: "/admin/settings", label: "Settings" }} />
      <div className="grid gap-6">
        <section className={card}>
          <h2 className="mb-5 font-heading text-[18px] font-semibold text-navy">Sign-in email</h2>
          <EmailForm email={email} />
        </section>
        <section className={card}>
          <h2 className="font-heading text-[18px] font-semibold text-navy">Password</h2>
          <p className="mt-1 mb-5 text-[14px] text-slate">Changing it signs out every other device.</p>
          <PasswordForm />
        </section>
      </div>
    </>
  );
}
