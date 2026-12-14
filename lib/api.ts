import { NextResponse } from "next/server";
import { UserFacingError } from "@/lib/errors";

/** Convert any thrown error into a safe JSON response. Internal details are logged, never returned. */
export function handleApiError(error: unknown, label: string) {
  if (error instanceof UserFacingError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  console.error(`${label}:`, error);
  return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
}

export function tooManyRequests(retryAfterSec: number) {
  return NextResponse.json(
    { error: "Too many requests. Please slow down." },
    { status: 429, headers: { "Retry-After": String(retryAfterSec) } }
  );
}
