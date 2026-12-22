import Link from "next/link";

export function Container({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-[1240px] px-6 sm:px-8 ${className}`}>{children}</div>;
}

/** Title block at the top of inner pages. */
export function PageHeader({ title, lede, children }: { title: string; lede?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="border-b border-rule bg-grid">
      <Container className="py-14">
        <h1 className="m-0 font-display text-[40px] font-bold leading-[1.05] tracking-[-0.03em] sm:text-[52px]">{title}</h1>
        {lede && <p className="mb-0 mt-4 max-w-[680px] text-[18px] leading-[1.6] text-body">{lede}</p>}
        {children}
      </Container>
    </div>
  );
}

export function SectionHeading({
  title,
  href,
  linkLabel,
  as: Tag = "h2",
  children,
}: {
  title: string;
  href?: string;
  linkLabel?: string;
  as?: "h2" | "h3";
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <Tag className="m-0 font-display text-[28px] font-semibold tracking-[-0.02em] sm:text-[32px]">{title}</Tag>
      {children}
      {href && linkLabel && (
        <Link href={href} className="text-[15px] text-body hover:text-lime">
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}

export const buttonPrimary =
  "inline-flex min-h-[48px] items-center rounded-lg bg-lime px-[22px] text-base font-semibold text-ink hover:bg-paper hover:text-ink";
export const buttonSecondary =
  "inline-flex min-h-[48px] items-center rounded-lg border border-edge px-[22px] text-base font-medium text-paper hover:border-lime hover:text-paper";
