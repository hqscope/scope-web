import { publicPageMetadata } from "@/lib/seo";

import LectraForMac from "./LectraForMac";

export const metadata = publicPageMetadata({
  title: "Lectra for Mac",
  description:
    "Open your Mac's screen in Lectra on your iPad. Control it, send it files, and copy text between the two. Free for macOS 13 or later.",
  path: "/mac",
  keywords: [
    "Lectra for Mac",
    "Lectra Mac app",
    // Retained through the consolidation so the former name still resolves.
    "Lectra Receiver",
    "Lectra remote desktop",
    "control Mac from iPad",
    "iPad remote desktop",
  ],
});

export default function MacPage() {
  return <LectraForMac />;
}
