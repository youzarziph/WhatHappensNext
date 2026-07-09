import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { togglePublic } from "@/services/user";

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
    console.log("Publishing prediction:", id);
    console.log("User ID:", (session.user as any).id);
    
    const isPublic = await togglePublic(id, (session.user as any).id);
    console.log("Result:", isPublic);
    
    return NextResponse.json({ isPublic });
  } catch (error) {
    console.error("Publish error:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}