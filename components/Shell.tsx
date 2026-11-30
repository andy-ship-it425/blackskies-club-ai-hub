import Link from "next/link";
import { MODEL, aiMode } from "@/lib/ai/client";
import { PUBLIC_DEMO } from "@/lib/store";
import { NavLinks } from "./NavLinks";

function Mark() {
  // A small constellation: separate tools joined into one path.
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
      <path d="M6 24 L14 10 L22 19 L29 7" fill="none" stroke="#5b6fa8" strokeWidth="1.2" />
      <circle cx="6" cy="24" r="2.2" fill="#fff" />
      <circle cx="14" cy="10" r="2.2" fill="#fff" />
      <circle cx="22" cy="19" r="2.2" fill="#fff" />
      <circle cx="29" cy="7" r="3" fill="#f2b544" />
    </svg>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const mode = aiMode();
  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[264px_1fr]">
      <aside className="bg-night text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="flex items-center justify-between px-5 py-4 lg:block lg:px-6 lg:pt-7 lg:pb-6">
          <Link href="/" className="flex items-center gap-3">
            <Mark />
            <span>
              <span className="display block text-[19px] leading-tight">Blackskies AI Hub</span>
              <span className="block text-[12.5px] text-[#a9b4d4]">Blackskies Investments</span>
            </span>
          </Link>
        </div>

        <NavLinks />

        <div className="hidden px-4 pb-5 lg:mt-auto lg:block">
          {mode === "live" ? (
            <div className="rounded-xl border border-white/10 bg-white/5 p-3.5 text-[13px]">
              <p className="flex items-center gap-2 font-semibold">
                <span className="h-2 w-2 rounded-full bg-[#3ddbb0]" /> Live AI
              </p>
              <p className="mt-1 text-[#a9b4d4]">AI features call {MODEL}.</p>
            </div>
          ) : (
            <div className="rounded-xl border border-dawn/30 bg-dawn/10 p-3.5 text-[13px]">
              <p className="flex items-center gap-2 font-semibold text-dawn">
                <span className="h-2 w-2 rounded-full bg-dawn" /> Demo Mode
              </p>
              <p className="mt-1 text-[#d6dcef]">
                No API key is set, so AI features run on rules and are labeled as simulated.
              </p>
            </div>
          )}
          <p className="mt-3 px-1 text-[12px] leading-snug text-[#8490b5]">
            Sample data: the member-built tools and their developers are illustrative.
            {PUBLIC_DEMO ? " Public demo: anything you submit is visible to other visitors." : ""}
          </p>
        </div>
      </aside>

      <div className="min-w-0">
        {mode === "demo" && (
          <p className="border-b border-dawn/40 bg-sim-50 px-5 py-2 text-[13px] text-sim lg:hidden">
            Demo Mode: AI features run on rules and are labeled as simulated.
          </p>
        )}
        <main className="mx-auto w-full max-w-[1120px] px-5 py-8 sm:px-8 lg:px-12 lg:py-12">{children}</main>
      </div>
    </div>
  );
}
