import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Brain,
  Calculator,
  Gamepad2,
  Trophy,
  Zap,
  Keyboard,
  SpellCheck,
  Puzzle,
  Crown,
  Flame,
  Star,
  ChevronRight,
} from "lucide-react";
import { useCampus } from "@/components/campus-state";
import { PageTitle, btn, btnGhost } from "@/components/ui";
import { Avatar } from "@/components/page-kit";

export const Route = createFileRoute("/campus/entertainment")({
  head: () => ({ meta: [{ title: "Zapa Entertainment — Zapa MUBAS" }] }),
  component: Entertainment,
});

const GAMES = [
  {
    id: "math",
    title: "Math Challenge",
    desc: "Quick arithmetic under pressure",
    icon: Calculator,
    color: "from-blue-500 to-cyan-500",
    path: "/campus/entertainment/math",
  },
  {
    id: "quiz",
    title: "Quiz Competition",
    desc: "Campus & general knowledge",
    icon: Brain,
    color: "from-violet-500 to-purple-600",
    path: "/campus/entertainment/quiz",
  },
  {
    id: "spell",
    title: "SpellBee",
    desc: "Spell correctly, climb the ranks",
    icon: SpellCheck,
    color: "from-emerald-500 to-teal-500",
    path: "/campus/entertainment/spell",
  },
  {
    id: "typing",
    title: "Typing Speed Rush",
    desc: "How fast and accurate are you?",
    icon: Keyboard,
    color: "from-orange-500 to-amber-500",
    path: "/campus/entertainment/typing",
  },
  {
    id: "word",
    title: "Word Puzzle",
    desc: "Find the hidden words",
    icon: Puzzle,
    color: "from-pink-500 to-rose-500",
    path: "/campus/entertainment/word",
  },
  {
    id: "brain",
    title: "Brain Teaser",
    desc: "Logic puzzles for sharp minds",
    icon: Flame,
    color: "from-red-500 to-orange-600",
    path: "/campus/entertainment/brain",
  },
];

const DEMO_CHAMPIONS = [
  { name: "Denzel Pro", title: "Mathematics Champion", score: "98.7%", rank: 1 },
  { name: "Queen Maths", title: "Quiz Champion", score: "97.9%", rank: 2 },
  { name: "Smart Kelvin", title: "Spelling Champ", score: "96.5%", rank: 3 },
  { name: "Mizizi Bae", title: "Games Champ", score: "95.8%", rank: 4 },
  { name: "Tech Prince", title: "Math Master", score: "94.7%", rank: 5 },
];

