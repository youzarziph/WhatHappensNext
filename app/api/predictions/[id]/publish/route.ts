import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { handleApiError } from "@/lib/api";
import { togglePublic } from "@/services/user";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const isPublic = await togglePublic(id, session.user.id);
    return NextResponse.json({ isPublic });
  } catch (error) {
    return handleApiError(error, "Publish error");
  }
}
