import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { courses } from "../data/seedData";
import { markCourseComplete } from "../utils/firestoreHelpers";

export default function Education() {
  const { user, profile, refreshProfile } = useAuth();
  const [filter, setFilter] = useState("All");
  const [updating, setUpdating] = useState(null);

  const tracks = ["All", ...new Set(courses.map((c) => c.track))];
  const visible = filter === "All" ? courses : courses.filter((c) => c.track === filter);
  const completed = profile?.completedCourses || [];

  async function handleComplete(courseId) {
    setUpdating(courseId);
    await markCourseComplete(user.uid, courseId);
    await refreshProfile();
    setUpdating(null);
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <p className="text-teal font-semibold text-sm mb-1">Pillar 1</p>
      <h1 className="font-display text-3xl font-semibold mb-3">Education</h1>
      <p className="text-ink/60 max-w-xl mb-8">
        Each course points to a free learning provider. Study there, then mark the course complete here
        to track your progress on your dashboard.
      </p>

      <div className="flex flex-wrap gap-2 mb-8">
        {tracks.map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`px-4 py-1.5 rounded-full text-sm border transition-colors ${
              filter === t
                ? "bg-ink text-paper border-ink"
                : "border-ink/15 text-ink/60 hover:border-ink/40"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {visible.map((c) => {
          const isDone = completed.includes(c.id);
          return (
            <div key={c.id} className="rounded-2xl border border-ink/10 bg-white p-6 flex flex-col">
              <span className="text-xs font-mono-nums text-ink/40 mb-2">
                {c.track} · {c.level}
              </span>
              <h3 className="font-display text-lg font-semibold mb-2">{c.title}</h3>
              <p className="text-ink/60 text-sm flex-1 mb-4">{c.description}</p>
              {c.resource && (
                <a
                  href={c.resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-teal hover:text-amber transition-colors mb-4"
                >
                  Start on {c.resource.name} &#8599;
                </a>
              )}
              <div className="flex items-center justify-between">
                <span className="text-xs text-ink/40">{c.duration}</span>
                {user ? (
                  <button
                    disabled={isDone || updating === c.id}
                    onClick={() => handleComplete(c.id)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-colors ${
                      isDone
                        ? "bg-teal/10 text-teal"
                        : "bg-ink text-paper hover:bg-teal disabled:opacity-50"
                    }`}
                  >
                    {isDone ? "✓ Completed" : updating === c.id ? "Saving..." : "Mark complete"}
                  </button>
                ) : (
                  <span className="text-xs text-ink/40">Log in to track</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
