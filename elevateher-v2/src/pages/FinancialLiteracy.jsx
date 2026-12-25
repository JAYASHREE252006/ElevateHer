import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { financeModules } from "../data/seedData";
import { setSavingsGoal } from "../utils/firestoreHelpers";
import { CURRENCIES, currencySymbol, formatMoney, formatMonths } from "../utils/finance";

export default function FinancialLiteracy() {
  const { user, profile, refreshProfile } = useAuth();
  const [openId, setOpenId] = useState(null);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <p className="text-amber font-semibold text-sm mb-1">Pillar 2</p>
      <h1 className="font-display text-3xl font-semibold mb-3">Financial Literacy</h1>
      <p className="text-ink/60 max-w-xl mb-2">
        Short, plain-language lessons on money, plus a calculator to plan your next savings goal.
      </p>
      <p className="text-xs text-ink/40 max-w-xl mb-10">
        General education only, not personal financial advice. Tax rules and products differ by country.
      </p>

      <div className="grid lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 grid sm:grid-cols-2 gap-5 content-start">
          {financeModules.map((m) => {
            const open = openId === m.id;
            return (
              <div key={m.id} className="rounded-2xl border border-ink/10 bg-white p-6">
                <span className="text-xs font-mono-nums text-ink/40">{m.minutes} min read</span>
                <h3 className="font-display text-lg font-semibold mt-2 mb-2">{m.title}</h3>
                <p className="text-ink/60 text-sm">{m.summary}</p>
                <button
                  onClick={() => setOpenId(open ? null : m.id)}
                  aria-expanded={open}
                  className="mt-4 text-sm font-semibold text-teal hover:text-ink transition-colors"
                >
                  {open ? "Hide lesson" : "Read lesson"}
                </button>
                {open && (
                  <ul className="mt-4 space-y-2 text-sm text-ink/70 list-disc pl-5">
                    {m.points.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>

        <SavingsCalculator user={user} profile={profile} refreshProfile={refreshProfile} />
      </div>
    </div>
  );
}

function SavingsCalculator({ user, profile, refreshProfile }) {
  const saved = profile?.savingsGoal;
  const [goalName, setGoalName] = useState(saved?.name || "");
  const [currency, setCurrency] = useState(saved?.currency || "USD");
  const [target, setTarget] = useState(saved?.target || 5000);
  const [monthly, setMonthly] = useState(saved?.monthly || 200);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const sym = currencySymbol(currency);
  const t = Number(target);
  const m = Number(monthly);
  const monthsNeeded = t > 0 && m > 0 ? Math.ceil(t / m) : 0;

  async function handleSave() {
    if (!user) return;
    setSaving(true);
    setMessage("");
    try {
      await setSavingsGoal(user.uid, { name: goalName, target: t, monthly: m, currency });
      await refreshProfile();
      setMessage("Goal saved to your profile.");
    } catch (err) {
      console.error(err);
      setMessage("Couldn't save. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const field =
    "mt-1 w-full rounded-lg bg-white/10 border border-white/15 px-3 py-2 text-sm outline-none focus:border-amber";

  return (
    <div className="rounded-2xl bg-ink text-paper p-6 h-fit lg:sticky lg:top-24">
      <h3 className="font-display text-lg font-semibold mb-1">Savings goal calculator</h3>
      <p className="text-paper/60 text-sm mb-5">See how long it will take to reach your target.</p>

      <label className="block mb-4">
        <span className="text-xs text-paper/60">Goal name</span>
        <input
          value={goalName}
          onChange={(e) => setGoalName(e.target.value)}
          placeholder="e.g. Emergency fund"
          className={field}
        />
      </label>

      <label className="block mb-4">
        <span className="text-xs text-paper/60">Currency</span>
        <select value={currency} onChange={(e) => setCurrency(e.target.value)} className={`${field} text-paper`}>
          {CURRENCIES.map((c) => (
            <option key={c.code} value={c.code} className="text-ink">
              {c.label}
            </option>
          ))}
        </select>
      </label>

      <label className="block mb-4">
        <span className="text-xs text-paper/60">Target amount ({sym})</span>
        <input type="number" min="0" inputMode="decimal" value={target} onChange={(e) => setTarget(e.target.value)} className={field} />
      </label>

      <label className="block mb-5">
        <span className="text-xs text-paper/60">Monthly contribution ({sym})</span>
        <input type="number" min="0" inputMode="decimal" value={monthly} onChange={(e) => setMonthly(e.target.value)} className={field} />
      </label>

      <div className="rounded-lg bg-white/10 p-4 mb-5">
        <p className="font-mono-nums text-2xl font-semibold text-amber">{formatMonths(monthsNeeded)}</p>
        <p className="text-xs text-paper/50 mt-1">to reach {formatMoney(t, currency)}</p>
      </div>

      {user ? (
        <>
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full rounded-full bg-amber text-ink font-semibold py-2.5 text-sm hover:bg-amber-soft transition-colors disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save this goal"}
          </button>
          {message && <p className="text-xs text-paper/70 mt-3 text-center">{message}</p>}
        </>
      ) : (
        <p className="text-xs text-paper/50 text-center">Log in to save this goal to your profile.</p>
      )}
    </div>
  );
}
