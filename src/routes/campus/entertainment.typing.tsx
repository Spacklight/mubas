import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Keyboard, Trophy, Zap } from "lucide-react";
import { btn, btnGhost } from "@/components/ui";

export const Route = createFileRoute("/campus/entertainment/typing")({
  head: () => ({ meta: [{ title: "Typing Speed Rush — Zapa MUBAS" }] }),
  component: TypingGame,
});

const TEXTS = [
  "The journey to typing excellence is typed one key at a time.",
  "MUBAS students learn faster when they practice every day.",
  "Campus life is better when we help each other succeed.",
  "Hard work and focus will always open new doors of opportunity.",
  "Coding is like typing with purpose and logic combined together.",
];

type Mode = "easy" | "standard" | "sprint";

const MODE_SEC: Record<Mode, number> = { easy: 60, standard: 25, sprint: 10 };

function TypingGame() {
  const [mode, setMode] = useState<Mode>("standard");
  const [lang, setLang] = useState("English");
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const [text] = useState(() => TEXTS[Math.floor(Math.random() * TEXTS.length)]!);
  const [typed, setTyped] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(MODE_SEC.standard);
  const [bestWpm] = useState(35);
  const [bestAcc] = useState(44);
  const inputRef = useRef<HTMLInputElement>(null);
  const startRef = useRef<number>(0);

  const duration = MODE_SEC[mode];

  useEffect(() => {
    if (!playing || finished) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setFinished(true);
          setPlaying(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [playing, finished]);

  const correctChars = useMemo(() => {
    let n = 0;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] === text[i]) n++;
    }
    return n;
  }, [typed, text]);

  const accuracy = typed.length ? Math.round((correctChars / typed.length) * 1000) / 10 : 100;
  const elapsed = Math.max(1, duration - secondsLeft);
  const wpm = Math.round((correctChars / 5 / elapsed) * 60);

  function start() {
    setTyped("");
    setSecondsLeft(duration);
    setFinished(false);
    setPlaying(true);
    startRef.current = Date.now();
    setTimeout(() => inputRef.current?.focus(), 50);
  }

  return (
    <div className="mx-auto max-w-lg pb-10">
      <div className="mb-4 flex items-center gap-2">
        <Link to="/campus/entertainment" className="grid size-10 place-items-center rounded-full hover:bg-sand-soft">
          <ArrowLeft className="size-5" />
        </Link>
        <h1 className="font-display text-xl font-bold">Typing Speed Rush</h1>
      </div>

      {!playing && !finished ? (
        <div className="grid gap-5">
          <div className="panel p-5 text-center">
            <p className="mb-4 text-sm italic text-muted">
              &ldquo;The journey to typing excellence is typed one key at a time.&rdquo;
            </p>
            <div className="mb-1 flex items-center justify-center gap-2 text-sm font-semibold text-muted">
              <Trophy className="size-4 text-amber-500" /> Your Best Score
            </div>
            <div className="flex justify-center gap-8">
              <div>
                <p className="text-3xl font-bold text-denim-deep">{bestWpm}</p>
                <p className="text-xs text-muted">WPM</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-denim-deep">{bestAcc}%</p>
                <p className="text-xs text-muted">Accuracy</p>
              </div>
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold">Typing Language</p>
            <div className="flex flex-wrap gap-2">
              {["English", "Deutsch", "Español", "Français"].map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
                    lang === l ? "bg-denim text-on-denim" : "bg-sand-soft text-muted"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold">Select Game Mode</p>
            <div className="grid gap-2 sm:grid-cols-3">
              {(
                [
                  { id: "easy" as Mode, label: "Easy", desc: "60 seconds at your own pace", sec: "60s" },
                  { id: "standard" as Mode, label: "Standard", desc: "25 seconds to push limits", sec: "25s" },
                  { id: "sprint" as Mode, label: "Sprint", desc: "10 seconds of intense focus", sec: "10s" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`rounded-xl border p-3 text-left transition ${
                    mode === m.id ? "border-denim bg-denim-soft" : "border-line bg-card"
                  }`}
                >
                  <p className="font-semibold">{m.label}</p>
                  <p className="text-xs text-muted">{m.desc}</p>
                  <p className="mt-1 text-xs font-bold text-denim-deep">{m.sec}</p>
                </button>
              ))}
            </div>
          </div>

          <button type="button" className={`${btn} w-full py-3 text-base`} onClick={start}>
            Start
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-denim-soft px-3 py-1 text-sm font-bold text-denim-deep">
              {secondsLeft}s
            </span>
            <span className="text-sm text-muted">
              {wpm} WPM · {accuracy}%
            </span>
          </div>

          <div className="panel p-4">
            <p className="mb-3 font-mono text-lg leading-relaxed">
              {text.split("").map((ch, i) => {
                let cls = "text-muted";
                if (i < typed.length) {
                  cls = typed[i] === ch ? "text-emerald-600" : "bg-red-200 text-red-700";
                } else if (i === typed.length) {
                  cls = "border-b-2 border-denim text-ink";
                }
                return (
                  <span key={i} className={cls}>
                    {ch}
                  </span>
                );
              })}
            </p>
            <input
              ref={inputRef}
              className="w-full rounded-xl border border-line bg-sand-soft px-3 py-3 font-mono outline-none focus:border-denim"
              value={typed}
              onChange={(e) => {
                if (!playing) return;
                setTyped(e.target.value.slice(0, text.length));
                if (e.target.value.length >= text.length) {
                  setFinished(true);
                  setPlaying(false);
                }
              }}
              disabled={finished}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder={playing ? "Start typing..." : ""}
            />
          </div>

          {finished && (
            <div className="panel grid gap-3 p-5 text-center">
              <Zap className="mx-auto size-10 text-amber-500" />
              <h2 className="font-display text-xl font-bold">Time&apos;s up!</h2>
              <div className="flex justify-center gap-8">
                <div>
                  <p className="text-3xl font-bold text-denim-deep">{wpm}</p>
                  <p className="text-xs text-muted">WPM</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-denim-deep">{accuracy}%</p>
                  <p className="text-xs text-muted">Accuracy</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button type="button" className={`${btn} flex-1`} onClick={start}>
                  Play again
                </button>
                <Link to="/campus/entertainment" className={`${btnGhost} flex-1 text-center`}>
                  Back
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
