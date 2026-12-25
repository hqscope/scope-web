import type { Metadata } from "next";

import { metadata as macMetadata } from "../mac/page";

// The Mac download appears on macOS as Lectra Receiver. /mac is the canonical
// URL, but this one is compiled into shipped Receiver builds and the iPad app,
// so it renders the same page rather than redirecting. A 200 here can never be a
// dead end for an app that cannot be updated to point somewhere else.
export const metadata: Metadata = {
  ...macMetadata,
  description:
    "Lectra Receiver is the free Mac app that Lectra on your iPad calls Lectra for Mac. It lets your iPad open your Mac's screen, control it, send it files, and copy text between the two.",
  keywords: [
    "Lectra Receiver",
    "Lectra Receiver Mac",
    "Lectra for Mac",
    "Lectra remote desktop",
    "control Mac from iPad",
    "iPad remote desktop",
  ],
};

export { default } from "../mac/page";
