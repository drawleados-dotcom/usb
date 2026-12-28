import Image from "next/image";

export function AuthCard({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#f7f7f8] p-5">
      <div className="w-full max-w-[420px] rounded-2xl border border-black/5 bg-white p-7 shadow-sm sm:p-9">
        <Image src="/images/logo.png" alt="Urban Space Builders" width={80} height={56} loading="eager" />
        <h1 className="mt-6 font-heading text-[24px] font-semibold text-navy">{title}</h1>
        {text && <p className="mt-2 text-[15px] leading-6 text-slate">{text}</p>}
        <div className="mt-6">{children}</div>
      </div>
    </main>
  );
}
