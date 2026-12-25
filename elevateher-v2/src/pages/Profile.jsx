import { useAuth } from "../context/AuthContext";
import { courses, jobs } from "../data/seedData";
import { formatMoney } from "../utils/finance";

export default function Profile() {
  const { profile } = useAuth();
  if (!profile) return null;

  const completedCourses = courses.filter((c) => profile.completedCourses?.includes(c.id));
  const savedJobs = jobs.filter((j) => profile.savedJobs?.includes(j.id));

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="font-display text-3xl font-semibold mb-1">{profile.name}</h1>
      <p className="text-ink/50 mb-10">{profile.email} · {profile.track}</p>

      <Section title="Badges earned">
        {profile.badges?.length ? (
          <div className="flex flex-wrap gap-2">
            {profile.badges.map((b, i) => (
              <span key={i} className="text-sm px-3 py-1.5 rounded-full bg-amber/15 text-amber font-semibold">
                🏅 {b}
              </span>
            ))}
          </div>
        ) : (
          <Empty text="No badges yet — score 80%+ on a quiz in Skill Building to earn one." />
        )}
      </Section>

      <Section title="Completed courses">
        {completedCourses.length ? (
          <ul className="space-y-2">
            {completedCourses.map((c) => (
              <li key={c.id} className="text-sm text-ink/70">✓ {c.title}</li>
            ))}
          </ul>
        ) : (
          <Empty text="No courses completed yet." />
        )}
      </Section>

      <Section title="Mentor requests">
        {profile.mentorRequests?.length ? (
          <ul className="space-y-2">
            {profile.mentorRequests.map((r, i) => (
              <li key={i} className="text-sm text-ink/70">
                {r.mentorName} — <span className="text-ink/40 capitalize">{r.status}</span>
              </li>
            ))}
          </ul>
        ) : (
          <Empty text="No mentor requests sent yet." />
        )}
      </Section>

      <Section title="Saved roles">
        {savedJobs.length ? (
          <ul className="space-y-2">
            {savedJobs.map((j) => (
              <li key={j.id} className="text-sm text-ink/70">
                {j.title} — {j.company}
              </li>
            ))}
          </ul>
        ) : (
          <Empty text="No roles saved yet." />
        )}
      </Section>

      {profile.savingsGoal?.name && (
        <Section title="Savings goal">
          <p className="text-sm text-ink/70">
            {profile.savingsGoal.name}: {formatMoney(profile.savingsGoal.monthly, profile.savingsGoal.currency)}/mo toward{" "}
            {formatMoney(profile.savingsGoal.target, profile.savingsGoal.currency)}
          </p>
        </Section>
      )}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="mb-10">
      <h2 className="font-display text-lg font-semibold mb-3">{title}</h2>
      {children}
    </div>
  );
}

function Empty({ text }) {
  return <p className="text-sm text-ink/40">{text}</p>;
}
