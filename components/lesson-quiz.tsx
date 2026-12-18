"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { useAppState } from "@/context/app-state";

type Answer = number | boolean[];
type Question = {
  id: string;
  question_text: string;
  order_index: number;
  kind: "multiple_choice" | "true_false";
  options: string[];
  video_id: string | null;
  exam_group: string | null;
  answer: Answer | null;
  is_correct?: boolean;
  correct?: Answer;
};

const API = process.env.NEXT_PUBLIC_API_URL;

export function LessonQuiz({ slug, videoId }: { slug: string; videoId: string }) {
  const t = useTranslations("Quiz");
  const { session } = useAppState();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    if (!session) return Promise.resolve();
    return fetch(`${API}/api/v1/cuestionarios/${slug}`, {
      headers: { Authorization: `Bearer ${session.access_token}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setQuestions(data.quiz?.questions ?? []))
      .catch(() => setQuestions([]));
  }, [session, slug]);

  useEffect(() => {
    load();
  }, [load]);

  async function send(questionId: string, answer: Answer) {
    if (!session) return;
    setError(false);
    try {
      const res = await fetch(`${API}/api/v1/cuestionarios/${slug}/respuestas`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ question_id: questionId, answer }),
      });
      if (!res.ok) throw new Error();
      await load();
    } catch {
      setError(true);
    }
  }

  const here = questions.filter((q) => q.video_id === videoId);
  if (here.length === 0) return null;
  const exam = here.filter((q) => q.exam_group);
  const examAnswered = exam.filter((q) => q.answer !== null).length;

  return (
    <section className="space-y-5 rounded-xl border border-line p-4">
      <h2 className="font-display text-sm font-bold uppercase tracking-wide">{t("title")}</h2>
      {exam.length > 0 && examAnswered < exam.length && (
        <p className="text-sm text-ink-soft">{t("examPending", { done: examAnswered, total: exam.length })}</p>
      )}
      {here.map((q) => (
        <QuestionCard key={q.id} question={q} onSend={(a) => send(q.id, a)} />
      ))}
      {error && <p className="text-sm text-destructive">{t("saveError")}</p>}
    </section>
  );
}

function QuestionCard({ question, onSend }: { question: Question; onSend: (a: Answer) => void }) {
  const t = useTranslations("Quiz");
  const [choice, setChoice] = useState<number | null>(null);
  const [marks, setMarks] = useState<(boolean | null)[]>(() => question.options.map(() => null));
  const answered = question.answer !== null;
  const shown = (question.answer ?? (question.kind === "multiple_choice" ? choice : marks)) as Answer | null;
  const revealed = question.correct !== undefined;
  const ready = question.kind === "multiple_choice" ? choice !== null : marks.every((m) => m !== null);

  const tone = (ok: boolean) => (ok ? "text-green" : "text-destructive");

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{question.question_text}</p>
      {question.kind === "multiple_choice" ? (
        <ul className="space-y-1">
          {question.options.map((option, i) => (
            <li key={i}>
              <label
                className={`flex items-start gap-2 text-sm ${
                  revealed && question.correct === i ? "font-semibold text-green" : ""
                } ${revealed && question.answer === i && question.correct !== i ? "text-destructive" : ""}`}
              >
                <input
                  type="radio"
                  name={question.id}
                  checked={shown === i}
                  disabled={answered}
                  onChange={() => setChoice(i)}
                  className="mt-1"
                />
                {option}
              </label>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="space-y-2">
          {question.options.map((option, i) => {
            const given = answered ? (question.answer as boolean[])[i] : marks[i];
            const right = revealed ? (question.correct as boolean[])[i] === given : null;
            return (
              <li key={i} className="flex flex-wrap items-center gap-3 text-sm">
                <span className="min-w-0 flex-1">{option}</span>
                {[true, false].map((value) => (
                  <label key={String(value)} className="flex items-center gap-1">
                    <input
                      type="radio"
                      name={`${question.id}-${i}`}
                      checked={given === value}
                      disabled={answered}
                      onChange={() => setMarks((m) => m.map((x, j) => (j === i ? value : x)))}
                    />
                    {value ? t("true") : t("false")}
                  </label>
                ))}
                {right !== null && (
                  <span className={`text-xs font-semibold ${tone(right)}`}>
                    {right ? t("right") : t("wrong", { answer: (question.correct as boolean[])[i] ? t("true") : t("false") })}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {!answered && (
        <Button
          type="button"
          size="sm"
          disabled={!ready}
          onClick={() => onSend(question.kind === "multiple_choice" ? (choice as number) : (marks as boolean[]))}
        >
          {t("answer")}
        </Button>
      )}
      {answered && !revealed && <p className="text-xs text-ink-soft">{t("sent")}</p>}
      {revealed && question.kind === "multiple_choice" && (
        <p className={`text-xs font-semibold ${tone(Boolean(question.is_correct))}`}>
          {question.is_correct ? t("right") : t("wrongChoice")}
        </p>
      )}
    </div>
  );
}
