import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { handleApiError } from "@/lib/api";
import { accuracySchema } from "@/lib/schemas";
import { setAccuracy } from "@/services/user";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = accuracySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "isCorrect must be true or false" }, { status: 400 });
    }

    const { id } = await params;
    const isCorrect = await setAccuracy(id, session.user.id, parsed.data.isCorrect);
    return NextResponse.json({ isCorrect });
  } catch (error) {
    return handleApiError(error, "Accuracy error");
  }
}
