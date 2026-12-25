import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Field, readableError } from "./Login";

const tracks = [
  "Software Engineering",
  "Data Science",
  "Electrical Engineering",
  "Biotechnology",
  "General STEM",
];

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [track, setTrack] = useState(tracks[0]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await signup(name, email, password, track);
      navigate("/dashboard");
    } catch (err) {
      setError(readableError(err.code));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-2xl font-semibold mb-2">Create your account</h1>
        <p className="text-ink/60 mb-8">One profile across all five pillars.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Full name" value={name} onChange={setName} required />
          <Field label="Email" type="email" value={email} onChange={setEmail} required />
          <Field
            label="Password"
            type="password"
            value={password}
            onChange={setPassword}
            required
            hint="At least 6 characters"
          />
          <label className="block">
            <span className="text-sm font-medium text-ink/80">STEM track</span>
            <select
              value={track}
              onChange={(e) => setTrack(e.target.value)}
              className="mt-1 w-full rounded-lg border border-ink/15 px-4 py-2.5 focus:border-teal outline-none bg-white"
            >
              {tracks.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-amber text-ink font-semibold py-3 hover:bg-amber-soft transition-colors disabled:opacity-50"
          >
            {submitting ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="text-sm text-ink/60 mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-teal font-semibold">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
