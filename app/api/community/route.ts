import { NextRequest, NextResponse } from "next/server";
import { getPublicPredictions } from "@/services/user";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const genre = searchParams.get("genre") || "";
    const sort = searchParams.get("sort") || "top";

    const data = await getPublicPredictions(page, genre, sort);
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}