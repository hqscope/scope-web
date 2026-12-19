type BrandAsset = {
  title: string;
  path: string;
  description: string;
  width: number;
  height: number;
  /** Marks meant for dark grounds are shown on an ink tile. */
  dark?: boolean;
};

export const brandAssets: BrandAsset[] = [
  {
    title: "Scope app icon",
    path: "/brand/scope-icon-512.png",
    width: 512,
    height: 512,
    description:
      "Scope app icon, 512 × 512 PNG with transparency. The icon used on the Chrome Web Store and the sign-in screen.",
  },
  {
    title: "Scope mark on plaster",
    path: "/brand/scope-mark-plaster-2048.png",
    width: 2048,
    height: 2048,
    description:
      "Scope mark on its plaster background, 2048 × 2048 PNG. Use this where a square logo with a solid ground is needed.",
  },
  {
    title: "Scope mark for light backgrounds",
    path: "/brand/scope-mark.svg",
    width: 100,
    height: 100,
    description: "Scope mark, vector, for light backgrounds. Three rounded bars, the top one red.",
  },
  {
    title: "Scope mark for dark backgrounds",
    path: "/brand/scope-mark-dark.svg",
    width: 100,
    height: 100,
    dark: true,
    description: "Scope mark, vector, for dark backgrounds. Same shape with light bars.",
  },
  {
    title: "Scope for Canvas screenshot",
    path: "/brand/canvascope-extension-screenshot.png",
    width: 1919,
    height: 915,
    description:
      "Scope for Canvas search window open over a Canvas dashboard, 1919 × 915 PNG. It was recorded under the previous name, so the footer of the window reads Canvascope.",
  },
  {
    title: "Lectra Notes library on iPad",
    path: "/brand/lectra-library-ipad.png",
    width: 2064,
    height: 1548,
    description:
      "Lectra Notes document library on iPad, landscape, 2064 × 1548 PNG. Sidebar with Documents, Scope Inbox, Studio, Projects, and Remote Desktop.",
  },
  {
    title: "Lectra Notes PDF markup on iPad",
    path: "/brand/lectra-markup-ipad.png",
    width: 2064,
    height: 2752,
    description:
      "Lectra Notes marking up an organic chemistry review PDF on iPad, portrait, 2064 × 2752 PNG. Highlighter, pen, and the Scope button visible.",
  },
  {
    title: "Lectra Notes and Canvascope wordmarks",
    path: "/brand/lectra-canvascope-lockup.png",
    width: 1024,
    height: 1024,
    description:
      "The Lectra Notes and Canvascope wordmarks side by side, 1024 × 1024 PNG. It carries the previous company name, so use it only when the older branding is the subject.",
  },
  {
    title: "Lectra Notes app icon",
    path: "/brand/lectra-mark.png",
    width: 1024,
    height: 1024,
    description:
      "Lectra Notes app icon, 1024 × 1024 PNG. Two dark pills and a red one, forming an L, on a paper tile.",
  },
];
