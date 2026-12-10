import type { Metadata } from "next";

import LectraForMac from "./LectraForMac";

const description =
  "Lectra for Mac is a free menu bar app that puts your Mac within reach of Lectra on your iPad. Open your Mac's screen on your iPad, control it, send it files, and copy text between the two.";

const shareDescription =
  "Your Mac's screen in Lectra on your iPad. Control it, send it files, and copy text between the two. Free.";

export const metadata: Metadata = {
  title: "Lectra for Mac",
  description,
  alternates: {
    canonical: "/mac",
  },
  keywords: [
    "Lectra for Mac",
    "Lectra Mac app",
    // Retained through the consolidation so the former name still resolves.
    "Lectra Receiver",
    "Lectra remote desktop",
    "control Mac from iPad",
    "iPad remote desktop",
  ],
  openGraph: {
    title: "Lectra for Mac",
    description: shareDescription,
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
    description: shareDescription,
    images: ["/brand/lectra-canvascope-lockup.png"],
  },
};

export default function MacPage() {
  return <LectraForMac />;
}
