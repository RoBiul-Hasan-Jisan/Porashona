import { NextResponse } from "next/server";
import { hasPro } from "@/lib/server/billing";
import { currentUser } from "@/lib/server/session";

export async function GET() {
  const user = await currentUser();
  return NextResponse.json(user ? { id: user._id, name: user.name, pro: await hasPro(user), admin: user.role === "admin" } : null);
}
