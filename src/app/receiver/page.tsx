import type { Metadata } from "next";

import LectraForMac from "../mac/LectraForMac";

// The Mac download appears on macOS as Lectra Receiver. /mac is the canonical
// URL, but this one is compiled into shipped Receiver builds and the iPad app,
// so it renders the same page rather than redirecting. A 200 here can never be a
// dead end for an app that cannot be updated to point somewhere else.
export const metadata: Metadata = {
  title: "Lectra for Mac",
  description:
    "Lectra Receiver is the free Mac app that Lectra on your iPad calls Lectra for Mac. It lets your iPad open your Mac's screen, control it, send it files, and copy text between the two.",
  alternates: {
    canonical: "/mac",
  },
  keywords: [
    "Lectra Receiver",
    "Lectra Receiver Mac",
    "Lectra for Mac",
    "Lectra remote desktop",
    "control Mac from iPad",
    "iPad remote desktop",
  ],
  openGraph: {
    title: "Lectra for Mac",
    description:
      "Your Mac's screen in Lectra on your iPad. Control it, send it files, and copy text between the two. Free.",
    type: "website",
    url: "/mac",
    images: [
      {
        url: "/brand/lectra-canvascope-lockup.png",
        width: 1200,
        height: 630,
        alt: "Lectra for Mac",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lectra for Mac",
    description:
      "Your Mac's screen in Lectra on your iPad. Control it, send it files, and copy text between the two. Free.",
    images: ["/brand/lectra-canvascope-lockup.png"],
  },
};

export default function ReceiverPage() {
  return <LectraForMac />;
}
