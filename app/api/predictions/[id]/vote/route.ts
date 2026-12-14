import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { handleApiError } from "@/lib/api";
import { voteSchema } from "@/lib/schemas";
import { votePrediction } from "@/services/user";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = voteSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid vote type" }, { status: 400 });
    }

    const { id } = await params;
    const result = await votePrediction(id, session.user.id, parsed.data.type);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error, "Vote error");
  }
}
