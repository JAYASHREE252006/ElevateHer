import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { mentors } from "../../data/seedData";
import { matchMentors } from "../../ai/features";
import { friendlyAIError } from "../../ai/utils";
import { requestMentor } from "../../utils/firestoreHelpers";

export default function MentorMatch() {
  const { user, profile, refreshProfile } = useAuth();
  const [goal, setGoal] = useState("");
  const [matches, setMatches] = useState(null);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(false);
  const [sendingId, setSendingId] = useState(null);
  const [sentIds, setSentIds] = useState([]);
  const [error, setError] = useState("");

  const requested = new Set([
    ...sentIds,
    ...(profile?.mentorRequests?.map((r) => r.mentorId) || []),
  ]);

  async function handleFind(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await matchMentors(profile, goal);
      setMatches(result);
      setDrafts(Object.fromEntries(result.map((m) => [m.mentorId, m.introMessage])));
    } catch (err) {
      console.error(err);
      setError(friendlyAIError(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleSend(match, mentor) {
    setSendingId(match.mentorId);
    try {
      await requestMentor(user.uid, mentor.id, mentor.name, drafts[match.mentorId]);
      await refreshProfile();
      setSentIds((prev) => [...prev, match.mentorId]);
    } catch (err) {
      console.error(err);
      setError("Couldn't send the request. Check your Firestore setup and try again.");
    } finally {
      setSendingId(null);
    }
  }

  return (
    <div>
      <p className="text-sm text-ink/60 mb-5 max-w-xl">
        Describe what you want help with. The AI ranks our mentors by fit, explains why, and drafts
        a first message you can edit and send.
      </p>
      <form onSubmit={handleFind} className="mb-8">
        <label className="block">
          <span className="text-sm font-medium text-ink/80">Your goal</span>
          <textarea
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            maxLength={500}
            rows={3}
            placeholder="e.g. I'm a final-year student who wants to move into applied machine learning and I'm unsure about grad school."
            className="mt-1 w-full rounded-lg border border-ink/15 px-4 py-2.5 text-sm bg-white outline-none focus:border-teal"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="mt-3 rounded-full bg-amber text-ink font-semibold px-6 py-2.5 text-sm hover:bg-amber-soft transition-colors disabled:opacity-50"
        >
          {loading ? "Finding matches..." : "Find my matches"}
        </button>
      </form>

      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}

      {matches && (
        <div className="space-y-5">
          {matches.map((m, rank) => {
            const mentor = mentors.find((x) => x.id === m.mentorId);
            const done = requested.has(m.mentorId);
            return (
              <div key={m.mentorId} className="rounded-2xl border border-ink/10 bg-white p-6">
                <div className="flex flex-wrap justify-between gap-3 mb-3">
                  <div>
                    <p className="font-mono-nums text-xs text-ink/40">MATCH #{rank + 1}</p>
                    <h3 className="font-display text-lg font-semibold">{mentor.name}</h3>
                    <p className="text-sm text-ink/50">{mentor.role} · {mentor.company}</p>
                  </div>
                  <div className="w-40">
                    <p className="font-mono-nums text-sm text-right mb-1">{m.score}% fit</p>
                    <div className="h-2 rounded-full bg-ink/10 overflow-hidden">
                      <div className="h-full bg-teal" style={{ width: `${m.score}%` }} />
                    </div>
                  </div>
                </div>
                <p className="text-sm text-ink/70 mb-3">{m.reason}</p>
                {m.askThem && (
                  <p className="text-sm mb-4">
                    <span className="font-semibold">Good first question: </span>
                    <span className="text-ink/70">{m.askThem}</span>
                  </p>
                )}
                {user && (
                  <>
                    <label className="block">
                      <span className="text-xs text-ink/50">Draft message (edit before sending)</span>
                      <textarea
                        value={drafts[m.mentorId] || ""}
                        onChange={(e) => setDrafts((d) => ({ ...d, [m.mentorId]: e.target.value }))}
                        rows={3}
                        disabled={done}
                        className="mt-1 w-full rounded-lg border border-ink/15 px-3 py-2 text-sm outline-none focus:border-teal disabled:bg-paper-dim"
                      />
                    </label>
                    <button
                      onClick={() => handleSend(m, mentor)}
                      disabled={done || sendingId === m.mentorId || !(drafts[m.mentorId] || "").trim()}
                      className="mt-3 text-xs font-semibold px-4 py-2 rounded-full bg-ink text-paper hover:bg-teal transition-colors disabled:opacity-60"
                    >
                      {done ? "Request sent" : sendingId === m.mentorId ? "Sending..." : "Send mentorship request"}
                    </button>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
