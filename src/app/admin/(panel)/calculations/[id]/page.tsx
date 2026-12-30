import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageTitle } from "@/components/admin/page-title";
import { TranslateButton } from "@/components/admin/translate-button";
import { requireAdmin } from "@/lib/auth/session";
import { floorLabel, formatNumber, formatRupees, type CalculatorConfig } from "@/lib/calculator/engine";
import { describeAddons, sameText, type Extraction } from "@/lib/calculator/extract";
import { leadOfCalculation, readCalculation } from "@/lib/calculator/store";

// Every admin page checks the sign-in first and may redirect, so it can't render instantly.
export const instant = false;

export const metadata = { title: "Calculation" };

const formatDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Kolkata" });
const NOT_MENTIONED = "Not mentioned";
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

/** What was heard, with the visitor's own units beside any converted area. */
function understood({ values, spoken }: Extraction, rates: CalculatorConfig): [string, string][] {
  const area = (key: "plotArea" | "builtUpArea") => {
    const [value, said] = [values[key], spoken[key]];
    if (value === undefined) return said ? `Said ${said}, not used` : NOT_MENTIONED;
    const text = `${formatNumber(value)} sq.ft`;
    return said && said !== text ? `${text} (said ${said})` : text;
  };
  return [
    ["Plot area", area("plotArea")],
    ["Built-up area per floor", area("builtUpArea")],
    ["Floors", values.floors === undefined ? NOT_MENTIONED : floorLabel(values.floors)],
    ["Package", values.package === undefined ? NOT_MENTIONED : (rates.packages[values.package]?.name ?? "Removed package")],
    ["Car parking", values.parkingCars === undefined ? NOT_MENTIONED : String(values.parkingCars)],
    ["Extras", describeAddons(rates, values.addons.filter((addon) => rates.addons[addon.index]))],
  ];
}

type Props = PageProps<"/admin/calculations/[id]">;

async function Detail({ params }: Pick<Props, "params">) {
  await requireAdmin();
  const record = readCalculation((await params).id, null);
  if (!record) notFound();
  const { input, result, rates, extraction, corrections } = record;
  const plan = rates.packages[input.package];
  const lead = leadOfCalculation(record.id);
  const spokenText = record.editedText ?? record.transcript;

  return (
    <>
      <PageTitle
        back={{ href: "/admin/calculations", label: "Calculations" }}
        title={formatRupees(result.total)}
        text={`${formatDate.format(record.createdAt)}, ${record.method === "voice" ? "voice input" : "manual input"}`}
      />

      {lead && (
        <Block title="Lead">
          <Link href={`/admin/leads/${lead.id}`} className="font-medium underline underline-offset-2">
            {lead.name}
          </Link>
          {lead.phone && <p className="text-slate">{lead.phone}</p>}
        </Block>
      )}
      {record.transcript && (
        <Block title="What the visitor said">
          <p className="whitespace-pre-wrap">{record.transcript}</p>
          {record.editedText && (
            <>
              <h3 className="mt-4 font-semibold text-navy">Text after their edits</h3>
              <p className="whitespace-pre-wrap">{record.editedText}</p>
            </>
          )}
        </Block>
      )}
      {spokenText && (
        <Block title="English translation">
          {!record.english ? (
            <TranslateButton id={record.id} />
          ) : sameText(record.english, spokenText) ? (
            <p className="text-slate">Not needed. The visitor spoke English.</p>
          ) : (
            <p className="whitespace-pre-wrap">{record.english}</p>
          )}
        </Block>
      )}
      {extraction && (
        <Block title="What the calculator understood">
          <Rows rows={understood(extraction, rates)} />
          {extraction.notes.length > 0 && (
            <>
              <h3 className="mt-4 font-semibold text-navy">Notes shown to the visitor</h3>
              <ul className="list-disc pl-5">
                {extraction.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </>
          )}
          {extraction.unused.length > 0 && <p className="mt-4 text-slate">Mentioned but not used: {extraction.unused.join(", ")}</p>}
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
