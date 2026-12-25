import { NextResponse } from "next/server";
import { isKnownSketch, parseSketchProgress } from "@/lib/progress-model";
import { saveSketch } from "@/lib/server/progress";
import { readJson, requireUser } from "@/lib/server/session";

export const dynamic = "force-dynamic";

/** Save one sketch's record, as the browser has it now. */
export async function PUT(req: Request, { params }: { params: { slug: string } }) {
  const user = await requireUser(req);
  if ("response" in user) return user.response;
  if (!isKnownSketch(params.slug)) return NextResponse.json({ error: "Unknown sketch" }, { status: 404 });
  const record = parseSketchProgress(await readJson(req));
  if (!record) return NextResponse.json({ error: "Invalid progress" }, { status: 400 });
  await saveSketch(user.userId, params.slug, record);
  return new NextResponse(null, { status: 204 });
}
