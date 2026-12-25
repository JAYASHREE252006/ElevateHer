import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import InstallButton from "./InstallButton";

const links = [
  { to: "/education", label: "Education" },
  { to: "/finance", label: "Finance" },
  { to: "/mentorship", label: "Mentorship" },
  { to: "/skills", label: "Skills" },
  { to: "/careers", label: "Careers" },
  { to: "/ai", label: "AI Hub" },
];

export default function Navbar() {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  async function handleLogout() {
    close();
    await logout();
    navigate("/");
  }

  const firstName = profile?.name?.split(" ")[0] || "Profile";

  return (
    <header className="sticky top-0 z-50 bg-ink text-paper border-b border-white/10">
      <nav className="max-w-6xl mx-auto flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4">
        <Link to="/" onClick={close} className="font-display text-lg font-semibold tracking-tight">
          Elevate<span className="text-amber">Her</span>
        </Link>

        {/* Desktop links */}
        {user && (
          <div className="hidden md:flex items-center gap-6 text-sm">
            {links.map((l) => (
              <Link key={l.to} to={l.to} className="hover:text-amber transition-colors">
                {l.label}
              </Link>
            ))}
          </div>
        )}

        <div className="flex items-center gap-3 text-sm">
          <InstallButton className="hidden md:inline-block" />
          {user ? (
            <>
              <Link to="/dashboard" className="hover:text-amber transition-colors hidden md:inline">
                Dashboard
              </Link>
              <Link to="/profile" className="hover:text-amber transition-colors hidden md:inline">
                {firstName}
              </Link>
              <button
                onClick={handleLogout}
                className="hidden md:inline-block rounded-full border border-white/20 px-4 py-1.5 hover:border-amber hover:text-amber transition-colors"
              >
                Log out
              </button>

              {/* Mobile menu button */}
              <button
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? "Close menu" : "Open menu"}
                className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-white/20"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  {open ? (
                    <path d="M6 6l12 12M18 6L6 18" />
                  ) : (
                    <path d="M4 7h16M4 12h16M4 17h16" />
                  )}
                </svg>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-amber transition-colors">
                Log in
              </Link>
              <Link
                to="/signup"
                className="rounded-full bg-amber text-ink font-semibold px-4 py-1.5 hover:bg-amber-soft transition-colors"
              >
                Join free
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Mobile menu panel */}
      {user && open && (
        <div id="mobile-menu" className="md:hidden border-t border-white/10 bg-ink px-4 pb-5">
          <p className="pt-4 pb-1 text-xs uppercase tracking-wide text-paper/40">Signed in as {firstName}</p>
          <ul>
            {[{ to: "/dashboard", label: "Dashboard" }, ...links, { to: "/profile", label: "Profile" }].map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  onClick={close}
                  className="block py-3 text-base border-b border-white/5 hover:text-amber"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <InstallButton className="mt-4 w-full" />
          <button
            onClick={handleLogout}
            className="mt-3 w-full rounded-full border border-white/20 py-2.5 text-sm hover:border-amber hover:text-amber transition-colors"
          >
            Log out
          </button>
        </div>
      )}
    </header>
  );
}
