import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "./db";

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  socialProviders: {
    ...(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET
      ? { github: { clientId: process.env.GITHUB_CLIENT_ID, clientSecret: process.env.GITHUB_CLIENT_SECRET } }
      : {}),
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? { google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET } }
      : {}),
  },
  // Someone who signs in with GitHub one day and Google the next (same email) gets one account.
  // Don't add trustedProviders: it skips the check that the email is verified, which would let accounts be taken over.
  account: { accountLinking: { enabled: true }, encryptOAuthTokens: true },
  user: { deleteUser: { enabled: true } },
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
