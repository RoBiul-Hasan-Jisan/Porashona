import { NextResponse } from "next/server";
import { collections } from "@/lib/server/db";
import { currentUser } from "@/lib/server/session";

const MAX = 200_000;
export async function GET() {
  const user = await currentUser();
  if (!user) return new NextResponse(null, { status: 401 });
  return NextResponse.json(user.progress ? JSON.parse(user.progress) : null);
}
export async function PUT(request: Request) {
  const user = await currentUser();
  if (!user) return new NextResponse(null, { status: 401 });
  if (request.headers.get("content-type") !== "application/json") return new NextResponse(null, { status: 415 });
  const body = await request.text();
  if (body.length > MAX) return new NextResponse(null, { status: 413 });
  try { const p = JSON.parse(body); if (!p || typeof p !== "object" || Array.isArray(p)) throw new Error(); }
  catch { return new NextResponse(null, { status: 400 }); }
  const { users } = await collections();
  await users.updateOne({ _id: user._id }, { $set: { progress: body } });
  return new NextResponse(null, { status: 204 });
}
