import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { votePrediction } from "@/services/user";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const { type } = await req.json();

    if (type !== "up" && type !== "down") {
      return NextResponse.json({ error: "Invalid vote type" }, { status: 400 });
    }

    const result = await votePrediction(id, (session.user as any).id, type);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}