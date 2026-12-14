import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { handleApiError, tooManyRequests } from "@/lib/api";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { predictRequestSchema } from "@/lib/schemas";
import { generatePrediction } from "@/services/prediction";
import { savePrediction } from "@/services/user";
import type { APIResponse, PredictionResult } from "@/types";

// Each call costs a Gemini request, so cap them per user (or per IP when logged out).
const LIMIT = 5;
const WINDOW_MS = 60_000;

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const key = session?.user?.id ? `predict:u:${session.user.id}` : `predict:ip:${clientIp(req.headers)}`;
    const limit = rateLimit(key, LIMIT, WINDOW_MS);
    if (!limit.ok) return tooManyRequests(limit.retryAfterSec);

    const parsed = predictRequestSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json<APIResponse<null>>(
        { error: parsed.error.issues[0]?.message ?? "Invalid request." },
        { status: 400 }
      );
    }
    const { story } = parsed.data;

    const prediction = await generatePrediction(story);

    // Saving history is best-effort: a DB hiccup shouldn't throw away a prediction the user already got.
    if (session?.user?.id) {
      try {
        await savePrediction(session.user.id, story, prediction);
      } catch (err) {
        console.error("Failed to save prediction:", err);
      }
    }

    return NextResponse.json<APIResponse<PredictionResult>>({ data: prediction });
  } catch (error) {
    return handleApiError(error, "Predict error");
  }
}
