import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { generateQuiz } from "../../ai/features";
import { friendlyAIError } from "../../ai/utils";
import { QuizRunner } from "../../pages/SkillBuilding";

export default function QuizGenerator() {
  const { user, refreshProfile } = useAuth();
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("Beginner");
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [finished, setFinished] = useState(false);

  async function handleGenerate(e) {
    e.preventDefault();
    setError("");
    setFinished(false);
    setLoading(true);
    try {
      setQuiz(await generateQuiz(topic, difficulty));
    } catch (err) {
      console.error(err);
      setError(friendlyAIError(err));
    } finally {
      setLoading(false);
    }
  }

  // Reuse the quiz player from the Skill Building page. Results and badges are saved the same way.
  if (quiz) {
    return (
      <QuizRunner
        quiz={quiz}
        user={user}
        onFinish={async () => {
          await refreshProfile();
          setQuiz(null);
          setFinished(true);
        }}
        onCancel={() => setQuiz(null)}
      />
    );
  }

  return (
    <div>
      <p className="text-sm text-ink/60 mb-5 max-w-xl">
        Pick any topic and the AI writes a fresh 5-question quiz. Score 80% or higher to earn a
        badge, just like the built-in quizzes.
      </p>
      <form onSubmit={handleGenerate} className="flex flex-wrap gap-3 items-end">
        <label className="flex-1 min-w-[220px]">
          <span className="text-sm font-medium text-ink/80">Topic</span>
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            maxLength={100}
            placeholder="e.g. SQL joins, Ohm's law, compound interest"
            className="mt-1 w-full rounded-lg border border-ink/15 px-4 py-2.5 text-sm bg-white outline-none focus:border-teal"
          />
        </label>
        <label>
          <span className="text-sm font-medium text-ink/80">Difficulty</span>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="mt-1 block rounded-lg border border-ink/15 px-4 py-2.5 text-sm bg-white outline-none focus:border-teal"
          >
            {["Beginner", "Intermediate", "Advanced"].map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-amber text-ink font-semibold px-6 py-2.5 text-sm hover:bg-amber-soft transition-colors disabled:opacity-50"
        >
          {loading ? "Writing your quiz..." : "Generate quiz"}
        </button>
      </form>

      {error && <p className="text-sm text-red-600 mt-4">{error}</p>}
      {finished && (
        <p className="text-sm text-teal mt-4">
          Result saved. Check your badges on the Skill Building page or your Profile.
        </p>
      )}
    </div>
  );
}
