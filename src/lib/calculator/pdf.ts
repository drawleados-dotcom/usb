import { floorLabel, formatNumber, formatRupees, type CalculatorConfig, type CalculatorInput, type Estimate } from "./engine";

type Report = {
  config: CalculatorConfig;
  input: CalculatorInput;
  estimate: Estimate;
  loan: { rate: number; years: number; monthly: number };
  disclaimer: string;
};

export async function downloadPdf({ config, input, estimate, loan, disclaimer }: Report) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 48;
  const right = doc.internal.pageSize.getWidth() - margin;
  const bottom = doc.internal.pageSize.getHeight() - margin;
  let y = margin;

  // The built-in PDF fonts have no rupee sign.
  const clean = (text: string) => text.replaceAll("₹", "Rs. ");
  const room = (height: number) => {
    if (y + height <= bottom) return;
    doc.addPage();
    y = margin;
  };
  const heading = (text: string, size = 13) => {
    room(size + 34); // keeps a heading with its first line
    doc.setFont("helvetica", "bold").setFontSize(size).setTextColor(15, 23, 42);
    doc.text(clean(text), margin, y + size);
    y += size + 10;
  };
  const paragraph = (text: string, size = 10) => {
    doc.setFont("helvetica", "normal").setFontSize(size).setTextColor(71, 85, 105);
    for (const line of doc.splitTextToSize(clean(text), right - margin) as string[]) {
      room(size + 4);
      doc.text(line, margin, y + size);
      y += size + 4;
    }
  };
  const row = (label: string, amount: string) => {
    room(16);
    doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(71, 85, 105);
    doc.text(clean(label), margin, y + 10);
    doc.text(clean(amount), right, y + 10, { align: "right" });
    y += 16;
  };
  const rule = () => {
    room(24);
    doc.setDrawColor(253, 205, 6).line(margin, y + 10, right, y + 10);
    y += 24;
  };

  heading("Urban Space Builders", 11);
  heading("House Construction Cost Estimate", 18);
  row("Plot area", `${formatNumber(input.plotArea)} sq.ft`);
  row("Total built-up area", `${formatNumber(estimate.totalArea)} sq.ft`);
  row("Floors", floorLabel(input.floors));
  row("Package", `${config.packages[input.package].name} (${formatRupees(config.packages[input.package].rate)}/sq.ft)`);
  row("Estimated duration", `${estimate.months} months`);
  rule();

  heading(`Total estimated cost: ${formatRupees(estimate.total)}`, 16);
  paragraph(`Likely range: ${formatRupees(estimate.low)} - ${formatRupees(estimate.high)} (${formatRupees(estimate.perSqft)}/sq.ft overall)`);
  rule();

  heading("Construction cost by phase");
  for (const phase of estimate.phases) row(`${phase.name} (${phase.percent}%)`, formatRupees(phase.amount));
  rule();

  if (estimate.extras.length) {
    heading("Extras included");
    for (const extra of estimate.extras) row(extra.name, formatRupees(extra.amount));
    rule();
  }

  heading("EMI estimate");
  paragraph(`${formatRupees(loan.monthly)} per month at ${loan.rate}% interest over ${loan.years} years, if the full cost is financed.`);
  rule();
  paragraph(disclaimer, 9);

  doc.save("construction-cost-estimate.pdf");
}
