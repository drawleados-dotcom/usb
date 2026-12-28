import type { SVGProps } from "react";

export function WhatsAppIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M12 0a12 12 0 0 0-10.3 18.1L0 24l6.1-1.6A12 12 0 1 0 12 0Z" />
      <path
        fill="var(--color-brand)"
        d="M8.8 6.2c-.3-.6-.5-.6-.8-.6h-.7c-.2 0-.6.1-1 .5-.3.4-1.200 1.200-1.200 2.900s1.300 3.400 1.400 3.600c.2.200 2.400 3.900 6 5.300 3 1.200 3.600.900 4.200.900.700-.1 2.100-.900 2.400-1.700.300-.800.300-1.500.200-1.700-.1-.1-.3-.2-.7-.4l-2.400-1.200c-.3-.1-.6-.2-.8.2l-1.100 1.400c-.2.200-.4.300-.8.100-.300-.2-1.500-.5-2.800-1.700-1-.900-1.700-2.100-1.900-2.400-.2-.4 0-.6.200-.7l.5-.6.4-.6v-.6L8.800 6.200Z"
      />
    </svg>
  );
}

export function YouTubeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 14" fill="currentColor" aria-hidden {...props}>
      <path
        fillRule="evenodd"
        d="M19.600 2.200A2.500 2.500 0 0 0 17.800.4C16.300 0 10 0 10 0S3.700 0 2.200.4A2.500 2.500 0 0 0 .4 2.200 26 26 0 0 0 0 7c0 1.600.1 3.200.4 4.800.2.900.9 1.600 1.800 1.800C3.700 14 10 14 10 14s6.300 0 7.800-.4c.900-.2 1.600-.9 1.800-1.800.3-1.600.4-3.200.4-4.800s-.1-3.200-.4-4.800ZM8 10V4l5.200 3L8 10Z"
      />
    </svg>
  );
}

/** Solid disc with a tick, used for the hero points and card statuses. */
export function CheckDisc(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...props}>
      <circle cx="12" cy="12" r="12" fill="currentColor" />
      <path d="m7 12.400 3.400 3.400L17 9" fill="none" stroke="#fff" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function StarIcon({ filled, ...props }: SVGProps<SVGSVGElement> & { filled: boolean }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden {...props}>
      <path
        d="M10 .8 12.300 7.400h6.900l-5.600 4.200 2.100 6.900L10 14.300l-5.700 4.200 2.100-6.900L.8 7.400h6.900L10 .8Z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth=".7"
      />
    </svg>
  );
}
