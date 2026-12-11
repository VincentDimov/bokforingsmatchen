export const siteUrl = "http://localhost:3000";

/** Escapes `<` so JSON-LD can be inlined safely in a script element. */
export const serialiseJsonLd = (value: unknown): string => JSON.stringify(value).replace(/</g, "\\u003c");

/** Robots settings for signed-in, per-device account pages. */
export const accountRobots = { index: false, follow: false, nocache: true } as const;
