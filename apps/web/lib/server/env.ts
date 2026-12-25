/**
 * Accounts are optional. A copy of the site with no database or sign-in keys (a fork, or a
 * contributor's laptop) still works fully, with progress kept in the browser.
 */
export type ProviderId = "github" | "google";

export function enabledProviders(): ProviderId[] {
  const out: ProviderId[] = [];
  if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) out.push("github");
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) out.push("google");
  return out;
}

export function accountsEnabled(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.BETTER_AUTH_SECRET && enabledProviders().length > 0);
}
