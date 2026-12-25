import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { quizzes } from "../data/seedData";
import { recordQuizResult } from "../utils/firestoreHelpers";

export default function SkillBuilding() {
  const { user, profile, refreshProfile } = useAuth();
  const [activeQuiz, setActiveQuiz] = useState(null);

  const completedQuizIds = new Set((profile?.completedQuizzes || []).map((q) => q.quizId));
  const badges = profile?.badges || [];

  if (activeQuiz) {
    return (
      <QuizRunner
        quiz={activeQuiz}
        user={user}
        onFinish={async () => {
          await refreshProfile();
          setActiveQuiz(null);
        }}
        onCancel={() => setActiveQuiz(null)}
      />
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <p className="text-teal font-semibold text-sm mb-1">Pillar 4</p>
      <h1 className="font-display text-3xl font-semibold mb-3">Skill Building</h1>
      <p className="text-ink/60 max-w-xl mb-8">
        Test your knowledge with short quizzes. Score 80% or higher on a quiz to earn a badge.
      </p>

      {badges.length > 0 && (
        <div className="mb-10">
          <p className="text-xs uppercase tracking-wide text-ink/40 mb-3">Your badges</p>
          <div className="flex flex-wrap gap-3">
            {badges.map((b, i) => (
              <span
                key={i}
                className="rounded-full bg-amber/15 text-amber font-semibold text-sm px-4 py-2 border border-amber/30"
              >
                🏅 {b}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-5">
        {quizzes.map((q) => {
          const isDone = completedQuizIds.has(q.id);
          return (
            <div key={q.id} className="rounded-2xl border border-ink/10 bg-white p-6">
              <span className="text-xs text-ink/40">{q.pillar} · {q.questions.length} questions</span>
              <h3 className="font-display text-lg font-semibold mt-2 mb-4">{q.title}</h3>
              {user ? (
                <button
                  onClick={() => setActiveQuiz(q)}
                  className="text-xs font-semibold px-3 py-1.5 rounded-full bg-ink text-paper hover:bg-teal transition-colors"
                >
                  {isDone ? "Retake quiz" : "Start quiz"}
                </button>
              ) : (
                <span className="text-xs text-ink/40">Log in to take quiz</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function QuizRunner({ quiz, user, onFinish, onCancel }) {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [saving, setSaving] = useState(false);

  const question = quiz.questions[current];

  function handleAnswer(idx) {
    if (selected !== null) return;
    setSelected(idx);
    if (idx === question.answer) setScore((s) => s + 1);
  }

  function handleNext() {
    if (current + 1 < quiz.questions.length) {
      setCurrent((c) => c + 1);
      setSelected(null);
    } else {
      setFinished(true);
    }
  }

  async function handleSaveResult() {
    setSaving(true);
    const pct = Math.round((score / quiz.questions.length) * 100);
    const badge = pct >= 80 ? `${quiz.title} — ${pct}%` : null;
    await recordQuizResult(user.uid, quiz.id, score, quiz.questions.length, badge);
    setSaving(false);
    onFinish();
  }

  if (finished) {
    const pct = Math.round((score / quiz.questions.length) * 100);
    return (
      <div className="max-w-md mx-auto px-6 py-20 text-center">
        <p className="font-mono-nums text-5xl font-semibold text-teal mb-4">{pct}%</p>
        <h2 className="font-display text-2xl font-semibold mb-2">
          {score} / {quiz.questions.length} correct
        </h2>
        <p className="text-ink/60 mb-8">
          {pct >= 80 ? "Nice work — you've earned a badge for this quiz." : "Keep practicing — try again anytime."}
        </p>
        <button
          onClick={handleSaveResult}
          disabled={saving}
          className="rounded-full bg-ink text-paper font-semibold px-6 py-3 hover:bg-teal transition-colors disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save result & continue"}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-6 py-16">
      <div className="flex justify-between text-xs text-ink/40 mb-4">
        <span>{quiz.title}</span>
        <span>{current + 1} / {quiz.questions.length}</span>
      </div>
      <h2 className="font-display text-xl font-semibold mb-6">{question.q}</h2>
      <div className="space-y-3 mb-6">
        {question.options.map((opt, idx) => {
          let style = "border-ink/15 hover:border-ink/40";
          if (selected !== null) {
            if (idx === question.answer) style = "border-teal bg-teal/10 text-teal";
            else if (idx === selected) style = "border-red-300 bg-red-50 text-red-500";
          }
          return (
            <button
              key={idx}
              onClick={() => handleAnswer(idx)}
              className={`w-full text-left rounded-lg border px-4 py-3 text-sm transition-colors ${style}`}
            >
              {opt}
            </button>
          );
        })}
      </div>
      <div className="flex gap-3">
        <button onClick={onCancel} className="text-sm text-ink/40 hover:text-ink/70">
          Exit quiz
        </button>
        {selected !== null && (
          <button
            onClick={handleNext}
            className="ml-auto rounded-full bg-ink text-paper text-sm font-semibold px-5 py-2 hover:bg-teal transition-colors"
          >
            {current + 1 < quiz.questions.length ? "Next question" : "See results"}
          </button>
        )}
      </div>
    </div>
  );
}
