import Link from "next/link";
import { paths } from "@/lib/paths";
import { formatDate, publishedPosts } from "@/lib/insights";
import { site } from "@/lib/site";
import { buttonPrimary, buttonSecondary } from "./ui";

const steps = [
  { name: "Play", text: "Push the figure around before reading a word." },
  { name: "Read", text: "A short explanation of what you just saw, with only the maths you need." },
  { name: "Break it", text: "Presets that make the algorithm fail, and why each failure happens." },
  { name: "Check", text: "Three quick questions, then the NumPy notebook if you want to go deeper." },
];

export function HowItWorks() {
  return (
    <ol className="m-0 grid list-none grid-cols-1 gap-px overflow-hidden rounded-xl border border-rule bg-rule p-0 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map((s, i) => (
        <li key={s.name} className="flex flex-col gap-2 bg-ink p-[22px]">
          <span className="font-mono text-[13px] text-lime">
            {i + 1} · {s.name}
          </span>
          <span className="text-[15px] leading-[1.6] text-body">{s.text}</span>
        </li>
      ))}
    </ol>
  );
}

export function PathCards() {
  return (
    <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-3">
      {paths.map((p) => (
        <li key={p.id}>
          <Link href={`/paths#${p.id}`} className="flex h-full flex-col gap-2.5 rounded-xl bg-well p-[22px] text-paper hover:text-paper hover:ring-1 hover:ring-construct">
            <span className="h-1.5 w-7 rounded-full" style={{ background: p.colour }} aria-hidden="true" />
            <span className="font-display text-[19px] font-semibold">{p.name}</span>
            <span className="text-[14px] text-muted">
              {p.blurb} {p.stops.length} stops.
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export const resourceLinks = [
  { href: "/resources#notebooks", label: "Notebooks for every sketch" },
  { href: "/glossary", label: "Glossary" },
  { href: "/resources#reading", label: "Books and courses worth your time" },
];

export function InsightsAndResources() {
  const posts = publishedPosts().slice(0, 3);
  return (
    <div className="grid gap-12 md:grid-cols-[3fr_2fr]">
      <div>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="m-0 font-display text-[26px] font-semibold">Insights</h2>
          <Link href="/insights" className="text-[14px] text-body hover:text-lime">All posts →</Link>
        </div>
        {posts.length === 0 ? (
          <p className="m-0 border-t border-rule py-4 text-[15px] text-muted">The first posts are being written.</p>
        ) : (
          posts.map((post) => (
            <Link
              key={post.slug}
              href={`/insights/${post.slug}`}
              className="grid gap-1 border-t border-rule py-[18px] text-paper hover:text-paper sm:grid-cols-[110px_1fr] sm:gap-4"
            >
              <span className="font-mono text-[12px] text-muted">{formatDate(post.date)}</span>
              <span className="flex flex-col gap-1">
                <span className="text-[17px] font-medium hover:text-lime">{post.title}</span>
                <span className="text-[14px] text-muted">{post.summary}</span>
              </span>
            </Link>
          ))
        )}
      </div>
      <div>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="m-0 font-display text-[26px] font-semibold">Resources</h2>
          <Link href="/resources" className="text-[14px] text-body hover:text-lime">All →</Link>
        </div>
        {resourceLinks.map((r) => (
          <Link key={r.href} href={r.href} className="block border-t border-rule py-3.5 text-[16px] text-paper hover:text-lime">
            {r.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

export function OpenSourceBand() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-rule p-8 sm:p-9">
      <div className="max-w-[620px]">
        <h2 className="mb-2 mt-0 font-display text-[26px] font-semibold">Open source, MIT licensed</h2>
        <p className="m-0 text-[16px] leading-[1.6] text-body">
          Every algorithm is written from scratch in TypeScript and checked against a NumPy notebook. Read it, fork it, or add
          the next sketch.
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <a href={site.repoUrl} className={buttonPrimary}>
          ★ Star on GitHub
        </a>
        <Link href="/contribute" className={buttonSecondary}>
          How to contribute
        </Link>
      </div>
    </div>
  );
}
