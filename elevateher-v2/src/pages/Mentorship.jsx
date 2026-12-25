import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { mentors } from "../data/seedData";
import { requestMentor } from "../utils/firestoreHelpers";
import DemoNotice from "../components/DemoNotice";

const TRACKS = ["All", "Software Engineering", "Data Science", "Electrical Engineering", "Biotechnology", "General STEM"];

export default function Mentorship() {
  const { user, profile, refreshProfile } = useAuth();
  const [filter, setFilter] = useState("All");
  const [activeMentor, setActiveMentor] = useState(null);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState([]);
  const [error, setError] = useState("");

  const visible = filter === "All" ? mentors : mentors.filter((m) => m.expertise.includes(filter));
  const requestedIds = new Set([
    ...sentTo,
    ...(profile?.mentorRequests?.map((r) => r.mentorId) || []),
  ]);

  async function handleSend() {
    if (!user || !activeMentor) return;
    setSending(true);
    setError("");
    try {
      await requestMentor(user.uid, activeMentor.id, activeMentor.name, message);
      await refreshProfile();
      setSentTo((prev) => [...prev, activeMentor.id]);
      setActiveMentor(null);
      setMessage("");
    } catch (err) {
      console.error(err);
      setError("Couldn't send the request. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <p className="font-semibold text-sm mb-1" style={{ color: "var(--color-plum)" }}>
        Pillar 3
      </p>
      <h1 className="font-display text-3xl font-semibold mb-3">Mentorship</h1>
      <p className="text-ink/60 max-w-xl mb-6">
        Browse mentors by field and send a request. Your requests are saved to your profile so you can track them.
      </p>
      <DemoNotice>
        The mentors below are sample profiles. Requests are saved to your account, but no real person is contacted.
      </DemoNotice>

      <div className="flex flex-wrap gap-2 mb-8">
        {TRACKS.map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            aria-pressed={filter === t}
            className={`px-4 py-1.5 rounded-full text-sm border transition-colors ${
              filter === t ? "bg-ink text-paper border-ink" : "border-ink/15 text-ink/60 hover:border-ink/40"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        {visible.map((m) => {
          const requested = requestedIds.has(m.id);
          return (
            <div key={m.id} className="rounded-2xl border border-ink/10 bg-white p-6">
              <h3 className="font-display text-lg font-semibold">{m.name}</h3>
              <p className="text-sm text-ink/50 mb-3">
                {m.role} · {m.company}
              </p>
              <div className="flex flex-wrap gap-2 mb-3">
                {m.expertise.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs px-2 py-1 rounded-full"
                    style={{ background: "rgba(107,63,110,0.1)", color: "var(--color-plum)" }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <p className="text-ink/60 text-sm mb-4">{m.bio}</p>
              {user ? (
                <button
                  disabled={requested}
                  onClick={() => setActiveMentor(m)}
                  className="text-xs font-semibold px-3 py-1.5 rounded-full bg-ink text-paper hover:bg-teal transition-colors disabled:opacity-50 disabled:bg-teal/20 disabled:text-teal"
                >
                  {requested ? "Request sent" : "Request mentorship"}
                </button>
              ) : (
                <span className="text-xs text-ink/40">Log in to request</span>
              )}
            </div>
          );
        })}
      </div>

      {activeMentor && (
        <div className="fixed inset-0 bg-ink/50 flex items-end sm:items-center justify-center sm:px-6 z-50">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl p-6 w-full max-w-sm">
            <h3 className="font-display text-lg font-semibold mb-1">Message {activeMentor.name}</h3>
            <p className="text-sm text-ink/50 mb-4">Introduce yourself and what you'd like guidance on.</p>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              placeholder="Hi! I'm a student interested in..."
              className="w-full rounded-lg border border-ink/15 px-3 py-2 text-sm outline-none focus:border-teal mb-4"
            />
            {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
            <div className="flex gap-3">
              <button
                onClick={() => setActiveMentor(null)}
                className="flex-1 rounded-full border border-ink/15 py-2 text-sm hover:border-ink/30"
              >
                Cancel
              </button>
              <button
                onClick={handleSend}
                disabled={sending || !message.trim()}
                className="flex-1 rounded-full bg-ink text-paper py-2 text-sm hover:bg-teal disabled:opacity-50"
              >
                {sending ? "Sending..." : "Send request"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
