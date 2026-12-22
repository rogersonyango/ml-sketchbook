import Link from "next/link";
import { Container, buttonPrimary, buttonSecondary } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="bg-grid">
      <Container className="flex min-h-[60vh] flex-col items-start justify-center gap-6 py-20">
        <p className="m-0 font-mono text-[13px] text-warn">404 · diverged</p>
        <h1 className="m-0 font-display text-[44px] font-bold leading-[1.05] tracking-[-0.03em] sm:text-[56px]">
          This page took
          <br />
          too big a step.
        </h1>
        <p className="m-0 max-w-[480px] text-[17px] leading-[1.6] text-body">There&apos;s nothing at this address. Try one of these instead.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/" className={buttonPrimary}>
            Home
          </Link>
          <Link href="/sketches" className={buttonSecondary}>
            All sketches
          </Link>
        </div>
      </Container>
    </div>
  );
}
