import Image, { type StaticImageData } from "next/image";
import code from "./lectra-code.png";

type Screenshot = {
  title: string;
  image: StaticImageData;
  alt: string;
  caption: string;
};

export const editorScreenshot = {
  title: "Code",
  image: code,
  alt: "A Python file open alongside its project files and Git changes in the Lectra editor.",
  caption: "Edit a project, run Python, and check your changes in Git without leaving Lectra.",
} satisfies Screenshot;

export default function LectraScreen({
  screens,
  active = 0,
}: {
  screens: readonly Screenshot[];
  active?: number;
}) {
  const { title, image, alt } = screens[active];

  return (
    <figure className="mx-auto w-full max-w-[800px]">
      <div className="flex aspect-[1600/1155] items-center">
        <a
          key={title}
          href={image.src}
          target="_blank"
          rel="noopener"
          aria-label={`Open full-size ${title} screenshot in a new tab`}
          title="View full size"
          className="w-full cursor-zoom-in overflow-hidden rounded-xl shadow-[0_14px_40px_-18px_#241e1838] ring-1 ring-ink/10 sm:rounded-[18px]"
        >
          <Image
            src={image}
            alt={alt}
            sizes="(max-width: 879px) calc(100vw - 40px), 800px"
            quality={90}
            placeholder="blur"
            className="h-auto w-full"
          />
        </a>
      </div>
      <figcaption
        aria-live="polite"
        className="mx-auto mt-5 grid max-w-[52ch] grid-cols-1 text-center text-[15px] leading-relaxed text-balance text-stone"
      >
        {screens.map(({ title, caption }, index) => (
          <span
            key={title}
            className={`col-start-1 row-start-1 ${index === active ? "" : "invisible"}`}
          >
            {caption}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
