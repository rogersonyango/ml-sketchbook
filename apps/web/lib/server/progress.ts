import "server-only";
import { prisma } from "./db";
import { lastVisited, mergeProgress, type Progress, type SketchProgress } from "@/lib/progress-model";

type Row = {
  slug: string;
  visitedAt: Date;
  tab: string | null;
  quizCorrect: number | null;
  quizTotal: number | null;
  doneAt: Date | null;
};

function toRecord(r: Row): SketchProgress {
  return {
    visitedAt: r.visitedAt.getTime(),
    ...(r.tab ? { tab: r.tab } : {}),
    ...(r.quizCorrect !== null && r.quizTotal !== null ? { quiz: { correct: r.quizCorrect, total: r.quizTotal } } : {}),
    ...(r.doneAt ? { doneAt: r.doneAt.getTime() } : {}),
  };
}

function toColumns(s: SketchProgress) {
  return {
    visitedAt: new Date(s.visitedAt),
    tab: s.tab ?? null,
    quizCorrect: s.quiz?.correct ?? null,
    quizTotal: s.quiz?.total ?? null,
    doneAt: s.doneAt ? new Date(s.doneAt) : null,
  };
}

export async function loadProgress(userId: string): Promise<Progress> {
  const rows = await prisma.sketchProgress.findMany({ where: { userId } });
  const sketches = Object.fromEntries(rows.map((r) => [r.slug, toRecord(r)]));
  return { v: 1, sketches, last: lastVisited(sketches) };
}

/** Write one sketch's record exactly as given (so un-marking "done" sticks). */
export async function saveSketch(userId: string, slug: string, record: SketchProgress) {
  const data = toColumns(record);
  await prisma.sketchProgress.upsert({
    where: { userId_slug: { userId, slug } },
    create: { userId, slug, ...data },
    update: data,
  });
}

/** Merge a browser's progress into the account's, save the result, and return it. */
export async function mergeIntoAccount(userId: string, incoming: Progress): Promise<Progress> {
  const merged = mergeProgress(await loadProgress(userId), incoming);
  await prisma.$transaction(
    Object.entries(merged.sketches).map(([slug, record]) =>
      prisma.sketchProgress.upsert({
        where: { userId_slug: { userId, slug } },
        create: { userId, slug, ...toColumns(record) },
        update: toColumns(record),
      }),
    ),
  );
  return merged;
}

export async function clearProgress(userId: string) {
  await prisma.sketchProgress.deleteMany({ where: { userId } });
}
