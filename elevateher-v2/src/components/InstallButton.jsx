import { useSyncExternalStore } from "react";
import { getInstallPrompt, promptInstall, subscribeInstall } from "../utils/pwa";

// Shows an "Install app" button only when the browser says the app can be installed.
export default function InstallButton({ className = "" }) {
  const canInstall = useSyncExternalStore(subscribeInstall, getInstallPrompt, () => null);
  if (!canInstall) return null;
  return (
    <button
      onClick={promptInstall}
      className={`rounded-full border border-amber/60 text-amber px-4 py-1.5 text-sm font-semibold hover:bg-amber hover:text-ink transition-colors ${className}`}
    >
      Install app
    </button>
  );
}
