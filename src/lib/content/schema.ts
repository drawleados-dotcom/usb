import { LOAN_RATE, LOAN_YEARS } from "@/lib/calculator/engine";
import { addonUnits, projectStatuses, type SectionKey } from "./defaults";

export type Field = {
  name: string;
  label: string;
  type: "text" | "textarea" | "image" | "link" | "select" | "rating" | "number";
  /** Starts a new titled block in the form. */
  heading?: string;
  help?: string;
  /** Longest text, or the highest number. */
  max?: number;
  /** Lowest number. */
  min?: number;
  /** Allows a number like 8.5. */
  decimals?: boolean;
  optional?: boolean;
  options?: { value: string; label: string }[];
};

export type Section = {
  key: SectionKey;
  title: string;
  description: string;
  group: string;
  fields: Field[];
  /** Present when the section is a list of items. */
  list?: {
    item: string;
    titleField: string;
    min: number;
    max: number;
    /** This number field must add up to 100. */
    percentField?: string;
  };
};

export type FieldErrors = Record<string, string>;
export type Item = Record<string, string | number>;

const text = (name: string, label: string, extra: Partial<Field> = {}): Field => ({
  name,
  label,
  type: "text",
  max: 120,
  ...extra,
});
const area = (name: string, label: string, extra: Partial<Field> = {}): Field => ({
  name,
  label,
  type: "textarea",
  max: 800,
  ...extra,
});
const number = (name: string, label: string, min: number, max: number, extra: Partial<Field> = {}): Field => ({
  name,
  label,
  type: "number",
  min,
  max,
  ...extra,
});
const image = (extra: Partial<Field> = {}): Field => ({ name: "image", label: "Photo", type: "image", ...extra });
const link = (name: string, label: string, extra: Partial<Field> = {}): Field => ({
  name,
  label,
  type: "link",
  max: 500,
  ...extra,
});
const alt = text("alt", "Photo description", { help: "Read aloud to visitors who can't see the photo.", max: 160 });
const title = (name: string, label = "Heading") =>
  area(name, label, { max: 200, help: "Press Enter where the line should break on desktop." });
const fixed = (item: string, titleField: string, count: number) => ({ item, titleField, min: count, max: count });

