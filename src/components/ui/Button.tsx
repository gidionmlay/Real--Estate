import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "light" | "dark";

type BaseProps = {
  variant?: ButtonVariant;
  className?: string;
  children: ReactNode;
};

type ButtonAsLinkProps = BaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "children"> & {
    href: string;
  };

type ButtonAsButtonProps = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> & {
    href?: undefined;
  };

export type ButtonProps = ButtonAsLinkProps | ButtonAsButtonProps;

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  light:
    "bg-surface-white text-ink-primary hover:bg-white/90 focus-visible:outline-white",
  dark:
    "bg-brand-navy text-hero-text hover:bg-brand-navy-hover focus-visible:outline-white",
};

const BASE_CLASSES =
  "inline-flex items-center justify-center rounded-[var(--radius-button)] font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer whitespace-nowrap";

/**
 * Reusable Button supporting both Next.js Link navigation and native button actions.
 */
export function Button({
  variant = "light",
  className = "",
  children,
  ...props
}: ButtonProps) {
  const combinedClasses = `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${className}`.trim();

  if ("href" in props && props.href !== undefined) {
    const { href, ...linkRest } = props;
    return (
      <Link href={href} className={combinedClasses} {...linkRest}>
        {children}
      </Link>
    );
  }

  const buttonRest = props as Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "className" | "children"
  >;

  return (
    <button className={combinedClasses} {...buttonRest}>
      {children}
    </button>
  );
}

