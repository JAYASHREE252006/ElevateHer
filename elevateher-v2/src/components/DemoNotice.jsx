// A small honest label for pages that show sample (not real) data.
export default function DemoNotice({ children }) {
  return (
    <p className="rounded-lg border border-amber/40 bg-amber/10 text-ink/80 text-sm px-4 py-3 mb-8 max-w-2xl">
      <span className="font-semibold">Demo content. </span>
      {children}
    </p>
  );
}
