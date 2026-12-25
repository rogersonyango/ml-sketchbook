import "server-only";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { accountsEnabled } from "./env";

/** The signed-in user's id, or a response to return instead (accounts off, not signed in, or a cross-site request). */
export async function requireUser(req: Request): Promise<{ userId: string } | { response: NextResponse }> {
  if (!accountsEnabled()) return { response: NextResponse.json({ error: "Accounts are not set up" }, { status: 404 }) };

  if (req.method !== "GET") {
    const origin = req.headers.get("origin");
    if (origin && new URL(origin).host !== new URL(req.url).host) {
      return { response: NextResponse.json({ error: "Cross-site request" }, { status: 403 }) };
    }
  }

  const { auth } = await import("./auth");
  const session = await auth.api.getSession({ headers: headers() });
  if (!session) return { response: NextResponse.json({ error: "Not signed in" }, { status: 401 }) };
  return { userId: session.user.id };
}

export async function readJson(req: Request): Promise<unknown> {
  const text = await req.text();
  if (text.length > 20_000) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
