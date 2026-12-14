/** Escape user input before using it inside a RegExp / Mongo $regex. */
export function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Parse a positive integer query param, falling back to a default. */
export function parsePositiveInt(value: string | null | undefined, fallback = 1): number {
  const n = Number.parseInt(value ?? "", 10);
  return Number.isFinite(n) && n >= 1 ? n : fallback;
}
