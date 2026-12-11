import { agencies } from "../../data/agencies";
import { CHANGE_EVENT } from "./store";
import type { DemoSession } from "./types";

/**
 * Demo sign-in. There are no passwords: the visitor chooses to act as the
 * local buyer or as one of the fictional firms. Replace with real
 * authentication when connecting a backend.
 */

export const SESSION_KEY = "bokforingsmatchen-session";
const guest: DemoSession = { role: "guest" };

export function readSession(): DemoSession {
  if (typeof window === "undefined") return guest;
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(SESSION_KEY) ?? "null");
    if (!parsed || typeof parsed !== "object") return guest;
    const record = parsed as Partial<DemoSession>;
    if (record.role === "buyer") return { role: "buyer" };
    if (record.role === "agency" && agencies.some((agency) => agency.id === record.agencyId)) {
      return { role: "agency", agencyId: record.agencyId };
    }
    return guest;
  } catch {
    return guest;
  }
}

export function writeSession(session: DemoSession): void {
  if (typeof window === "undefined") return;
  try {
    if (session.role === "guest") window.localStorage.removeItem(SESSION_KEY);
    else window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // The demo still works for the current page when storage is blocked.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export const signInAsBuyer = (): void => writeSession({ role: "buyer" });
export const signInAsAgency = (agencyId: string): void => writeSession({ role: "agency", agencyId });
export const signOut = (): void => writeSession(guest);
