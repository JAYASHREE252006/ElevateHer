import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, profile, profileError, loading, refreshProfile } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-ink/60">
        Loading...
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  // Logged in, but the profile couldn't be loaded (for example a network problem).
  if (profileError && !profile) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-ink/70 max-w-sm">
          We couldn't load your profile. Check your internet connection and try again.
        </p>
        <button
          onClick={refreshProfile}
          className="rounded-full bg-ink text-paper font-semibold px-6 py-2.5 text-sm hover:bg-teal transition-colors"
        >
          Try again
        </button>
      </div>
    );
  }

  return children;
}
