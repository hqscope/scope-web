import { ButtonLink } from "@/components/buttons";
import DeskMessage from "@/components/desk/DeskMessage";
import compass from "@/components/desk/compass.webp";
import { DOCS_URL } from "@/lib/site";

export const metadata = {
  title: "Page not found",
  description: "This page doesn’t exist or has moved.",
};

export default function NotFound() {
  return (
    <DeskMessage image={compass} title="Page not found">
      <p className="max-w-[34ch] text-[17px] leading-relaxed text-balance text-stone">
        Try searching for the page by name, or start again from the homepage.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-6">
        <ButtonLink variant="primary" size="lg" href="/">
          Go home
        </ButtonLink>
        <a className="link" href={DOCS_URL}>
          Documentation
        </a>
      </div>
    </DeskMessage>
  );
}
