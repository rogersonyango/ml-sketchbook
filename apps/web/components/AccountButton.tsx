"use client";

import Link from "next/link";
import { useAccounts } from "./AccountsProvider";
import { authClient } from "@/lib/auth-client";

const lime =
  "inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-lg bg-lime px-4 text-[14px] font-semibold text-ink hover:bg-paper hover:text-ink";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

function SignedIn({ name, image, block }: { name: string; image?: string | null; block?: boolean }) {
  return (
    <Link
      href="/progress"
      className={`inline-flex min-h-[40px] items-center gap-2.5 rounded-full border border-edge py-1 pl-1 pr-3.5 text-[14px] text-paper hover:border-lime hover:text-paper ${block ? "w-full" : ""}`}
    >
      {image ? (
        // Avatars come from GitHub or Google; next/image would need their hosts configured.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" width={30} height={30} className="h-[30px] w-[30px] rounded-full" referrerPolicy="no-referrer" />
      ) : (
        <span className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-well font-mono text-[11px] text-lime">
          {initials(name) || "·"}
        </span>
      )}
      Your progress
    </Link>
  );
}

function WithSession({ block }: { block?: boolean }) {
  const { data, isPending } = authClient.useSession();
  const width = block ? "w-full" : "";
  if (isPending) return <span className={`inline-block h-[40px] w-[132px] rounded-lg bg-well ${width}`} aria-hidden="true" />;
  if (data) return <SignedIn name={data.user.name} image={data.user.image} block={block} />;
  return (
    <Link href="/sign-in" className={`${lime} ${width}`}>
      Sign in
    </Link>
  );
}

/** The lime button in the header: "Sign in", or the signed-in person's progress. Without accounts, just "Your progress". */
export function AccountButton({ block = false }: { block?: boolean }) {
  const { enabled } = useAccounts();
  if (!enabled) {
    return (
      <Link href="/progress" className={`${lime} ${block ? "w-full" : ""}`}>
        Your progress
      </Link>
    );
  }
  return <WithSession block={block} />;
}
