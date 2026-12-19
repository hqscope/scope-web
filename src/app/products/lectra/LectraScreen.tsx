import Image, { type StaticImageData } from "next/image";
import code from "./lectra-code.png";

export const editorScreenshot = {
  title: "Code",
  image: code,
  alt: "A Python file open alongside its project files and Git changes in the Lectra editor.",
  caption: "Edit a project, run Python, and check your changes in Git without leaving Lectra.",
} as const;

export default function LectraScreen({
  screen,
}: {
  screen: { image: StaticImageData; alt: string; caption: string };
}) {
  return (
    <figure className="mx-auto w-full max-w-[760px]">
      <div className="overflow-hidden rounded-[22px] border-[7px] border-[#1d1915] bg-wash shadow-[0_18px_42px_-20px_#241e183b] sm:rounded-[30px] sm:border-[11px]">
        <Image
          src={screen.image}
          alt={screen.alt}
          sizes="(max-width: 820px) 94vw, 740px"
          quality={90}
          loading="eager"
          className="aspect-[1.42] w-full object-cover object-top"
        />
      </div>
      <figcaption
        aria-live="polite"
        className="mx-auto mt-5 max-w-[52ch] text-center text-[15px] leading-relaxed text-balance text-stone"
      >
        {screen.caption}
      </figcaption>
    </figure>
  );
}