export const sections: Section[] = [
  {
    key: "projects",
    title: "Projects",
    description: "Homes shown in the Delivered, Under Construction and Coming Soon tabs. A tab with no projects is hidden.",
    group: "Showcase",
    list: { item: "project", titleField: "name", min: 1, max: 60 },
    fields: [
      text("name", "Name"),
      { name: "status", label: "Tab", type: "select", options: projectStatuses },
      text("location", "Location"),
      text("plot", "Plot area", { max: 40 }),
      text("buildUp", "Build-up area", { max: 40 }),
      image(),
      link("link", "View Project link", { optional: true, help: "Leave empty to use the general projects link." }),
    ],
  },
  {
    key: "stories",
    title: "YouTube videos",
    description: "Video cards under the YouTube channel banner.",
    group: "Showcase",
    list: { item: "video", titleField: "title", min: 1, max: 24 },
    fields: [
      text("title", "Video title", { help: "Shown on one line. Long titles end with “…”." }),
      image(),
      link("link", "Video link", { optional: true, help: "Leave empty to use the default video link." }),
    ],
  },
  {
    key: "reviews",
    title: "Reviews",
    description: "Shown only while live Google reviews are not connected.",
    group: "Showcase",
    list: { item: "review", titleField: "name", min: 1, max: 24 },
    fields: [
      text("name", "Name", { max: 60 }),
      text("date", "Date", { max: 40 }),
      { name: "rating", label: "Stars", type: "rating" },
      area("text", "Review", { max: 210, help: "Up to 210 characters fit on the card." }),
      image(),
    ],
  },
  {
    key: "interiors",
    title: "Interior photos",
    description: "The four photos in the interiors section. The first is the wide one, the last is the tall one.",
    group: "Showcase",
    list: fixed("photo", "alt", 4),
    fields: [image(), alt],
  },
  {
    key: "team",
    title: "Team photos",
    description: "The seven photos in the team gallery, in display order.",
    group: "Showcase",
    list: fixed("photo", "alt", 7),
    fields: [image(), alt],
  },
  {
    key: "text",
    title: "Page text",
    description: "Headings and paragraphs in every section of the homepage.",
    group: "Content",
    fields: [
      text("heroBadge", "Badge", { heading: "Hero" }),
      title("heroTitle"),
      text("aboutBadge", "Badge", { heading: "About" }),
      title("aboutTitle"),
      area("aboutText", "Paragraph"),
      text("residentialTitleBold", "Heading, bold part", { heading: "Residential construction" }),
      title("residentialTitle", "Heading, rest"),
      area("residentialText", "Paragraph"),
      text("projectsBadge", "Badge", { heading: "Projects" }),
      title("projectsTitle"),
      area("projectsText", "Paragraph"),
      text("appBadge", "Badge", { heading: "My Home app" }),
      title("appTitle"),
      text("appHighlight", "Heading, yellow part"),
      area("appText", "Paragraph"),
      text("companyLabel", "Label", { heading: "Leading company" }),
      title("companyTitle"),
      area("companyText", "Paragraph"),
      text("interiorsBadge", "Badge", { heading: "Interiors" }),
      title("interiorsTitle"),
      area("interiorsText", "Paragraph"),
      text("whyBadge", "Badge", { heading: "Why choose us" }),
      title("whyTitle"),
      area("whyText", "Paragraph"),
      text("careersBadge", "Badge", { heading: "Careers" }),
      title("careersTitle"),
      area("careersText", "Paragraph"),
      text("careersButton", "Button", { max: 40 }),
      text("teamBadge", "Badge", { heading: "Team" }),
      title("teamTitle"),
      area("teamText", "Paragraph"),
      text("packagesBadge", "Badge", { heading: "Packages" }),
      title("packagesTitle"),
      text("reviewsBadge", "Badge", { heading: "Reviews" }),
      title("reviewsTitle"),
      title("faqTitle", "FAQ heading"),
    ],
  },
  {
    key: "heroPoints",
    title: "Hero points",
    description: "The three ticked points under the main heading.",
    group: "Content",
    list: fixed("point", "line1", 3),
    fields: [text("line1", "First line", { max: 30 }), text("line2", "Second line", { max: 30 })],
  },
  {
    key: "projectStats",
    title: "Project numbers",
    description: "The three large numbers below the hero.",
    group: "Content",
    list: fixed("number", "label", 3),
    fields: [text("value", "Number", { max: 12 }), text("label", "Label", { max: 40 })],
  },
  {
    key: "companyStats",
    title: "Company numbers",
    description: "The four numbers in the residential construction section.",
    group: "Content",
    list: fixed("number", "label", 4),
    fields: [text("value", "Number", { max: 12 }), text("label", "Label", { max: 30 })],
  },
  {
    key: "channel",
    title: "YouTube channel",
    description: "The channel banner above the customer stories.",
    group: "Content",
    fields: [
      text("name", "Channel name", { max: 60 }),
      text("subscribers", "Subscribers", { max: 12 }),
      text("stories", "Project stories", { max: 12 }),
      text("views", "Views", { max: 12 }),
    ],
  },
  {
    key: "appFeatures",
    title: "App features",
    description: "The four cards beside the phone.",
    group: "Content",
    list: fixed("feature", "title", 4),
    fields: [text("title", "Title", { max: 28 }), text("text", "Description", { max: 45 })],
  },
  {
    key: "companyPoints",
    title: "Company points",
    description: "The three small icons in the leading company section.",
    group: "Content",
    list: fixed("point", "line1", 3),
    fields: [
      text("line1", "First line", { max: 24 }),
      text("line2", "Second line", { max: 24 }),
      image({ label: "Icon" }),
    ],
  },
  {
    key: "reasons",
    title: "Why choose us",
    description: "The four photo cards. Text sits on the bottom of the photo, so choose one that is dark there.",
    group: "Content",
    list: fixed("card", "accent", 4),
    fields: [
      text("accent", "Title, yellow part", { max: 20 }),
      text("title", "Title, white part", { max: 20 }),
      area("text", "Description", { max: 130 }),
      image(),
    ],
  },
  {
    key: "careerPerks",
    title: "Career benefits",
    description: "The ticked list in the careers section.",
    group: "Content",
    list: { item: "benefit", titleField: "text", min: 1, max: 10 },
    fields: [text("text", "Benefit", { max: 60 })],
  },
  {
    key: "faqs",
    title: "FAQs",
    description: "Questions at the bottom of the page. The first one starts open.",
    group: "Content",
    list: { item: "question", titleField: "question", min: 1, max: 30 },
    fields: [text("question", "Question", { max: 160 }), area("answer", "Answer")],
  },
  {
    key: "package",
    title: "Package price",
    description: "The yellow header of the pricing card.",
    group: "Pricing",
    fields: [
      text("name", "Package name", { max: 24 }),
      text("label", "Label", { max: 40 }),
      area("description", "Description", { max: 150 }),
      text("price", "Price", { max: 12 }),
      text("unit", "Unit", { max: 12 }),
      text("oldPrice", "Old price", { max: 12, optional: true, help: "Shown crossed out. Leave empty to hide it." }),
      text("note", "Offer note", { max: 50, optional: true }),
    ],
  },
  {
    key: "packageFeatures",
    title: "Package features",
    description: "What the package includes.",
    group: "Pricing",
    list: { item: "feature", titleField: "title", min: 1, max: 20 },
    fields: [text("title", "Title", { max: 60 }), text("text", "Description")],
  },
  {
    key: "calculatorPackages",
    title: "Calculator packages",
    description: "Packages and rates in the construction calculator.",
    group: "Calculator",
    list: { item: "package", titleField: "name", min: 1, max: 8 },
    fields: [
      text("name", "Name", { max: 20 }),
      text("badge", "Badge", { max: 14, optional: true, help: "Small label above the package, such as Popular." }),
      number("rate", "Construction rate (₹ per sq.ft)", 1, 100_000),
      number("parkingRate", "Car parking rate (₹ per sq.ft)", 0, 100_000),
    ],
  },
  {
    key: "calculatorAddons",
    title: "Calculator extras",
    description: "Optional extras visitors can add to their estimate.",
    group: "Calculator",
    list: { item: "extra", titleField: "name", min: 1, max: 30 },
    fields: [
      text("name", "Name", { max: 50 }),
      { name: "unit", label: "Priced", type: "select", options: addonUnits },
      number("price", "Price (₹)", 0, 100_000_000),
      number("quantity", "Starting quantity", 1, 100_000, { help: "Not used for a fixed price." }),
    ],
  },
  {
    key: "calculatorPhases",
    title: "Calculator phases",
    description: "How the construction cost is split. The shares must add up to 100%.",
    group: "Calculator",
    list: { item: "phase", titleField: "name", min: 1, max: 20, percentField: "percent" },
    fields: [text("name", "Name", { max: 50 }), number("percent", "Share (%)", 0, 100, { decimals: true })],
  },
  {
    key: "calculator",
    title: "Calculator settings",
    description: "Text, timeline and loan settings for the construction calculator.",
    group: "Calculator",
    fields: [
      text("badge", "Badge", { heading: "Page text" }),
      title("title"),
      area("text", "Paragraph", { max: 200 }),
      area("disclaimer", "Note under the estimate"),
      number("baseMonths", "Months for one floor", 1, 60, { heading: "Estimate" }),
      number("monthsPerFloor", "Months for each extra floor", 0, 24),
      number("maxFloors", "Most floors to offer", 1, 8),
      number("parkingBay", "Space for each car (sq.ft)", 1, 1000),
      number("rangePercent", "Likely range (± %)", 0, 50, { decimals: true }),
      number("loanRate", "Starting interest rate (%)", LOAN_RATE.min, LOAN_RATE.max, { heading: "EMI", decimals: true }),
      number("loanYears", "Starting loan period (years)", LOAN_YEARS.min, LOAN_YEARS.max),
    ],
  },
  {
    key: "links",
    title: "Buttons and links",
    description:
      "Where each button goes. Use a full address (https://…), a phone (tel:…), an email (mailto:…) or a section such as #projects.",
    group: "Settings",
    fields: [
      link("consultation", "Book a Consultation", { help: "For WhatsApp, use https://wa.me/ and your number with country code." }),
      link("contact", "Contact Us"),
      link("youtube", "Subscribe (YouTube channel)"),
      link("tour", "Videos without their own link"),
      link("joinTeam", "Join Our Team"),
      link("teamMoments", "See More Team Moments"),
      link("interiors", "View Interior Works"),
      link("projects", "View Project (default)"),
      link("knowMore", "Know More"),
    ],
  },
  {
    key: "nav",
    title: "Menu",
    description: "Links in the top menu. Up to eight fit on desktop.",
    group: "Settings",
    list: { item: "link", titleField: "label", min: 1, max: 8 },
    fields: [text("label", "Label", { max: 26 }), link("href", "Link")],
  },
];

