import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { handleApiError, tooManyRequests } from "@/lib/api";
import { connectDB } from "@/lib/mongodb";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { registerSchema } from "@/lib/schemas";
import User from "@/models/User";

export async function POST(req: NextRequest) {
  try {
    const limit = rateLimit(`register:${clientIp(req.headers)}`, 5, 10 * 60_000);
    if (!limit.ok) return tooManyRequests(limit.retryAfterSec);

    const parsed = registerSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid request." },
        { status: 400 }
      );
    }
    const { name, email, password } = parsed.data;

    await connectDB();

    const hashed = await bcrypt.hash(password, 12);
    try {
      await User.create({ name, email, password: hashed });
    } catch (err) {
      // 11000 = duplicate key: the unique index on email is the source of truth (no check-then-insert race).
      if ((err as { code?: number }).code === 11000) {
        return NextResponse.json({ error: "Email already registered." }, { status: 409 });
      }
      throw err;
    }

    return NextResponse.json({ message: "Account created successfully." }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Register error");
  }
}
