import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api";
import { parsePositiveInt } from "@/lib/utils";
import { getPublicPredictions } from "@/services/user";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parsePositiveInt(searchParams.get("page"));
    const genre = searchParams.get("genre") || "";
    const sort = searchParams.get("sort") === "new" ? "new" : "top";

    const data = await getPublicPredictions(page, genre, sort);
    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error, "Community error");
  }
}