export const findSection = (key: string) => sections.find((section) => section.key === key);

const LINK = /^(#[\w-]+|\/(?![/\\])\S*|https?:\/\/[^\s]+|mailto:[^\s]+|tel:\+?[\d\s()-]+)$/i;
const IMAGE = /^\/(images\/[\w-]+\.(png|jpg|webp)|uploads\/[a-f0-9]{32}\.webp)$/;

function checkField(field: Field, raw: unknown): { value: string | number; error?: string } {
  if (field.type === "rating") {
    const value = Number(raw);
    return Number.isInteger(value) && value >= 1 && value <= 5 ? { value } : { value: 5, error: "Choose 1 to 5 stars." };
  }
  if (field.type === "number") {
    const { min = 0, max = Number.MAX_SAFE_INTEGER, decimals } = field;
    const value = typeof raw === "number" ? raw : typeof raw === "string" && raw.trim() ? Number(raw) : NaN;
    if (value >= min && value <= max && (decimals || Number.isInteger(value))) return { value };
    return { value: min, error: `Enter a ${decimals ? "" : "whole "}number from ${min} to ${max.toLocaleString("en-IN")}.` };
  }
  const value = typeof raw === "string" ? raw.replace(/\r\n/g, "\n").trim() : "";
  if (!value) return field.optional ? { value } : { value, error: `${field.label} is required.` };
  if (field.max && value.length > field.max) return { value, error: `Keep this to ${field.max} characters or fewer.` };
  if (field.type === "link" && !LINK.test(value))
    return { value, error: "Start with https://, tel:, mailto:, / or # (for example #projects)." };
  if (field.type === "image" && !IMAGE.test(value)) return { value, error: "Upload a photo." };
  if (field.type === "select" && !field.options?.some((option) => option.value === value))
    return { value, error: "Choose an option." };
  return { value };
}

/** Keeps only known fields. Error keys are "field" or "index.field". */
export function validateSection(section: Section, input: unknown) {
  const errors: FieldErrors = {};
  const clean = (raw: unknown, prefix: string): Item => {
    const source = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
    return Object.fromEntries(
      section.fields.map((field) => {
        const { value, error } = checkField(field, source[field.name]);
        if (error) errors[prefix + field.name] = error;
        return [field.name, value];
      }),
    );
  };
  if (!section.list) return { value: clean(input, ""), errors };

  const items = Array.isArray(input) ? input : [];
  const { min, max, item } = section.list;
  if (items.length < min || items.length > max) {
    errors._ = min === max ? `This section needs exactly ${min} items.` : `Add between ${min} and ${max} ${item}s.`;
    return { value: [], errors };
  }
  const value = items.map((raw, i) => clean(raw, `${i}.`));
  const { percentField } = section.list;
  if (percentField && !Object.keys(errors).length) {
    const total = value.reduce((sum, row) => sum + Number(row[percentField]), 0);
    if (Math.abs(total - 100) > 0.001) errors._ = `The shares add up to ${Number(total.toFixed(2))}%. Change them to total 100%.`;
  }
  return { value, errors };
}
