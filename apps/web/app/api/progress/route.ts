import { NextResponse } from "next/server";
import { parseProgress } from "@/lib/progress-model";
import { clearProgress, loadProgress, mergeIntoAccount } from "@/lib/server/progress";
import { readJson, requireUser } from "@/lib/server/session";

export const dynamic = "force-dynamic";

/** The account's progress. */
export async function GET(req: Request) {
  const user = await requireUser(req);
  if ("response" in user) return user.response;
  return NextResponse.json(await loadProgress(user.userId));
}

/** Merge this browser's progress into the account. Returns the merged result. */
export async function POST(req: Request) {
  const user = await requireUser(req);
  if ("response" in user) return user.response;
  const incoming = parseProgress(await readJson(req));
  if (!incoming) return NextResponse.json({ error: "Invalid progress" }, { status: 400 });
  return NextResponse.json(await mergeIntoAccount(user.userId, incoming));
}

/** Clear the account's progress. */
export async function DELETE(req: Request) {
  const user = await requireUser(req);
  if ("response" in user) return user.response;
  await clearProgress(user.userId);
  return new NextResponse(null, { status: 204 });
}
