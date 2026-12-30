export type FormFieldConfig = { label: string; type: string; required: string; options: string };
export type Submission = {
  name: string;
  phone: string;
  email: string;
  message: string;
  /** Answers to every other question. */
  answers: { label: string; value: string }[];
};

const limits: Record<string, number> = { name: 100, phone: 30, email: 150, message: 3000 };
const MAIN = ["name", "phone", "email", "message"] as const;

/** Reads what a visitor sent, using the form as it is set up now. */
export function readSubmission(fields: FormFieldConfig[], values: Record<string, unknown>) {
  const lead: Submission = { name: "", phone: "", email: "", message: "", answers: [] };
  const errors: Record<string, string> = {};
  for (const { label, type, required, options } of fields) {
    const raw = values[label];
    const value = typeof raw === "string" ? raw.trim().slice(0, limits[type] ?? 300) : "";
    if (!value) {
      if (required === "yes") errors[label] = "Please fill this in.";
      continue;
    }
    if (type === "phone") {
      const digits = value.replace(/\D/g, "").length;
      if (!/^\+?[\d\s().-]+$/.test(value) || digits < 8 || digits > 15) errors[label] = "Enter a valid phone number.";
    }
    if (type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) errors[label] = "Enter a valid email address.";
    if (type === "select" && !options.split("\n").includes(value)) errors[label] = "Choose an option from the list.";

    const main = MAIN.find((key) => key === type);
    if (main && !lead[main]) lead[main] = value;
    else lead.answers.push({ label, value });
  }
  return { lead, errors };
}