function Entertainment() {
  const { profile } = useCampus();
  const [tab, setTab] = useState<"home" | "games" | "leaders">("home");

  return (
    <div className="mx-auto max-w-5xl pb-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight md:text-3xl">
            <span className="inline-flex items-center gap-2">
              <Gamepad2 className="size-7 text-denim" />
              Zapa Entertainment
            </span>
          </h1>
          <p className="text-sm text-muted">Play · Learn · Compete · MUBAS</p>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-denim-soft px-3 py-1.5 text-sm font-semibold text-denim-deep">
          <Trophy className="size-4" />
          <span>12.5K</span>
          <span className="text-muted">Points</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-5 flex gap-1 overflow-x-auto rounded-xl bg-sand-soft p-1">
        {(
          [
            { id: "home", label: "Home" },
            { id: "games", label: "Games" },
            { id: "leaders", label: "Leaders" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`min-h-10 flex-1 rounded-lg px-3 text-sm font-semibold transition ${
              tab === t.id ? "bg-card text-denim-deep shadow-sm" : "text-muted hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "home" && (
        <>
          {/* Championship banner */}
          <section className="relative mb-5 overflow-hidden rounded-2xl bg-gradient-to-r from-navy via-denim to-denim-deep p-5 text-on-denim shadow-lg">
            <div className="relative z-10 max-w-md">
              <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sand">
                <Trophy className="size-4" /> Zapa Championship
              </div>
              <h2 className="font-display text-xl font-bold leading-tight md:text-2xl">
                MUBAS Grand Games 2026
              </h2>
              <p className="mt-1 text-sm text-on-denim/80">Are you ready to compete?</p>
              <button type="button" className="mt-4 inline-flex items-center gap-1 rounded-full bg-sand px-4 py-2 text-sm font-bold text-navy">
                Join Now <ChevronRight className="size-4" />
              </button>
            </div>
            <div className="pointer-events-none absolute -right-6 -top-6 size-40 rounded-full bg-white/10 blur-2xl" />
          </section>

          {/* Top champions */}
          <section className="mb-6">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-semibold">
                <Flame className="size-4 text-orange-500" /> Top 10 Champions
              </h3>
              <button type="button" className="text-xs font-semibold text-denim-deep" onClick={() => setTab("leaders")}>
                View All →
              </button>
            </div>
            <div className="hide-scrollbar flex gap-3 overflow-x-auto pb-1">
              {DEMO_CHAMPIONS.map((c) => (
                <div key={c.rank} className="panel flex min-w-[9.5rem] flex-col items-center gap-1.5 p-3 text-center">
                  <div className="relative">
                    <Avatar name={c.name} size="size-12" />
                    <span className="absolute -left-1 -top-1 grid size-5 place-items-center rounded-full bg-amber-400 text-[10px] font-bold text-navy">
                      {c.rank}
                    </span>
                  </div>
                  <p className="truncate text-sm font-semibold">{c.name}</p>
                  <p className="text-[11px] text-muted">{c.title}</p>
                  <p className="text-xs font-bold text-denim-deep">{c.score}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Popular games */}
          <section className="mb-6">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-semibold">Popular Games</h3>
              <button type="button" className="text-xs font-semibold text-denim-deep" onClick={() => setTab("games")}>
                See All →
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {GAMES.slice(0, 6).map((g) => {
                const Icon = g.icon;
                return (
                  <Link
                    key={g.id}
                    to={g.path}
                    className="panel group flex flex-col items-start gap-2 p-3 transition hover:border-denim"
                  >
                    <span className={`grid size-10 place-items-center rounded-xl bg-gradient-to-br ${g.color} text-white shadow`}>
                      <Icon className="size-5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold leading-tight">{g.title}</p>
                      <p className="text-[11px] text-muted">{g.desc}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Your stats teaser */}
          <section className="panel grid gap-3 p-4 sm:grid-cols-3">
            <div className="text-center">
              <p className="text-2xl font-bold text-denim-deep">47</p>
              <p className="text-xs text-muted">Games Played</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-denim-deep">12,540</p>
              <p className="text-xs text-muted">Total Points</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-denim-deep">#23</p>
              <p className="text-xs text-muted">Your Rank</p>
            </div>
          </section>
        </>
      )}

      {tab === "games" && (
        <div className="grid gap-3 sm:grid-cols-2">
          {GAMES.map((g) => {
            const Icon = g.icon;
            return (
              <Link
                key={g.id}
                to={g.path}
                className="panel flex items-center gap-4 p-4 transition hover:border-denim"
              >
                <span className={`grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${g.color} text-white shadow-md`}>
                  <Icon className="size-7" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{g.title}</p>
                  <p className="text-sm text-muted">{g.desc}</p>
                </div>
                <ChevronRight className="size-5 shrink-0 text-muted" />
              </Link>
            );
          })}
        </div>
      )}

      {tab === "leaders" && (
        <div className="panel overflow-hidden">
          <div className="border-b border-line bg-sand-soft px-4 py-3">
            <h3 className="flex items-center gap-2 font-semibold">
              <Crown className="size-4 text-amber-500" /> Leaderboard
            </h3>
          </div>
          <ul className="divide-y divide-line">
            {DEMO_CHAMPIONS.map((c) => (
              <li key={c.rank} className="flex items-center gap-3 px-4 py-3">
                <span className="grid size-7 place-items-center rounded-full bg-denim-soft text-xs font-bold text-denim-deep">
                  {c.rank}
                </span>
                <Avatar name={c.name} size="size-9" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{c.name}</p>
                  <p className="text-xs text-muted">{c.title}</p>
                </div>
                <span className="font-bold text-denim-deep">{c.score}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
