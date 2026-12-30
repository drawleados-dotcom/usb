export const leadStatuses = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "visit", label: "Site visit" },
  { value: "quoted", label: "Quoted" },
  { value: "won", label: "Won" },
  { value: "lost", label: "Lost" },
];

export const statusLabel = (value: string) => leadStatuses.find((status) => status.value === value)?.label ?? value;
export const formLabels: Record<string, string> = { contact: "Contact form", popup: "Popup form", calculator: "Cost calculator", manual: "Added by hand" };
