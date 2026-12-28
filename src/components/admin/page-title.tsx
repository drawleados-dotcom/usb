export function PageTitle({ title, text }: { title: string; text?: string }) {
  return (
    <header className="mb-7">
      <h1 className="font-heading text-[26px] leading-tight font-semibold text-navy">{title}</h1>
      {text && <p className="mt-2 max-w-[70ch] text-[15px] leading-6 text-slate">{text}</p>}
    </header>
  );
}
