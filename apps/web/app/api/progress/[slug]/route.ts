import { NextResponse } from "next/server";
import { isKnownSketch, parseSketchProgress } from "@/lib/progress-model";
import { saveSketch } from "@/lib/server/progress";
import { readJson, requireUser } from "@/lib/server/session";

export const dynamic = "force-dynamic";

export async function PUT(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await requireUser(req);
  if ("response" in user) return user.response;
  if (!isKnownSketch(slug)) return NextResponse.json({ error: "Unknown sketch" }, { status: 404 });
  const record = parseSketchProgress(await readJson(req));
  if (!record) return NextResponse.json({ error: "Invalid progress" }, { status: 400 });
  await saveSketch(user.userId, slug, record);
  return new NextResponse(null, { status: 204 });
}
