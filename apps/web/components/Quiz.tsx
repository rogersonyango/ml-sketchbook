"use client";

import { useEffect, useState } from "react";
import { progress } from "@/lib/progress";
import type { QuizQuestion } from "@/lib/quizzes";

/** A short quiz. Each answer is marked straight away with the reason; finishing it counts the sketch as done. */
export function Quiz({ slug, questions }: { slug: string; questions: QuizQuestion[] }) {
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null));
  const [attempt, setAttempt] = useState(0);
  const answered = picked.filter((x) => x !== null).length;
  const correct = picked.filter((x, i) => x === questions[i].answer).length;
  const finished = answered === questions.length;

  useEffect(() => {
    if (finished) progress.recordQuiz(slug, correct, questions.length);
  }, [finished, correct, slug, questions.length]);

  return (
    <div className="flex max-w-[720px] flex-col gap-5">
      {questions.map((q, qi) => {
        const choice = picked[qi];
        return (
          <fieldset key={`${attempt}-${qi}`} className="m-0 rounded-xl border border-rule p-5">
            <legend className="px-1 font-mono text-[12px] text-muted">
              Question {qi + 1} of {questions.length}
            </legend>
            <p className="mb-4 mt-0 text-[16px] font-medium leading-[1.5] text-paper">{q.prompt}</p>
            <div className="flex flex-col gap-2">
              {q.options.map((opt, oi) => {
                const isPicked = choice === oi;
                const isAnswer = oi === q.answer;
                const state =
                  choice === null
                    ? "border-edge hover:border-construct"
                    : isAnswer
                      ? "border-lime bg-lime/[0.07]"
                      : isPicked
                        ? "border-warn bg-warn/[0.07]"
                        : "border-rule opacity-60";
                return (
                  <label
                    key={oi}
                    className={`flex min-h-[44px] cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2.5 text-[15px] text-body ${state} ${choice !== null ? "cursor-default" : ""}`}
                  >
                    <input
                      type="radio"
                      name={`q-${slug}-${attempt}-${qi}`}
                      checked={isPicked}
                      disabled={choice !== null}
                      onChange={() => setPicked((prev) => prev.map((x, i) => (i === qi ? oi : x)))}
                      className="accent-lime"
                    />
                    <span>{opt}</span>
                  </label>
                );
              })}
            </div>
            {choice !== null && (
              <p role="status" className={`mb-0 mt-3 text-[14px] leading-[1.6] ${choice === q.answer ? "text-lime" : "text-warn"}`}>
                <strong>{choice === q.answer ? "Right." : "Not quite."}</strong>{" "}
                <span className="text-body">{q.explanation}</span>
              </p>
            )}
          </fieldset>
        );
      })}
      {finished && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-well px-5 py-4">
          <span className="text-[15px] text-paper">
            {correct} of {questions.length} right. {correct === questions.length ? "This sketch is marked as done." : "Marked as done; have another go if you like."}
          </span>
          <button
            type="button"
            onClick={() => {
              setPicked(questions.map(() => null));
              setAttempt((a) => a + 1);
            }}
            className="min-h-[40px] rounded-lg border border-edge px-4 text-[14px] text-paper hover:border-construct"
          >
            Try again
          </button>
        </div>
      )}
    </div>
  );
}
