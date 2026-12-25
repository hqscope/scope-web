type DeviceHints = Pick<Navigator, "userAgent" | "platform" | "maxTouchPoints">;

/**
 * True on a Mac. iPadOS Safari sends a Mac user agent and platform by default,
 * so touch points tell the two apart: no Mac has a touchscreen.
 */
export function isMacDevice({ userAgent, platform, maxTouchPoints }: DeviceHints): boolean {
  const names = `${userAgent} ${platform}`;
  return /Mac/i.test(names) && !/iPhone|iPad|iPod/i.test(names) && !(maxTouchPoints > 1);
}
