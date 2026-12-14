import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { APP_STAGE, APP_VERSION } from "@/lib/version";
import { DEMO_BOOKING_URL, DEMO_IS_EXTERNAL } from "@/lib/marketing/demoBooking";

// /landing shows the same page as the home page; tell search engines to index "/".
export const metadata: Metadata = {
  title: "CS Master: AI-marked mocks and exam practice for GCSE and A Level Computer Science",
  description:
    "AI marking of Computer Science mock papers that you approve, instant feedback for students, and insights that show who needs what. AQA, OCR and Edexcel, GCSE and A Level.",
  alternates: { canonical: "/" },
};

const supportUrl = "https://donate.stripe.com/8x24gAgim71A55E0Vg4Vy00";

const STEPS = [
  { n: "1", title: "Upload scripts", text: "Scan a class's mock papers and add your mark scheme." },
  { n: "2", title: "Approve marks", text: "AI marks every answer. You check and approve every mark." },
  { n: "3", title: "Release results", text: "Each student sees their grade against target and their marked script." },
  { n: "4", title: "Assign next steps", text: "The Action Centre shows who needs what. Assign a lesson or quiz in one click." },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="mx-auto max-w-7xl px-6 py-8">
        <nav className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <Link href="/" className="text-xl font-black">CS MASTER</Link>
          <div className="flex flex-wrap gap-5 text-sm font-bold text-slate-300">
            <Link href="/about" className="hover:text-white">About</Link>
            <Link href="/pricing" className="hover:text-white">Pricing</Link>
            <a href={supportUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">Support CS Master</a>
            <Link href="/login" className="hover:text-white">Login</Link>
          </div>
        </nav>

        {/* HERO */}
        <div className="grid items-center gap-12 py-16 lg:grid-cols-[1.05fr_1fr] lg:py-24">
          <div>
            <p className="mb-5 inline-flex w-fit flex-wrap gap-2 text-sm font-bold">
              <span className="rounded-full bg-blue-500/20 px-3 py-1 text-blue-200">AQA</span>
              <span className="rounded-full bg-orange-500/20 px-3 py-1 text-orange-200">OCR</span>
              <span className="rounded-full bg-violet-500/20 px-3 py-1 text-violet-200">Edexcel</span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-slate-200">GCSE &amp; A Level</span>
            </p>
            <h1 className="text-4xl font-extrabold tracking-tight md:text-6xl">
              Mark Computer Science mocks in hours,{" "}
              <span className="bg-gradient-to-r from-blue-400 via-orange-400 to-violet-400 bg-clip-text text-transparent">not weekends.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
              AI marks every script against your mark scheme and you approve every mark. Students get instant feedback, their grade against
              target and exactly what to revise next.
            </p>

            <div className="mt-9 grid gap-3 sm:grid-cols-2">
              <Link href="/teacher-access" className="rounded-2xl bg-blue-600 px-6 py-4 text-center transition hover:bg-blue-700">
                <span className="block text-lg font-black">Start school trial</span>
                <span className="block text-sm font-semibold text-blue-100">Teachers · 14 days, no payment card</span>
              </Link>
              <Link href="/register" className="rounded-2xl bg-orange-500 px-6 py-4 text-center transition hover:bg-orange-600">
                <span className="block text-lg font-black">Start revising free</span>
                <span className="block text-sm font-semibold text-orange-50">Students · free account</span>
              </Link>
            </div>
            <p className="mt-4 text-sm text-slate-400">
              Head of department?{" "}
              <DemoLink className="font-bold text-blue-300 underline-offset-4 hover:underline">Book a 15-minute demo</DemoLink>
            </p>
          </div>

          <div className="overflow-hidden rounded-3xl border border-white/10 bg-black shadow-2xl shadow-blue-900/40">
            <video
              className="aspect-video w-full"
              src="/media/csmaster-promo.mp4"
              poster="/media/csmaster-promo-poster.jpg"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-label="CS Master in 40 seconds: exam boards, units, instant feedback, AI marking, insights and the Action Centre"
            />
          </div>
        </div>

        {/* PRIVACY FOR SCHOOLS */}
        <div className="flex flex-col gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-5 md:flex-row md:items-center md:justify-between">
          <p className="text-sm leading-6 text-emerald-50">
            <strong className="text-emerald-200">Built for school data protection.</strong> Mock marking uses anonymous candidate codes only:
            student names are never sent to the AI. Results reach students only when you release them. Data is processed under UK GDPR.
          </p>
          <Link href="/privacy" className="shrink-0 text-sm font-black text-emerald-200 underline-offset-4 hover:underline">Privacy notice →</Link>
        </div>

        {/* HOW IT WORKS */}
        <section className="py-20" aria-labelledby="how-it-works">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-300">For teachers</p>
          <h2 id="how-it-works" className="mt-2 text-3xl font-black md:text-4xl">How it works</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-4">
            {STEPS.map((step, index) => (
              <li key={step.n} className="relative rounded-2xl bg-white/[0.07] p-6">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-blue-600 text-lg font-black">{step.n}</span>
                <h3 className="mt-4 text-lg font-black">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-300">{step.text}</p>
                {index < STEPS.length - 1 && (
                  <span aria-hidden className="absolute -right-3 top-1/2 hidden -translate-y-1/2 text-2xl text-slate-500 md:block">→</span>
                )}
              </li>
            ))}
          </ol>
        </section>

        {/* FOR STUDENTS / FOR TEACHERS */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-orange-400/30 bg-orange-500/10 p-8">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-orange-300">For students</p>
            <h2 className="mt-2 text-2xl font-black">Know what earns the marks.</h2>
            <ul className="mt-5 space-y-3 text-slate-200">
              <li>✓ Exam-style questions for every unit of your specification</li>
              <li>✓ Instant AI feedback using real mark-scheme points</li>
              <li>✓ Lessons, quizzes, programming practice and revision plans</li>
              <li>✓ Your mock results, weak topics and next steps in one place</li>
            </ul>
            <Link href="/register" className="mt-7 inline-block rounded-xl bg-orange-500 px-6 py-3 font-black hover:bg-orange-600">Start revising free</Link>
          </div>
          <div className="rounded-3xl border border-blue-400/30 bg-blue-500/10 p-8">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-300">For teachers</p>
            <h2 className="mt-2 text-2xl font-black">Data that tells you what to do next.</h2>
            <ul className="mt-5 space-y-3 text-slate-200">
              <li>✓ AI mock marking with marks written on every script</li>
              <li>✓ Question-level analysis and printable feedback</li>
              <li>✓ Working grade vs target from quizzes and mocks</li>
              <li>✓ Action Centre and interventions for every class</li>
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/teacher-access" className="rounded-xl bg-blue-600 px-6 py-3 font-black hover:bg-blue-700">Start school trial</Link>
              <DemoLink className="rounded-xl border border-white/25 px-6 py-3 font-black hover:bg-white/10">Book a demo</DemoLink>
            </div>
          </div>
        </div>

        <div className="mt-20 rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-600 p-8 md:p-12">
          <h2 className="text-3xl font-bold">Built by a Computer Science teacher, for Computer Science teachers.</h2>
          <p className="mt-4 max-w-3xl text-blue-100">
            CS Master brings student learning and teacher workflows together, with exam-board-aware pathways for AQA, OCR and Edexcel.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/pricing" className="rounded-xl bg-white px-6 py-3 font-black text-indigo-700">View pricing</Link>
            <Link href="/about" className="rounded-xl border border-white/30 px-6 py-3 font-black text-white">About CS Master</Link>
          </div>
        </div>

        <footer className="mt-16 border-t border-white/10 py-8 text-sm text-slate-400">
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/about" className="hover:text-white">About</Link><Link href="/pricing" className="hover:text-white">Pricing</Link><Link href="/privacy" className="hover:text-white">Privacy</Link><Link href="/terms" className="hover:text-white">Terms</Link><Link href="/contact" className="hover:text-white">Contact</Link>
            <a href={supportUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white">Support CS Master</a>
          </div>
          <p className="mt-4">CS Master — Computer Science Learning Platform</p>
          <p className="mt-1">Built by Master Teacher (Mr. Richards) · Version {APP_VERSION} {APP_STAGE}</p>
        </footer>
      </section>
    </main>
  );
}

function DemoLink({ className, children }: { className: string; children: ReactNode }) {
  return DEMO_IS_EXTERNAL ? (
    <a href={DEMO_BOOKING_URL} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>
  ) : (
    <Link href={DEMO_BOOKING_URL} className={className}>{children}</Link>
  );
}
