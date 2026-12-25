import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { jobs } from "../data/seedData";
import { saveJob } from "../utils/firestoreHelpers";
import DemoNotice from "../components/DemoNotice";

export default function Careers() {
  const { user, profile, refreshProfile } = useAuth();
  const [typeFilter, setTypeFilter] = useState("All");
  const [savingId, setSavingId] = useState(null);

  const types = ["All", "Internship", "Full-time"];
  const visible = typeFilter === "All" ? jobs : jobs.filter((j) => j.type === typeFilter);
  const saved = new Set(profile?.savedJobs || []);

  async function handleSave(jobId) {
    setSavingId(jobId);
    await saveJob(user.uid, jobId);
    await refreshProfile();
    setSavingId(null);
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <p className="text-amber font-semibold text-sm mb-1">Pillar 5</p>
      <h1 className="font-display text-3xl font-semibold mb-3">Career Growth</h1>
      <p className="text-ink/60 max-w-xl mb-6">
        Browse STEM roles and save the ones you like to build your application list.
      </p>
      <DemoNotice>
        These listings and companies are fictional samples for this demo, so there is nothing to apply to.
      </DemoNotice>

      <div className="flex flex-wrap gap-2 mb-8">
        {types.map((t) => (
          <button
            key={t}
            onClick={() => setTypeFilter(t)}
            className={`px-4 py-1.5 rounded-full text-sm border transition-colors ${
              typeFilter === t
                ? "bg-ink text-paper border-ink"
                : "border-ink/15 text-ink/60 hover:border-ink/40"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {visible.map((j) => {
          const isSaved = saved.has(j.id);
          return (
            <div
              key={j.id}
              className="rounded-2xl border border-ink/10 bg-white p-5 flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <h3 className="font-display font-semibold">{j.title}</h3>
                <p className="text-sm text-ink/50">
                  {j.company} · {j.location} · {j.type}
                </p>
                <div className="flex gap-2 mt-2">
                  {j.tags.map((tag) => (
                    <span key={tag} className="text-xs px-2 py-1 rounded-full bg-teal/10 text-teal">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              {user ? (
                <button
                  disabled={isSaved || savingId === j.id}
                  onClick={() => handleSave(j.id)}
                  className={`text-xs font-semibold px-4 py-2 rounded-full transition-colors whitespace-nowrap ${
                    isSaved
                      ? "bg-teal/10 text-teal"
                      : "bg-ink text-paper hover:bg-teal disabled:opacity-50"
                  }`}
                >
                  {isSaved ? "✓ Saved" : savingId === j.id ? "Saving..." : "Save role"}
                </button>
              ) : (
                <span className="text-xs text-ink/40">Log in to save</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
