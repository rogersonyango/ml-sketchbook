"use client";

import Link from "next/link";
import { useState } from "react";
import { useAccounts } from "./AccountsProvider";
import { authClient } from "@/lib/auth-client";
import { emptyProgress } from "@/lib/progress-model";
import { progress } from "@/lib/progress";

const box = "rounded-xl bg-well p-5 sm:p-6";
const heading = "mb-3 mt-0 font-display text-[18px] font-semibold";
const quiet = "min-h-[40px] rounded-lg border border-edge px-4 text-[14px] text-body";

function ClearButton({ signedIn }: { signedIn: boolean }) {
  return (
    <button
      type="button"
      onClick={() => {
        const where = signedIn ? "from this browser and your account" : "saved in this browser";
        if (window.confirm(`Clear all progress ${where}? This can't be undone.`)) progress.reset();
      }}
      className={`${quiet} hover:border-warn hover:text-warn`}
    >
      Clear progress
    </button>
  );
}

function LocalOnly({ canSignIn }: { canSignIn: boolean }) {
  return (
    <section className={box}>
      <h2 className={heading}>Saved in this browser</h2>
      <p className="m-0 text-[15px] leading-[1.6] text-body">
        {canSignIn ? (
          <>
            Your progress lives in this browser only.{" "}
            <Link href="/sign-in" className="text-lime hover:underline">
              Sign in
            </Link>{" "}
            to keep it on any device.
          </>
        ) : (
          "Your progress lives in this browser only."
        )}
      </p>
      <div className="mt-4">
        <ClearButton signedIn={false} />
      </div>
    </section>
  );
}

function SignedIn({ name, email }: { name: string; email: string }) {
  const [message, setMessage] = useState<string | null>(null);

  const signOut = async () => {
    await authClient.signOut();
    // The account keeps the progress; this browser shouldn't, in case it's shared.
    progress.replaceLocal(emptyProgress);
  };

  const deleteAccount = async () => {
    if (!window.confirm("Delete your account and all the progress saved in it? This can't be undone.")) return;
    const { error } = await authClient.deleteUser();
    if (error) {
      setMessage("For safety, deleting needs a recent sign-in. Sign out, sign in again, then try once more.");
      return;
    }
    progress.replaceLocal(emptyProgress);
    // A full reload, so nothing from the deleted account stays in memory.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/");
  };

  return (
    <section className={box}>
      <h2 className={heading}>Saved to your account</h2>
      <p className="m-0 text-[15px] leading-[1.6] text-body">
        Signed in as <span className="text-paper">{name}</span> <span className="text-muted">({email})</span>. Your progress
        follows you to any device you sign in on.
      </p>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <button type="button" onClick={signOut} className={`${quiet} hover:border-construct hover:text-paper`}>
          Sign out
        </button>
        <ClearButton signedIn />
        <button type="button" onClick={deleteAccount} className={`${quiet} hover:border-warn hover:text-warn`}>
          Delete account
        </button>
      </div>
      {message && (
        <p role="alert" className="mb-0 mt-3 text-[14px] text-warn">
          {message}
        </p>
      )}
    </section>
  );
}

function WithSession() {
  const { data, isPending } = authClient.useSession();
  if (isPending) return <section className={`${box} min-h-[160px]`} aria-busy="true" />;
  if (data) return <SignedIn name={data.user.name} email={data.user.email} />;
  return <LocalOnly canSignIn />;
}

export function AccountPanel() {
  const { enabled } = useAccounts();
  return enabled ? <WithSession /> : <LocalOnly canSignIn={false} />;
}
