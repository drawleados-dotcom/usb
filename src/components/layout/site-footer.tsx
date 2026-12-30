import { cacheLife } from "next/cache";
import Image from "next/image";
import { ContactDetails } from "@/components/site/contact-details";
import { ContentLink } from "@/components/shared/content-link";
import { Lines } from "@/components/shared/lines";
import { pageHref } from "@/lib/content/page-href";
import { getContent } from "@/lib/content/store";

async function getYear() {
  "use cache";
  cacheLife("hours");
  return new Intl.DateTimeFormat("en", { year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date());
}

const headingClass = "font-heading text-[16px] font-semibold text-white";
const linkClass = "inline-block py-1.5 transition-colors hover:text-brand";

export async function SiteFooter({ path }: { path: string }) {
  const [{ footer, footerLinks, socials, business }, year] = await Promise.all([getContent(), getYear()]);
  const hasContact = Boolean(business.phone || business.whatsapp || business.email || business.address || business.hours);
  return (
    <footer id="footer" className="bg-[#1c1c1c] text-[15px] leading-6 text-white/75">
      <div className="frame grid gap-10 py-14 md:grid-cols-2 lg:flex lg:justify-between lg:gap-16 lg:py-16">
        <div className="max-w-[360px]">
          <span className="inline-block rounded-xl bg-white px-3 py-2">
            <Image src={footer.logo} alt={business.name} width={80} height={56} className="h-14 w-auto max-w-[180px] object-contain" />
          </span>
          <p className="mt-5">
            <Lines text={footer.text} />
          </p>
        </div>
        {footerLinks.length > 0 && (
          <nav aria-label="Footer">
            <h2 className={headingClass}>{footer.linksTitle}</h2>
            <ul className="mt-3 gap-x-10 sm:columns-2">
              {footerLinks.map((item, i) => (
                <li key={i}>
                  <ContentLink href={pageHref(item.href, path)} className={linkClass}>
                    {item.label}
                  </ContentLink>
                </li>
              ))}
            </ul>
          </nav>
        )}
        {hasContact && (
          <div className="max-w-[300px]">
            <h2 className={headingClass}>{footer.contactTitle}</h2>
            <ContactDetails business={business} className="mt-3 [&_a:hover]:text-brand" />
          </div>
        )}
        {socials.length > 0 && (
          <div>
            <h2 className={headingClass}>{footer.socialTitle}</h2>
            <ul className="mt-3">
              {socials.map((item, i) => (
                <li key={i}>
                  <ContentLink href={item.href} className={linkClass}>
                    {item.label}
                  </ContentLink>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <p className="frame border-t border-white/10 py-6 text-[14px]">{footer.copyright.replace("{year}", year)}</p>
    </footer>
  );
}
