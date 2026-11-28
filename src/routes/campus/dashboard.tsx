import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Bell,
  Camera,
  Clapperboard,
  Heart,
  Image as ImageIcon,
  MessageCircle,
  Pencil,
  Radio,
  Share2,
  TrendingUp,
  Users,
  Eye,
  ThumbsUp,
  Clock,
  ChevronRight,
  Star,
} from "lucide-react";
import { useCampus } from "@/components/campus-state";
import { AvatarImg } from "@/components/page-kit";
import { btn, btnGhost } from "@/components/ui";

export const Route = createFileRoute("/campus/dashboard")({
  head: () => ({ meta: [{ title: "Creator Dashboard — Zapa MUBAS" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { profile } = useCampus();
  if (!profile) return null;

  const name = profile.fullName || "Creator";
  const handle = `@${(profile.fullName || "user").replace(/\s+/g, "")}`;

  return (
    <div className="mx-auto max-w-lg pb-8">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h1 className="font-display text-xl font-bold">
          <span className="text-denim">Zapa</span> Content
          <span className="ml-1 text-xs font-normal text-muted">MUBAS</span>
        </h1>
        <div className="flex items-center gap-2">
          <Link to="/campus/search" className="grid size-9 place-items-center rounded-full hover:bg-sand-soft">
            <span className="sr-only">Search</span>
            <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M11 18a7 7 0 100-14 7 7 0 000 14z" />
            </svg>
          </Link>
          <Link to="/campus/alerts" className="relative grid size-9 place-items-center rounded-full hover:bg-sand-soft">
            <Bell className="size-5" />
          </Link>
        </div>
      </div>

      {/* Profile card */}
      <section className="panel mb-4 p-4">
        <div className="flex items-start gap-3">
          <div className="relative">
            <AvatarImg name={name} src={profile.avatarData} size="size-16" />
            <span className="absolute bottom-0 right-0 grid size-6 place-items-center rounded-full bg-denim text-on-denim ring-2 ring-card">
              <Camera className="size-3" />
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h2 className="truncate font-bold">{name}</h2>
              <Star className="size-4 shrink-0 fill-amber-400 text-amber-400" />
            </div>
            <p className="text-sm text-muted">{handle}</p>
            <p className="mt-0.5 text-xs text-muted">
              {profile.programmeName || "MUBAS Student"} · Dream Big 💯
            </p>
          </div>
          <Link to="/campus/me" className={`${btnGhost} shrink-0 gap-1 px-2.5 py-1 text-xs`}>
            <Pencil className="size-3.5" /> Edit
          </Link>
        </div>

        {/* Stats row */}
        <div className="mt-4 grid grid-cols-4 gap-2">
          {[
            { icon: Users, value: "2.5K", label: "Followers" },
            { icon: Heart, value: "48.7K", label: "Likes" },
            { icon: MessageCircle, value: "1.2K", label: "Comments" },
            { icon: Share2, value: "312", label: "Shares" },
          ].map((s) => (
            <div key={s.label} className="rounded-xl bg-sand-soft py-2 text-center">
              <s.icon className="mx-auto mb-0.5 size-4 text-denim" />
              <p className="text-sm font-bold">{s.value}</p>
              <p className="text-[10px] text-muted">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Top creator banner */}
      <section className="mb-4 flex items-center gap-3 rounded-2xl bg-gradient-to-r from-violet-600 to-denim p-3.5 text-white">
        <span className="grid size-10 place-items-center rounded-full bg-white/20">
          <Star className="size-5 fill-amber-300 text-amber-300" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold">You&apos;re a top creator!</p>
          <p className="text-xs text-white/80">Your content is trending at MUBAS 🔥</p>
        </div>
        <button type="button" className="shrink-0 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-denim-deep">
          View Insights →
        </button>
      </section>

      {/* Create actions */}
      <section className="mb-5 grid grid-cols-4 gap-2">
        {[
          { icon: Clapperboard, label: "Create Reel", color: "bg-rose-500" },
          { icon: ImageIcon, label: "Create Post", color: "bg-violet-500" },
          { icon: Camera, label: "Upload Media", color: "bg-emerald-500" },
          { icon: Radio, label: "Go Live", color: "bg-orange-500" },
        ].map((a) => (
          <button
            key={a.label}
            type="button"
            onClick={() => window.dispatchEvent(new Event("zapa:open-create"))}
            className="panel flex flex-col items-center gap-1.5 p-3 text-center transition hover:border-denim"
          >
            <span className={`grid size-10 place-items-center rounded-xl ${a.color} text-white`}>
              <a.icon className="size-5" />
            </span>
            <span className="text-[11px] font-semibold leading-tight">{a.label}</span>
          </button>
        ))}
      </section>

      {/* Performance */}
      <section className="panel mb-5 p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <TrendingUp className="size-4 text-denim" /> Your Performance
          </h3>
          <span className="text-xs text-muted">Last 28 days ▾</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { icon: Eye, value: "243.8K", label: "Video Views", delta: "+62%" },
            { icon: Users, value: "12.6K", label: "Reach", delta: "+48%" },
            { icon: ThumbsUp, value: "8.9K", label: "Engagement", delta: "+55%" },
            { icon: Clock, value: "87.3h", label: "Watch Time", delta: "+70%" },
          ].map((s) => (
            <div key={s.label} className="rounded-xl bg-sand-soft p-2.5 text-center">
              <s.icon className="mx-auto mb-1 size-4 text-denim" />
              <p className="text-sm font-bold">{s.value}</p>
              <p className="text-[10px] text-muted">{s.label}</p>
              <p className="text-[10px] font-semibold text-emerald-600">{s.delta}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Recent activity */}
      <section className="panel mb-5 overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <Bell className="size-4" /> Recent Activity
          </h3>
          <button type="button" className="text-xs font-semibold text-denim-deep">
            See all →
          </button>
        </div>
        <ul className="divide-y divide-line">
          {[
            { text: "Chisomo Banda started following you", time: "2m ago", action: "Follow Back" },
            { text: "Your video got 1.2K likes", time: "5m ago" },
            { text: 'Someone commented: "🔥 Good video!"', time: "8m ago" },
            { text: "Your post was shared 87 times", time: "12m ago" },
          ].map((a, i) => (
            <li key={i} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm">{a.text}</p>
                <p className="text-[11px] text-muted">{a.time}</p>
              </div>
              {a.action ? (
                <button type="button" className={`${btn} px-2.5 py-1 text-xs`}>
                  {a.action}
                </button>
              ) : (
                <ChevronRight className="size-4 shrink-0 text-muted" />
              )}
            </li>
          ))}
        </ul>
      </section>

      {/* Your content teaser */}
      <section>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold">Your Content</h3>
          <Link to="/campus/reels" className="text-xs font-semibold text-denim-deep">
            See all →
          </Link>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {[243, 125, 98, 76].map((views, i) => (
            <Link
              key={i}
              to="/campus/reels"
              className="relative aspect-[9/14] overflow-hidden rounded-lg bg-navy/20"
            >
              <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/60 to-transparent p-1.5">
                <span className="flex items-center gap-0.5 text-[10px] font-bold text-white">
                  <Eye className="size-3" /> {views}K
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
