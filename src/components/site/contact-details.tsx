import { ContentLink } from "@/components/shared/content-link";
import type { Content } from "@/lib/content/defaults";
import { cn } from "@/lib/utils";

/** Phone, email and address from the admin panel. Empty ones are left out. */
export function ContactDetails({ business, className }: { business: Content["business"]; className?: string }) {
  const { phone, whatsapp, email, address, hours, map } = business;
  const items = [
    phone && { label: "Phone", value: phone, href: `tel:${phone.replace(/[^\d+]/g, "")}` },
    whatsapp && { label: "WhatsApp", value: whatsapp, href: `https://wa.me/${whatsapp.replace(/\D/g, "")}` },
    email && { label: "Email", value: email, href: `mailto:${email}` },
    address && { label: "Address", value: address, href: map },
    hours && { label: "Opening hours", value: hours, href: "" },
  ].filter((item) => typeof item === "object");
  if (!items.length) return null;
  return (
    <dl className={cn("grid gap-3", className)}>
      {items.map(({ label, value, href }) => (
        <div key={label}>
          <dt className="text-[13px] opacity-75">{label}</dt>
          <dd className="break-words whitespace-pre-line">
            {href ? (
              <ContentLink href={href} className="transition-colors">
                {value}
              </ContentLink>
            ) : (
              value
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
