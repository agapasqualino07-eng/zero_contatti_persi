import { ctaHref, whatsappConfigured } from "@/lib/site-config";

type Variant = "primary" | "bright" | "ghost" | "ghostDark";
type Size = "md" | "lg" | "xl";

const variants: Record<Variant, string> = {
  primary: "bg-ok text-white shadow-card hover:bg-ok-dark",
  bright: "bg-ok-bright text-ink shadow-[0_10px_32px_-8px_rgb(34_197_94/0.7)] hover:bg-[#4ade80]",
  ghost: "border border-ink/25 text-ink hover:bg-ink/5",
  ghostDark: "border border-white/30 text-paper hover:bg-white/10",
};
const sizes: Record<Size, string> = {
  md: "min-h-11 px-4 py-2.5 text-sm",
  lg: "min-h-14 px-7 py-4 text-base",
  xl: "min-h-16 px-9 py-4 text-lg font-bold",
};

export function CtaLink({
  children = "Voglio l'audit gratuito di 14 giorni",
  variant = "primary",
  size = "lg",
  className = "",
  message,
}: {
  children?: React.ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  message?: string;
}) {
  const external = whatsappConfigured;
  return (
    <a
      href={ctaHref(message)}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl font-semibold transition duration-200 hover:-translate-y-0.5 active:translate-y-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {external && (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 shrink-0 fill-current">
          <path d="M12 2C6.5 2 2 6.5 2 12c0 1.8.5 3.6 1.4 5.1L2 22l5.1-1.3c1.4.8 3.1 1.2 4.9 1.2 5.5 0 10-4.5 10-10S17.5 2 12 2zm0 18.1c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3.1.8.8-3-.2-.3C4 14.8 3.6 13.4 3.6 12c0-4.6 3.8-8.4 8.4-8.4s8.4 3.8 8.4 8.4-3.8 8.4-8.4 8.4zm4.6-6.3c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.2-.7.8-.8 1-.2.2-.3.2-.5.1-.2-.1-1-.4-1.9-1.2-.7-.6-1.2-1.4-1.3-1.6-.2-.2 0-.4.1-.5.1-.1.2-.3.4-.4.1-.1.2-.2.2-.4.1-.2 0-.3 0-.5s-.6-1.5-.9-2c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.2-.9.9-.9 2.2s1 2.6 1.1 2.7c.1.2 2 3 4.7 4.2.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2 0-.2-.2-.2-.4-.3z" />
        </svg>
      )}
      {children}
    </a>
  );
}
