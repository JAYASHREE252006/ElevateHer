import { useState } from "react";
import CoachChat from "../components/ai/CoachChat";
import PathPlanner from "../components/ai/PathPlanner";
import MentorMatch from "../components/ai/MentorMatch";
import QuizGenerator from "../components/ai/QuizGenerator";

const TABS = [
  { key: "coach", label: "AI Coach", component: CoachChat },
  { key: "path", label: "Learning Path", component: PathPlanner },
  { key: "mentor", label: "Mentor Match", component: MentorMatch },
  { key: "quiz", label: "Quiz Generator", component: QuizGenerator },
];

export default function AIHub() {
  const [active, setActive] = useState("coach");
  const Active = TABS.find((t) => t.key === active).component;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <p className="text-teal font-semibold text-sm mb-1">AI Hub</p>
      <h1 className="font-display text-3xl font-semibold mb-3">Your AI toolkit</h1>
      <p className="text-ink/60 max-w-xl mb-2">
        Four AI tools that use your own progress, courses and mentors, so the advice is specific to you.
      </p>
      <p className="text-xs text-ink/40 max-w-xl mb-8">
        Powered by Google Gemini through Firebase AI Logic. AI can make mistakes, so double-check
        important details. Your first name, STEM track and progress are shared with the model to
        personalise answers. Your email is not. Mentors and job listings in this demo are sample data.
      </p>

      <div role="tablist" className="flex flex-wrap gap-2 mb-8 border-b border-ink/10 pb-4">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={active === t.key}
            onClick={() => setActive(t.key)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
              active === t.key ? "bg-ink text-paper" : "text-ink/60 hover:text-ink hover:bg-ink/5"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Active />
    </div>
  );
}
