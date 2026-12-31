// Messages a page can open with after someone follows a link from an email.
// The address only carries a key, so nobody can put their own words on a page.
export const AUTH_NOTICES = {
  confirmed: "Please sign in to continue.",
  "old-link":
    "That link has expired or was already used. Sign in, and we can send you a new one.",
  "reset-link":
    "That link didn't work. It can be used once, in the browser you asked from. You can get a new one here.",
} as const;

export function authNotice(key: string | string[] | undefined) {
  return typeof key === "string" && Object.hasOwn(AUTH_NOTICES, key)
    ? AUTH_NOTICES[key as keyof typeof AUTH_NOTICES]
    : null;
}
