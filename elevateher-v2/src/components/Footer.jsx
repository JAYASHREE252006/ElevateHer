export default function Footer() {
  return (
    <footer className="bg-ink text-paper/60 border-t border-white/10 mt-24">
      <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col sm:flex-row justify-between gap-4 text-sm">
        <p className="font-display text-paper">
          Elevate<span className="text-amber">Her</span>
        </p>
        <p>Education · Financial Literacy · Mentorship · Skill Building · Career Growth</p>
        <p>&copy; {new Date().getFullYear()} ElevateHer. Built for women rising in STEM.</p>
      </div>
      <p className="max-w-6xl mx-auto px-6 pb-8 text-xs text-paper/40">
        Use it like an app: on Android open the browser menu and choose Install app. On iPhone tap Share, then Add to Home Screen.
      </p>
    </footer>
  );
}
