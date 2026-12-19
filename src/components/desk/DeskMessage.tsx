import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";

import PageShell from "@/components/site/PageShell";

export default function DeskMessage({
  image,
  title,
  children,
}: {
  image: StaticImageData;
  title: string;
  children: ReactNode;
}) {
  return (
    <PageShell>
      <section
        className="mx-auto flex max-w-lg flex-col items-center gap-6 px-5 pt-6 pb-20 text-center sm:pt-14"
        aria-labelledby="message-title"
      >
        <Image src={image} alt="" className="w-52" sizes="208px" loading="eager" quality={90} />
        <h1
          id="message-title"
          className="text-[clamp(2.1rem,5vw,3rem)] leading-[1.08] font-[550] tracking-[-0.05em] text-balance"
        >
          {title}
        </h1>
        {children}
      </section>
    </PageShell>
  );
}
