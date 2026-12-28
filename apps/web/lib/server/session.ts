import "server-only";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { accountsEnabled } from "./env";

function isCrossSite(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  return !URL.canParse(origin) || new URL(origin).host !== req.headers.get("host");
}

export async function requireUser(req: Request): Promise<{ userId: string } | { response: NextResponse }> {
  if (!accountsEnabled()) return { response: NextResponse.json({ error: "Accounts are not set up" }, { status: 404 }) };

  if (req.method !== "GET" && isCrossSite(req)) {
    return { response: NextResponse.json({ error: "Cross-site request" }, { status: 403 }) };
  }

  const { auth } = await import("./auth");
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { response: NextResponse.json({ error: "Not signed in" }, { status: 401 }) };
  return { userId: session.user.id };
}

const MAX_BODY = 20_000;

export async function readJson(req: Request): Promise<unknown> {
  if (Number(req.headers.get("content-length")) > MAX_BODY) return null;
  const text = await req.text();
  if (text.length > MAX_BODY) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
