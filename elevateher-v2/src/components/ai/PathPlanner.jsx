import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { courses } from "../../data/seedData";
import { planLearningPath } from "../../ai/features";
import { friendlyAIError } from "../../ai/utils";
import { saveLearningPlan } from "../../utils/firestoreHelpers";

const PRIORITY_STYLE = {
  high: "bg-amber/25 text-ink",
  medium: "bg-teal/10 text-teal",
  low: "bg-ink/5 text-ink/60",
};

export default function PathPlanner() {
  const { user, profile, refreshProfile } = useAuth();
  const [role, setRole] = useState("");
  const [hours, setHours] = useState("5");
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  async function handleGenerate(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    setSaved(false);
    try {
      setPlan(await planLearningPath(profile, role, hours));
    } catch (err) {
      console.error(err);
      setError(friendlyAIError(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    try {
      await saveLearningPlan(user.uid, plan);
      await refreshProfile();
      setSaved(true);
    } catch (err) {
      console.error(err);
      setError("Couldn't save the plan. Check your Firestore setup and try again.");
    } finally {
      setSaving(false);
    }
  }

  const shown = plan || profile?.learningPlan || null;
  const isSavedCopy = !plan && !!profile?.learningPlan;

  return (
    <div>
      <p className="text-sm text-ink/60 mb-5 max-w-xl">
        Tell the AI which role you are aiming for. It compares that role with your completed
        courses and badges, then builds a 4-week plan.
      </p>
      <form onSubmit={handleGenerate} className="flex flex-wrap gap-3 mb-8 items-end">
        <label className="flex-1 min-w-[220px]">
          <span className="text-sm font-medium text-ink/80">Target role</span>
          <input
            value={role}
            onChange={(e) => setRole(e.target.value)}
            maxLength={120}
            placeholder="e.g. Machine Learning Engineer"
            className="mt-1 w-full rounded-lg border border-ink/15 px-4 py-2.5 text-sm bg-white outline-none focus:border-teal"
          />
        </label>
        <label>
          <span className="text-sm font-medium text-ink/80">Hours per week</span>
          <select
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            className="mt-1 block rounded-lg border border-ink/15 px-4 py-2.5 text-sm bg-white outline-none focus:border-teal"
          >
            {["3", "5", "8", "12"].map((h) => (
              <option key={h} value={h}>{h} hours</option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-amber text-ink font-semibold px-6 py-2.5 text-sm hover:bg-amber-soft transition-colors disabled:opacity-50"
        >
          {loading ? "Building your plan..." : "Build my plan"}
        </button>
      </form>

      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}

      {shown && (
        <div className="rounded-2xl border border-ink/10 bg-white p-6">
          <div className="flex flex-wrap justify-between gap-3 mb-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-ink/40">
                {isSavedCopy ? "Your saved plan" : "New plan"} · {shown.hoursPerWeek} hrs/week
              </p>
              <h3 className="font-display text-xl font-semibold">{shown.role}</h3>
            </div>
            {plan && (
              <button
                onClick={handleSave}
                disabled={saving || saved}
                className="self-start rounded-full bg-ink text-paper text-xs font-semibold px-4 py-2 hover:bg-teal transition-colors disabled:opacity-60"
              >
                {saved ? "Saved to profile" : saving ? "Saving..." : "Save to my profile"}
              </button>
            )}
          </div>
          <p className="text-sm text-ink/70 mb-6">{shown.summary}</p>

          <h4 className="font-display font-semibold mb-3">Skill gaps</h4>
          <div className="space-y-3 mb-6">
            {shown.skillGaps.map((g, i) => (
              <div key={i} className="rounded-lg bg-paper-dim p-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-sm">{g.skill}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${PRIORITY_STYLE[g.priority]}`}>
                    {g.priority} priority
                  </span>
                </div>
                <p className="text-sm text-ink/60">{g.why}</p>
              </div>
            ))}
          </div>

          <h4 className="font-display font-semibold mb-3">4-week plan</h4>
          <div className="grid sm:grid-cols-2 gap-4 mb-6">
            {shown.weeklyPlan.map((w) => (
              <div key={w.week} className="rounded-lg border border-ink/10 p-4">
                <p className="font-mono-nums text-xs text-teal mb-1">WEEK {w.week}</p>
                <p className="font-semibold text-sm mb-2">{w.focus}</p>
                <ul className="text-sm text-ink/60 list-disc pl-4 space-y-1">
                  {w.actions.map((a, i) => <li key={i}>{a}</li>)}
                </ul>
              </div>
            ))}
          </div>

          {shown.recommendedCourseIds?.length > 0 && (
            <div className="mb-6">
              <h4 className="font-display font-semibold mb-2">Recommended courses on ElevateHer</h4>
              <ul className="text-sm space-y-1">
                {shown.recommendedCourseIds.map((id) => {
                  const c = courses.find((x) => x.id === id);
                  return c ? (
                    <li key={id}>
                      <Link to="/education" className="text-teal font-semibold hover:text-amber">
                        {c.title}
                      </Link>{" "}
                      <span className="text-ink/40">({c.track})</span>
                    </li>
                  ) : null;
                })}
              </ul>
            </div>
          )}

          {shown.nextStep && (
            <p className="text-sm rounded-lg bg-ink text-paper px-4 py-3">
              <span className="text-amber font-semibold">Do this today: </span>
              {shown.nextStep}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
