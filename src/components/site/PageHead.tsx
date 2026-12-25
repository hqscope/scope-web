import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export default function PageHead({
  section,
  context,
  title,
  image,
  lede,
  children,
}: {
  section?: { href: string; label: string };
  context: ReactNode;
  title: ReactNode;
  image: StaticImageData;
  lede: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="reading-width grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 pt-4 pb-9 md:grid-cols-[minmax(0,1fr)_28%] md:gap-x-12 md:gap-y-5 md:py-14">
      <div className="space-y-2 text-sm leading-relaxed text-stone">
        {section && (
          <nav className="flex items-center gap-2" aria-label="Breadcrumb">
            <Link href="/" className="py-1 hover:text-ink">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href={section.href} className="py-1 font-medium text-ink hover:text-red">
              {section.label}
            </Link>
          </nav>
        )}
        <p>{context}</p>
      </div>
      <Image
        src={image}
        alt=""
        sizes="(max-width: 767px) 100px, (max-width: 1100px) 27vw, 288px"
        quality={90}
        loading="eager"
        className="w-[min(27vw,100px)] md:row-span-2 md:w-full"
      />
      <div className="col-span-full min-w-0 wrap-anywhere md:col-span-1">
        <h1 className="text-[clamp(2rem,4vw,3.25rem)] leading-[1.09] font-[550] tracking-[-0.05em] text-balance">
          {title}
        </h1>
        <div className="mt-5 max-w-[68ch] space-y-4 text-[17px] leading-[1.65] tracking-[-0.01em] text-pretty text-stone">
          {lede}
        </div>
        {children && <div className="mt-6 flex flex-wrap items-center gap-3">{children}</div>}
      </div>
    </header>
  );
}
