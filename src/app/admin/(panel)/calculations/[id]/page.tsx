import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageTitle } from "@/components/admin/page-title";
import { requireAdmin } from "@/lib/auth/session";
import { floorLabel, formatNumber, formatRupees } from "@/lib/calculator/engine";
import { readCalculation } from "@/lib/calculator/store";

// Every admin page checks the sign-in first and may redirect, so it can't render instantly.
export const instant = false;

export const metadata = { title: "Calculation" };

const formatDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Kolkata" });
const fieldNames: Record<string, string> = {
  plotArea: "Plot area",
  builtUpArea: "Built-up area per floor",
  floors: "Floors",
  parkingCars: "Car parking",
  package: "Package",
  addons: "Extras",
};

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-5 rounded-xl border border-black/10 bg-white p-5">
      <h2 className="font-heading text-[17px] font-semibold text-navy">{title}</h2>
      <div className="mt-3 text-[15px] leading-6">{children}</div>
    </section>
  );
}

function Rows({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="divide-y divide-black/10">
      {rows.map(([label, value], i) => (
        <div key={i} className="flex flex-wrap justify-between gap-x-6 py-2">
          <dt className="text-slate">{label}</dt>
          <dd className="font-medium text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

type Props = PageProps<"/admin/calculations/[id]">;

async function Detail({ params }: Pick<Props, "params">) {
  await requireAdmin();
  const record = readCalculation((await params).id, null);
  if (!record) notFound();
  const { input, result, rates, extraction, corrections } = record;
  const plan = rates.packages[input.package];

  return (
    <>
      <PageTitle
        back={{ href: "/admin/calculations", label: "Calculations" }}
        title={formatRupees(result.total)}
        text={`${formatDate.format(record.createdAt)}, ${record.method === "voice" ? "voice input" : "manual input"}`}
      />

      {record.transcript && (
        <Block title="What the visitor said">
          <p className="whitespace-pre-wrap">{record.transcript}</p>
          {record.editedText && (
            <>
              <h3 className="mt-4 font-semibold text-navy">Text after their edits</h3>
              <p className="whitespace-pre-wrap">{record.editedText}</p>
            </>
          )}
          {extraction && extraction.unused.length > 0 && <p className="mt-4 text-slate">Mentioned but not used: {extraction.unused.join(", ")}</p>}
        </Block>
      )}
      {corrections && (
        <Block title="Changed or added by the visitor">
          {corrections.length ? (
            <Rows rows={corrections.map(({ field, extracted, confirmed }) => [fieldNames[field] ?? field, `${extracted ?? "Not mentioned"} → ${confirmed}`])} />
          ) : (
            <p className="text-slate">Nothing. They confirmed the details as understood.</p>
          )}
        </Block>
      )}
      <Block title="Confirmed details">
        <Rows
          rows={[
            ["Plot area", `${formatNumber(input.plotArea)} sq.ft`],
            ["Built-up area per floor", `${formatNumber(input.builtUpArea)} sq.ft`],
            ["Floors", floorLabel(input.floors)],
            ["Package", `${plan.name}, ${formatRupees(plan.rate)}/sq.ft`],
            ["Car parking", String(input.parkingCars)],
          ]}
        />
      </Block>
      <Block title="Estimate">
        <Rows
          rows={[
            ["Total built-up area", `${formatNumber(result.totalArea)} sq.ft`],
            ["Construction cost", formatRupees(result.baseCost)],
            ...result.extras.map((extra): [string, string] => [extra.name, formatRupees(extra.amount)]),
            ["Total", formatRupees(result.total)],
            ["Likely range", `${formatRupees(result.low)} – ${formatRupees(result.high)}`],
            ["Duration", `${result.months} months`],
          ]}
        />
      </Block>
      <Block title="Cost by phase">
        <Rows rows={result.phases.map((phase) => [`${phase.name} (${phase.percent}%)`, formatRupees(phase.amount)])} />
      </Block>
      <p className="text-[13px] text-slate-light">
        Record {record.id}. Formula version {record.formulaVersion}. Last updated {formatDate.format(record.updatedAt)}.
      </p>
    </>
  );
}

export default function CalculationPage({ params }: Props) {
  return (
    <Suspense fallback={<p className="text-slate">Loading…</p>}>
      <Detail params={params} />
    </Suspense>
  );
}
