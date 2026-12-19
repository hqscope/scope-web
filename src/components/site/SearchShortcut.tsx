"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

export default function SearchShortcut() {
  const shortcut = useSyncExternalStore(
    subscribe,
    () => (/Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘K" : "Ctrl+K"),
    () => "⌘K",
  );
  return <kbd>{shortcut}</kbd>;
}
