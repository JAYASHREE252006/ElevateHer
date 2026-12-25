import { Link } from "react-router-dom";
import { pillars } from "../data/seedData";

export default function Landing() {
  return (
    <div>
      {/* Hero with ascending path signature */}
      <section className="bg-ink text-paper overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 pt-20 pb-16 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <p className="font-mono-nums text-amber text-xs tracking-[0.2em] uppercase mb-4">
              For women building careers in STEM
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold leading-[1.05] mb-6">
              Five paths up.<br />One place to climb them.
            </h1>
            <p className="text-paper/70 text-lg mb-8 max-w-md">
              ElevateHer connects education, financial literacy, mentorship, skill-building,
              and career opportunities into a single track record you build over time.
            </p>
            <div className="flex gap-4">
              <Link
                to="/signup"
                className="rounded-full bg-amber text-ink font-semibold px-6 py-3 hover:bg-amber-soft transition-colors"
              >
                Start climbing
              </Link>
              <a
                href="#pillars"
                className="rounded-full border border-white/25 px-6 py-3 hover:border-amber hover:text-amber transition-colors"
              >
                See how it works
              </a>
            </div>
          </div>

          <AscendingPath />
        </div>
      </section>

      {/* Pillars */}
      <section id="pillars" className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold mb-2">The five waypoints</h2>
        <p className="text-ink/60 mb-10 max-w-xl">
          Each pillar builds on the last — knowledge feeds skill, skill feeds confidence,
          confidence feeds opportunity.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {pillars.map((p, i) => (
            <Link
              key={p.id}
              to={p.path}
              className="group rounded-2xl border border-ink/10 bg-white p-6 hover:shadow-lg hover:-translate-y-1 transition-all"
            >
              <span
                className="font-mono-nums text-xs px-2 py-1 rounded-full text-ink/50 bg-ink/5"
              >
                Stop {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="font-display text-xl font-semibold mt-4 mb-2">{p.label}</h3>
              <p className="text-ink/60 text-sm">{p.description}</p>
              <span className="inline-block mt-4 text-sm font-semibold text-teal group-hover:text-amber transition-colors">
                Explore →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* AI features */}
      <section className="bg-ink text-paper">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <p className="font-mono-nums text-amber text-xs tracking-[0.2em] uppercase mb-3">
            New &middot; AI Hub
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold mb-2">
            AI that knows where you are on the climb
          </h2>
          <p className="text-paper/70 mb-10 max-w-xl">
            Powered by Google Gemini and grounded in your own progress, courses and mentors, so
            advice is specific to you instead of generic.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
            {aiFeatures.map((f) => (
              <div key={f.title} className="rounded-2xl border border-white/10 bg-ink-soft p-6">
                <h3 className="font-display text-lg font-semibold mb-2">{f.title}</h3>
                <p className="text-paper/60 text-sm">{f.text}</p>
              </div>
            ))}
          </div>
          <Link
            to="/ai"
            className="inline-block rounded-full bg-amber text-ink font-semibold px-6 py-3 hover:bg-amber-soft transition-colors"
          >
            Try the AI Hub
          </Link>
        </div>
      </section>

      {/* Why section */}
      <section className="bg-paper-dim">
        <div className="max-w-6xl mx-auto px-6 py-20 grid md:grid-cols-3 gap-8">
          <Stat number="5" label="pillars (education, finance, mentorship, skills, careers) working together instead of five separate apps." />
          <Stat number="4" label="AI tools that use your own progress to personalise advice, plans and quizzes." />
          <Stat number="1" label="profile that keeps your courses, badges, mentors and saved roles in one place." />
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-24 text-center">
        <h2 className="font-display text-3xl font-semibold mb-4">Ready to take the first step?</h2>
        <p className="text-ink/60 mb-8 max-w-md mx-auto">
          Create a free account and get a personalized dashboard across all five pillars.
        </p>
        <Link
          to="/signup"
          className="inline-block rounded-full bg-ink text-paper font-semibold px-8 py-3 hover:bg-teal transition-colors"
        >
          Join ElevateHer
        </Link>
      </section>
    </div>
  );
}

const aiFeatures = [
  { title: "AI Coach", text: "Chat about careers, practice a salary negotiation, or learn money basics. It remembers your progress." },
  { title: "Learning Path", text: "Name a target role and get skill gaps and a 4-week plan matched to the courses you have not finished." },
  { title: "Mentor Match", text: "Describe your goal. The AI ranks mentors, explains the fit, and drafts your first message." },
  { title: "Quiz Generator", text: "Turn any topic into a fresh 5-question quiz and earn badges for strong scores." },
];

function Stat({ number, label }) {
  return (
    <div>
      <p className="font-mono-nums text-4xl font-semibold text-teal mb-2">{number}</p>
      <p className="text-ink/60 text-sm">{label}</p>
    </div>
  );
}

function AscendingPath() {
  // Signature element: literal ascending waypoints representing the 5 pillars
  const points = [
    { x: 20, y: 260, label: "Education" },
    { x: 100, y: 210, label: "Finance" },
    { x: 180, y: 150, label: "Mentorship" },
    { x: 260, y: 100, label: "Skills" },
    { x: 340, y: 40, label: "Careers" },
  ];
  const pathD = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

  return (
    <svg viewBox="0 0 380 300" className="w-full max-w-md mx-auto" role="img" aria-label="Ascending path through five career pillars">
      <path
        d={pathD}
        fill="none"
        stroke="var(--color-amber)"
        strokeWidth="2"
        strokeDasharray="4 6"
        opacity="0.6"
      />
      {points.map((p, i) => (
        <g key={p.label}>
          <circle cx={p.x} cy={p.y} r={i === points.length - 1 ? 9 : 6} fill={i === points.length - 1 ? "var(--color-amber)" : "var(--color-teal-soft)"} />
          <text
            x={p.x}
            y={p.y - 16}
            fill="white"
            fontFamily="Inter, sans-serif"
            fontSize="11"
            textAnchor="middle"
            opacity="0.85"
          >
            {p.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
