import { NextResponse } from "next/server";
import { currentUser } from "@/lib/server/session";

export async function GET() {
  const user = await currentUser();
  return NextResponse.json(user ? { id: user._id, name: user.name, admin: user.role === "admin" } : null);
}
