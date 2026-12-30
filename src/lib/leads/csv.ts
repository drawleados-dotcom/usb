/** Text typed by visitors must not run as a spreadsheet formula, so a leading = + - @ gets an apostrophe. Phone numbers are safe. */
const cell = (value: string) => {
  const safe = /^[=+\-@\t\r]/.test(value) && !/^\+?[\d\s().-]+$/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};

/** Starts with a byte order mark so Excel reads Tamil and ₹ correctly. */
export const toCsv = (rows: string[][]) => `\uFEFF${rows.map((row) => `${row.map(cell).join(",")}\r\n`).join("")}`;
