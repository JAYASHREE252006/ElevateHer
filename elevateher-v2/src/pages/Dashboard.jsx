import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { courses, jobs, mentors, pillars } from "../data/seedData";

export default function Dashboard() {
  const { profile } = useAuth();
  if (!profile) return null;

  const coursesDone = profile.completedCourses?.length || 0;
  const quizzesDone = profile.completedQuizzes?.length || 0;
  const badges = profile.badges?.length || 0;
  const requests = profile.mentorRequests?.length || 0;
  const savedJobs = profile.savedJobs?.length || 0;

  const totalActions = coursesDone + quizzesDone + requests + savedJobs;
  const progressPct = Math.min(100, Math.round((totalActions / 12) * 100));

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <p className="text-teal font-semibold text-sm mb-1">{profile.track}</p>
      <h1 className="font-display text-3xl font-semibold mb-8">
        Welcome back, {profile.name?.split(" ")[0]}
      </h1>

      {/* Overall progress */}
      <div className="rounded-2xl bg-ink text-paper p-6 mb-10">
        <div className="flex justify-between items-center mb-3">
          <p className="font-medium">Overall momentum</p>
          <p className="font-mono-nums text-amber">{progressPct}%</p>
        </div>
        <div className="h-2 rounded-full bg-white/15 overflow-hidden">
          <div
            className="h-full bg-amber transition-all duration-700"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <p className="text-paper/60 text-sm mt-3">
          Based on courses completed, quizzes taken, mentor requests, and jobs saved.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-12">
        <StatCard label="Courses done" value={coursesDone} />
        <StatCard label="Quizzes taken" value={quizzesDone} />
        <StatCard label="Badges earned" value={badges} />
        <StatCard label="Mentor requests" value={requests} />
        <StatCard label="Jobs saved" value={savedJobs} />
      </div>

      {/* Pillar quick links */}
      <h2 className="font-display text-xl font-semibold mb-4">Continue exploring</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-12">
        {pillars.map((p) => (
          <Link
            key={p.id}
            to={p.path}
            className="rounded-xl border border-ink/10 bg-white p-4 hover:shadow-md transition-shadow"
          >
            <p className="font-display font-semibold">{p.label}</p>
            <p className="text-ink/50 text-xs mt-1">{p.description}</p>
          </Link>
        ))}
      </div>

      {/* Recommended next steps */}
      <div className="grid md:grid-cols-3 gap-6">
        <RecommendCard
          title="Next course"
          items={courses.filter((c) => !profile.completedCourses?.includes(c.id)).slice(0, 1)}
          renderItem={(c) => (
            <>
              <p className="font-semibold">{c.title}</p>
              <p className="text-ink/50 text-sm">{c.track} · {c.duration}</p>
            </>
          )}
          link="/education"
          linkLabel="View all courses"
        />
        <RecommendCard
          title="Suggested mentor"
          items={mentors.filter((m) => m.expertise.includes(profile.track)).slice(0, 1).length
            ? mentors.filter((m) => m.expertise.includes(profile.track)).slice(0, 1)
            : mentors.slice(0, 1)}
          renderItem={(m) => (
            <>
              <p className="font-semibold">{m.name}</p>
              <p className="text-ink/50 text-sm">{m.role} at {m.company}</p>
            </>
          )}
          link="/mentorship"
          linkLabel="Browse mentors"
        />
        <RecommendCard
          title="Open role"
          items={jobs.filter((j) => j.tags.includes(profile.track)).slice(0, 1).length
            ? jobs.filter((j) => j.tags.includes(profile.track)).slice(0, 1)
            : jobs.slice(0, 1)}
          renderItem={(j) => (
            <>
              <p className="font-semibold">{j.title}</p>
              <p className="text-ink/50 text-sm">{j.company} · {j.location}</p>
            </>
          )}
          link="/careers"
          linkLabel="See all roles"
        />
      </div>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="rounded-xl border border-ink/10 bg-white p-4 text-center">
      <p className="font-mono-nums text-2xl font-semibold text-teal">{value}</p>
      <p className="text-ink/50 text-xs mt-1">{label}</p>
    </div>
  );
}

function RecommendCard({ title, items, renderItem, link, linkLabel }) {
  return (
    <div className="rounded-xl border border-ink/10 bg-white p-5">
      <p className="text-xs uppercase tracking-wide text-ink/40 mb-3">{title}</p>
      {items.map((item, i) => (
        <div key={i} className="mb-4">
          {renderItem(item)}
        </div>
      ))}
      <Link to={link} className="text-sm font-semibold text-amber">
        {linkLabel} →
      </Link>
    </div>
  );
}
