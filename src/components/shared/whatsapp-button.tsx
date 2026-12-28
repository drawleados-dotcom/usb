import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ContentLink } from "./content-link";
import { WhatsAppIcon } from "./icons";

type WhatsAppButtonProps = { href: string; children: React.ReactNode; className?: string };

export function WhatsAppButton({ href, children, className }: WhatsAppButtonProps) {
  return (
    <Button asChild className={cn("gap-[10px]", className)}>
      <ContentLink href={href}>
        <WhatsAppIcon className="size-[25px]" />
        {children}
      </ContentLink>
    </Button>
  );
}
