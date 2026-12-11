import { CHANGE_EVENT, STORAGE_PREFIX } from "./store";

/** Firms the visitor has saved for later, as profile slugs, newest first. */
export const SHORTLIST_KEY = `${STORAGE_PREFIX}shortlist`;
export const MAX_SHORTLIST = 12;

export function readShortlist(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(SHORTLIST_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function write(slugs: string[]): void {
  try {
    if (slugs.length) window.localStorage.setItem(SHORTLIST_KEY, JSON.stringify(slugs));
    else window.localStorage.removeItem(SHORTLIST_KEY);
  } catch {
    // Storage unavailable (private mode): the shortlist simply is not kept.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Adds or removes a firm. Returns whether it is saved afterwards. */
export function toggleShortlist(slug: string): boolean {
  const current = readShortlist();
  if (current.includes(slug)) {
    write(current.filter((item) => item !== slug));
    return false;
  }
  write([slug, ...current].slice(0, MAX_SHORTLIST));
  return true;
}
