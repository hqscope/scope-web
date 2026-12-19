"use client";

import { useState } from "react";

import Picker from "@/components/desk/Picker";
import editor from "./lectra-editor.png";
import library from "./lectra-library.png";
import LectraScreen, { editorScreenshot } from "./LectraScreen";

const screens = [
  {
    title: "Markup",
    image: editor,
    alt: "An annotated biology handout in Lectra, with highlights, an underlined passage, and a note on the diagram.",
    caption: "Write in the margins, highlight a sentence, or draw directly on a diagram.",
  },
  {
    title: "Library",
    image: library,
    alt: "Lectra’s iPad library with a Scope Inbox, course folders, notebooks, and recent PDFs.",
    caption:
      "Keep your readings and notebooks together. Search the text in a PDF or your own handwriting.",
  },
  editorScreenshot,
] as const;

export default function LectraPreview() {
  const [active, setActive] = useState(0);
  const screen = screens[active];

  return (
    <section
      id="features"
      aria-label="Inside Lectra Notes"
      className="flex flex-col items-center gap-6"
    >
      <Picker
        label="Lectra screenshots"
        choices={screens.map((item) => item.title)}
        selected={active}
        onSelect={setActive}
      />
      <LectraScreen screen={screen} />
    </section>
  );
}
