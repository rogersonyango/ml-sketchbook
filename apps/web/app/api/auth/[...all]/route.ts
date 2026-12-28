import { NextResponse } from "next/server";
import { accountsEnabled } from "@/lib/server/env";

export const dynamic = "force-dynamic";

async function handle(req: Request) {
  if (!accountsEnabled()) return NextResponse.json({ error: "Accounts are not set up" }, { status: 404 });
  const { auth } = await import("@/lib/server/auth");
  return auth.handler(req);
}

export { handle as GET, handle as POST };
