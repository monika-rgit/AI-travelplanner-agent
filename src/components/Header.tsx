/**
 * Top navigation header following a clean three-zone layout:
 * 1. Wordmark (single line)
 * 2. Concise navigation links
 * 3. Single primary action button
 * Hidden automatically when printing a generated travel plan.
 */

interface HeaderProps {
  onPlanClick: () => void;
}

export function Header({ onPlanClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm print:hidden">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
        {/* Zone 1: Single-line brand title */}
        <a
          href="#top"
          className="font-display text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f4c4c]"
        >
          AI Travel Planner Agent
        </a>

        {/* Zone 2: Clean text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <a
            href="#planner"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 hover:underline underline-offset-4"
          >
            Planner
          </a>
          <a
            href="#sample-trips"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 hover:underline underline-offset-4"
          >
            Sample Trips
          </a>
          <a
            href="#how-it-works"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 hover:underline underline-offset-4"
          >
            How It Works
          </a>
        </nav>

        {/* Zone 3: Primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onPlanClick}
            className="rounded-lg bg-[#0f4c4c] px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#0a3838] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f4c4c]"
          >
            Plan a Trip
          </button>
        </div>
      </div>
    </header>
  );
}
