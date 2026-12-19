import Link from "next/link";
import type { ReactNode } from "react";
import { AppleIcon, ArrowUpRightIcon, ChromeIcon } from "@/components/icons";
import StoreLink from "@/components/seo/StoreLink";
import { products } from "@/lib/site";

export function buttonClasses(
  variant: keyof typeof variants = "primary",
  size: keyof typeof sizes = "md",
) {
  return `inline-flex items-center justify-center rounded-full text-center font-medium tracking-[-0.015em] transition-colors ${variants[variant]} ${sizes[size]}`;
}

type ButtonLinkProps = {
  href: string;
  children: ReactNode;
  variant?: keyof typeof variants;
  size?: "md" | "lg";
  className?: string;
};

const variants = {
  primary: "bg-ink text-white hover:bg-ink-soft",
  secondary: "bg-paper text-ink ring-1 ring-inset ring-line hover:bg-wash hover:ring-[#d6d0c7]",
} as const;

const sizes = {
  md: "min-h-10 px-4 py-2 text-[14.5px] gap-2",
  lg: "min-h-12 px-5 py-2.5 text-[15.5px] gap-2.5",
} as const;

export function ButtonLink({
  href,
  children,
  variant = "primary",
  size = "md",
  className = "",
}: ButtonLinkProps) {
  const external =
    href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("/downloads/");
  const classes = `${buttonClasses(variant, size)} ${className}`;

  if (external) {
    return (
      <a
        href={href}
        className={classes}
        {...(href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}

type StoreButtonProps = {
  variant?: ButtonLinkProps["variant"];
  size?: ButtonLinkProps["size"];
};

export function ChromeStoreButton({ variant = "primary", size = "lg" }: StoreButtonProps) {
  return (
    <StoreLink
      store="chrome-web-store"
      href={products.extension.storeUrl}
      className={buttonClasses(variant, size)}
    >
      <ChromeIcon className="size-[18px]" />
      Add to Chrome
    </StoreLink>
  );
}

export function AppStoreButton({ variant = "secondary", size = "lg" }: StoreButtonProps) {
  return (
    <StoreLink
      store="app-store"
      href={products.lectra.storeUrl}
      className={buttonClasses(variant, size)}
    >
      <AppleIcon className="size-[18px] -translate-y-px" />
      Get Lectra Notes
    </StoreLink>
  );
}

export function PolyaButton({ variant = "secondary", size = "lg" }: StoreButtonProps) {
  return (
    <ButtonLink href={products.polya.appUrl} variant={variant} size={size}>
      Open Polya <ArrowUpRightIcon className="size-4" />
    </ButtonLink>
  );
}
