import { currencySymbol } from "../utils/finance.js";

// Pure helper functions for the AI features (no Firebase imports, so they are easy to test).
//
// Key idea: never trust model output blindly. Every structured response is
// validated and cleaned before it reaches the UI or the database.

// An error whose message is safe to show directly to the user.
export class AIUserError extends Error {}

const BAD_FORMAT = "The AI returned an unexpected format. Please try again.";

// Collapse whitespace and cap length. Limits prompt size and cost.
export function clean(text, max = 300) {
  return String(text ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

const str = (v) => (typeof v === "string" ? v.trim() : "");

// Parse JSON from the model, tolerating accidental ```json fences.
export function parseJSON(text) {
  if (typeof text !== "string" || !text.trim()) throw new AIUserError(BAD_FORMAT);
  const stripped = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  try {
    return JSON.parse(stripped);
  } catch {
    throw new AIUserError(BAD_FORMAT);
  }
}

// Turn the user's Firestore profile into a short text block the model can use.
// Privacy: only the first name is shared. Email is never sent.
export function buildUserContext(profile, catalog = {}) {
  if (!profile) return "No profile information available.";
  const { courses = [], jobs = [] } = catalog;
  const titles = (ids, list) =>
    (ids || []).map((id) => list.find((x) => x.id === id)?.title).filter(Boolean);
  const done = titles(profile.completedCourses, courses);
  const saved = titles(profile.savedJobs, jobs);
  const g = profile.savingsGoal;
  const sym = currencySymbol(g?.currency);
  const goal = g?.name ? `${g.name}: target ${sym}${g.target}, saving ${sym}${g.monthly}/month` : "none set";
  const first = String(profile.name || "").trim().split(" ")[0] || "the learner";
  const badges = profile.badges || [];
  return [
    `First name: ${first}`,
    `STEM track: ${profile.track || "not set"}`,
    `Completed courses: ${done.length ? done.join("; ") : "none yet"}`,
    `Badges earned: ${badges.length ? badges.join("; ") : "none yet"}`,
    `Quizzes taken: ${(profile.completedQuizzes || []).length}`,
    `Saved roles: ${saved.length ? saved.join("; ") : "none yet"}`,
    `Mentor requests sent: ${(profile.mentorRequests || []).length}`,
    `Savings goal: ${goal}`,
  ].join("\n");
}

// ---- Validators for structured (JSON) model output ----

export function sanitizePlan(raw, allowedCourseIds = []) {
  if (!raw || typeof raw !== "object") throw new AIUserError(BAD_FORMAT);
  const skillGaps = (Array.isArray(raw.skillGaps) ? raw.skillGaps : [])
    .map((g) => ({
      skill: str(g?.skill),
      why: str(g?.why),
      priority: ["high", "medium", "low"].includes(g?.priority) ? g.priority : "medium",
    }))
    .filter((g) => g.skill)
    .slice(0, 6);
  const weeklyPlan = (Array.isArray(raw.weeklyPlan) ? raw.weeklyPlan : [])
    .map((w, i) => ({
      week: Number.isInteger(w?.week) ? w.week : i + 1,
      focus: str(w?.focus),
      actions: (Array.isArray(w?.actions) ? w.actions : []).map(str).filter(Boolean).slice(0, 5),
    }))
    .filter((w) => w.focus)
    .slice(0, 6);
  // Anti-hallucination guard: keep only course ids that really exist in our catalog.
  const ids = Array.isArray(raw.recommendedCourseIds) ? raw.recommendedCourseIds : [];
  const recommendedCourseIds = [...new Set(ids)].filter((id) => allowedCourseIds.includes(id));
  const plan = {
    summary: str(raw.summary),
    skillGaps,
    weeklyPlan,
    recommendedCourseIds,
    nextStep: str(raw.nextStep),
  };
  if (!plan.summary || (!skillGaps.length && !weeklyPlan.length)) throw new AIUserError(BAD_FORMAT);
  return plan;
}

export function sanitizeMatches(raw, mentors = []) {
  const validIds = mentors.map((m) => m.id);
  const seen = new Set();
  const matches = [];
  for (const m of Array.isArray(raw?.matches) ? raw.matches : []) {
    const mentorId = str(m?.mentorId);
    if (!validIds.includes(mentorId) || seen.has(mentorId)) continue; // drop invented mentors
    seen.add(mentorId);
    const score = Math.min(100, Math.max(0, Math.round(Number(m?.score) || 0)));
    matches.push({
      mentorId,
      score,
      reason: str(m?.reason),
      askThem: str(m?.askThem),
      introMessage: str(m?.introMessage),
    });
  }
  if (!matches.length) throw new AIUserError(BAD_FORMAT);
  return matches.sort((a, b) => b.score - a.score).slice(0, 3);
}

export function sanitizeQuiz(raw, topic = "General") {
  const questions = [];
  for (const q of Array.isArray(raw?.questions) ? raw.questions : []) {
    const options = Array.isArray(q?.options) ? q.options.map(str).filter(Boolean) : [];
    const ok =
      str(q?.q) && options.length === 4 && Number.isInteger(q?.answer) && q.answer >= 0 && q.answer < 4;
    if (ok) questions.push({ q: str(q.q), options, answer: q.answer, explanation: str(q.explanation) });
  }
  if (questions.length < 3) throw new AIUserError(BAD_FORMAT);
  return {
    id: `ai-${Date.now()}`,
    title: `AI Quiz: ${str(raw?.title) || topic}`,
    pillar: "AI-generated",
    questions: questions.slice(0, 5),
  };
}

// Convert raw SDK/network errors into messages a person can act on.
export function friendlyAIError(err) {
  if (err instanceof AIUserError) return err.message;
  const msg = String(err?.message || err || "").toLowerCase();
  if (msg.includes("app check") || msg.includes("appcheck") || msg.includes("app-check")) {
    return "The App Check security step failed. Register your debug token in the Firebase console (see the setup steps), then reload the page.";
  }
  if (msg.includes("429") || msg.includes("quota") || msg.includes("rate limit") || msg.includes("resource_exhausted")) {
    return "The free AI quota is busy right now. Wait a minute and try again.";
  }
  if (msg.includes("403") || msg.includes("permission") || msg.includes("has not been used") || msg.includes("api key") || msg.includes("disabled")) {
    return "AI isn't enabled for this Firebase project yet. In the Firebase console open AI Logic, click Get started, and choose the Gemini Developer API.";
  }
  if (msg.includes("404") || msg.includes("not found")) {
    return "The AI model name wasn't found. Update MODEL_NAME in src/ai/gemini.js to a current model.";
  }
  if (msg.includes("safety") || msg.includes("blocked")) {
    return "The AI couldn't answer that one. Try rephrasing your message.";
  }
  if (msg.includes("failed to fetch") || msg.includes("network") || msg.includes("offline")) {
    return "Network problem. Check your internet connection and try again.";
  }
  return "The AI service had a problem. Please try again in a moment.";
}
