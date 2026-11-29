import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  ArrowLeft,
  Camera,
  FileText,
  Image as ImageIcon,
  MapPin,
  Mic,
  MoreVertical,
  Paperclip,
  Phone,
  Plus,
  Send,
  Trash2,
  Users,
  Video,
  FileArchive,
  Contact,
  Music,
  X,
  Download,
  Play,
  Pause,
} from "lucide-react";
import { createGroup, deleteMessage, getDiscover, getThread, leaveConversation, listConversations, sendMessage, setChatPresence } from "@/lib/campus/server";
import type { ChatMessage, ConversationCard } from "@/lib/campus/types";
import { ago } from "@/lib/campus/logic";
import { failureMessage } from "@/lib/campus/email-auth";
import { useCampus } from "@/components/campus-state";
import { Avatar, AvatarImg, LoadError, Skeleton, unwrap, useLoad } from "@/components/page-kit";
import { btn, btnGhost, ErrorNote, Field, input } from "@/components/ui";

export const Route = createFileRoute("/campus/messages")({
  validateSearch: (search: Record<string, unknown>) => {
    const raw = search.thread;
    const id = typeof raw === "number" ? raw : typeof raw === "string" && /^\d+$/.test(raw) ? Number(raw) : undefined;
    return { thread: id };
  },
  head: () => ({ meta: [{ title: "Messages — Zapa MUBAS" }] }),
  component: Messages,
});

function Messages() {
  const { thread } = Route.useSearch();
  const navigate = useNavigate();
  const { refresh } = useCampus();
  const list = useLoad(() => unwrap(listConversations()), []);
  const [creating, setCreating] = useState(false);
  const open = (id: number | undefined) => void navigate({ to: "/campus/messages", search: { thread: id } });

  return (
    <div className={`mx-auto grid max-w-5xl ${thread ? "md:grid-cols-[20rem_minmax(0,1fr)] md:gap-4" : ""}`}>
      <section className={`${thread ? "hidden md:block" : ""}`}>
        {!thread ? (
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight md:text-3xl">Chats</h1>
              <p className="text-xs text-muted">Friends and groups · swipe left to remove</p>
            </div>
            <button type="button" className={`${btn} gap-1.5 rounded-full px-3 py-2 text-sm`} onClick={() => setCreating((v) => !v)}>
              <Plus className="size-4" /> New group
            </button>
          </div>
        ) : (
          <div className="mb-3 flex items-center justify-between px-1">
            <h1 className="font-display text-xl font-bold">Messages</h1>
            <button type="button" className={btnGhost} onClick={() => setCreating((v) => !v)}>
              <Plus className="size-4" /> Group
            </button>
          </div>
        )}
        {creating ? (
          <NewGroup
            onDone={(id) => {
              setCreating(false);
              list.reload();
              open(id);
            }}
          />
        ) : null}
        {list.loading && !list.data ? (
          <Skeleton rows={5} />
        ) : list.error ? (
          <LoadError message={list.error} onRetry={list.reload} />
        ) : list.data && list.data.conversations.length ? (
          <ChatList
            items={list.data.conversations}
            activeId={thread}
            onOpen={open}
            onRemoved={() => {
              list.reload();
              refresh();
            }}
          />
        ) : (
          <div className="panel grid place-items-center gap-2 p-8 text-center">
            <Users className="size-10 text-muted" />
            <p className="font-semibold">No chats yet</p>
            <p className="text-sm text-muted">Open a classmate&apos;s profile and tap Message, or create a group.</p>
          </div>
        )}
      </section>
      <section className={thread ? "" : "hidden md:block"}>
        {thread ? (
          <Thread
            key={thread}
            id={thread}
            onBack={() => open(undefined)}
            onRead={() => {
              list.reload();
              refresh();
            }}
          />
        ) : (
          <div className="panel hidden h-72 place-items-center p-6 text-center text-muted md:grid">
            Pick a chat to start talking.
          </div>
        )}
      </section>
    </div>
  );
}

function ChatList({
  items,
  activeId,
  onOpen,
  onRemoved,
}: {
  items: ConversationCard[];
  activeId?: number;
  onOpen: (id: number | undefined) => void;
  onRemoved: () => void;
}) {
  const groups = items.filter((c) => c.kind === "group");
  const directs = items.filter((c) => c.kind === "direct");

  return (
    <div className="grid gap-5">
      {directs.length ? (
        <section>
          <h2 className="mb-2 px-1 text-xs font-bold uppercase tracking-wider text-muted">People</h2>
          <ul className="grid gap-2">
            {directs.map((c) => (
              <SwipeChatRow key={c.id} c={c} active={activeId === c.id} onOpen={() => onOpen(c.id)} onRemoved={onRemoved} />
            ))}
          </ul>
        </section>
      ) : null}
      {groups.length ? (
        <section>
          <h2 className="mb-2 px-1 text-xs font-bold uppercase tracking-wider text-muted">Groups</h2>
          <ul className="grid gap-2">
            {groups.map((c) => (
              <SwipeChatRow key={c.id} c={c} active={activeId === c.id} onOpen={() => onOpen(c.id)} onRemoved={onRemoved} />
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function SwipeChatRow({
  c,
  active,
  onOpen,
  onRemoved,
}: {
  c: ConversationCard;
  active: boolean;
  onOpen: () => void;
  onRemoved: () => void;
}) {
  const [offset, setOffset] = useState(0);
  const [busy, setBusy] = useState(false);
  const startX = useRef(0);
  const dragging = useRef(false);

  async function remove() {
    setBusy(true);
    try {
      await unwrap(leaveConversation({ data: { conversationId: c.id } }));
      toast.success(c.kind === "group" ? "Left group" : "Chat removed");
      onRemoved();
    } catch (reason) {
      toast.error(failureMessage(reason));
      setOffset(0);
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="relative overflow-hidden rounded-2xl">
      <div className="absolute inset-y-0 right-0 flex w-24 items-stretch">
        <button
          type="button"
          disabled={busy}
          onClick={() => void remove()}
          className="flex flex-1 flex-col items-center justify-center gap-1 bg-danger text-xs font-bold text-white"
        >
          <Trash2 className="size-5" />
          {c.kind === "group" ? "Leave" : "Delete"}
        </button>
      </div>
      <button
        type="button"
        onClick={() => {
          if (Math.abs(offset) > 8) return;
          onOpen();
        }}
        onTouchStart={(e) => {
          startX.current = e.touches[0]?.clientX ?? 0;
          dragging.current = true;
        }}
        onTouchMove={(e) => {
          if (!dragging.current) return;
          const x = e.touches[0]?.clientX ?? startX.current;
          const dx = Math.min(0, Math.max(-96, x - startX.current));
          setOffset(dx);
        }}
        onTouchEnd={() => {
          dragging.current = false;
          setOffset((cur) => (cur < -48 ? -96 : 0));
        }}
        onMouseDown={(e) => {
          startX.current = e.clientX;
          dragging.current = true;
        }}
        onMouseMove={(e) => {
          if (!dragging.current || e.buttons !== 1) return;
          const dx = Math.min(0, Math.max(-96, e.clientX - startX.current));
          setOffset(dx);
        }}
        onMouseUp={() => {
          dragging.current = false;
          setOffset((cur) => (cur < -48 ? -96 : 0));
        }}
        onMouseLeave={() => {
          if (dragging.current) {
            dragging.current = false;
            setOffset((cur) => (cur < -48 ? -96 : 0));
          }
        }}
        className={`relative z-10 flex w-full items-center gap-3 border border-line bg-card p-3 text-left shadow-sm transition ${
          active ? "border-denim ring-2 ring-denim/30" : ""
        }`}
        style={{ transform: `translateX(${offset}px)`, transition: dragging.current ? "none" : "transform 0.2s ease" }}
      >
        <div className="relative shrink-0">
          {c.kind === "group" ? (
            <span className="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-denim to-navy text-on-denim shadow-md">
              <Users className="size-6" />
            </span>
          ) : (
            <span className="block overflow-hidden rounded-2xl shadow-md ring-1 ring-line">
              <AvatarImg name={c.title} src={c.peerAvatar} size="size-14" />
            </span>
          )}
          {c.peerOnline ? (
            <span className="absolute -bottom-0.5 -right-0.5 size-3.5 rounded-full border-2 border-card bg-emerald-500" />
          ) : null}
        </div>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-2">
            <span className="truncate text-base font-semibold">{c.title}</span>
            <span className="shrink-0 text-[11px] text-muted">{c.lastAt ? ago(c.lastAt) : ""}</span>
          </span>
          <span className="mt-0.5 flex items-center gap-1 truncate text-sm">
            {c.peerRecording ? (
              <span className="flex items-center gap-1 font-medium text-emerald-600">
                <Mic className="size-3.5" /> recording…
              </span>
            ) : c.peerTyping ? (
              <span className="flex items-center gap-1 font-medium text-denim-deep">
                <span className="inline-flex gap-0.5">
                  <span className="size-1 animate-bounce rounded-full bg-denim [animation-delay:0ms]" />
                  <span className="size-1 animate-bounce rounded-full bg-denim [animation-delay:120ms]" />
                  <span className="size-1 animate-bounce rounded-full bg-denim [animation-delay:240ms]" />
                </span>
                typing…
              </span>
            ) : (
              <span className="truncate text-muted">
                {c.kind === "group" && c.others ? `${c.others} · ` : ""}
                {c.lastBody || "No messages yet"}
              </span>
            )}
          </span>
        </span>
        {c.unread > 0 ? (
          <span className="grid min-w-6 place-items-center rounded-full bg-denim px-2 py-0.5 text-xs font-bold text-on-denim">
            {c.unread > 99 ? "99+" : c.unread}
          </span>
        ) : null}
      </button>
    </li>
  );
}

function NewGroup({ onDone }: { onDone: (id: number) => void }) {
  const friends = useLoad(() => unwrap(getDiscover({ data: {} })), []);
  const [title, setTitle] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const pool = (friends.data?.people ?? []).filter((p) => p.relation === "friends");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const result = await unwrap(createGroup({ data: { title, memberIds: picked } }));
      onDone(result.conversationId);
    } catch (reason) {
      setError(failureMessage(reason));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={(e) => void submit(e)} className="panel mb-3 grid gap-3 p-3">
      <Field label="Group name">
        <input className={input} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} required />
      </Field>
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">Add friends</legend>
        {pool.length === 0 ? (
          <p className="text-sm text-muted">Add some friends first, then you can group them here.</p>
        ) : (
          <div className="grid max-h-48 gap-1 overflow-y-auto">
            {pool.map((p) => (
              <label key={p.userId} className="flex min-h-11 items-center gap-3 rounded-xl px-2 text-sm hover:bg-sand-soft">
                <input
                  type="checkbox"
                  className="size-4"
                  checked={picked.includes(p.userId)}
                  onChange={(e) =>
                    setPicked((cur) => (e.target.checked ? [...cur, p.userId] : cur.filter((x) => x !== p.userId)))
                  }
                />
                {p.fullName}
              </label>
            ))}
          </div>
        )}
      </fieldset>
      <ErrorNote>{error}</ErrorNote>
      <button className={btn} disabled={pending || !title.trim()}>
        {pending ? "Creating…" : "Create group"}
      </button>
    </form>
  );
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.readAsDataURL(file);
  });
}

function attachKind(url: string | null | undefined): "image" | "audio" | "pdf" | "video" | "link" | null {
  if (!url) return null;
  if (url.startsWith("data:image/") || /\.(jpe?g|png|gif|webp)(\?|$)/i.test(url)) return "image";
  if (url.startsWith("data:audio/") || /\.(mp3|wav|ogg|m4a|webm)(\?|$)/i.test(url)) return "audio";
  if (url.startsWith("data:application/pdf") || /\.pdf(\?|$)/i.test(url)) return "pdf";
  if (url.startsWith("data:video/") || /\.(mp4|webm|mov)(\?|$)/i.test(url)) return "video";
  if (url.startsWith("http")) return "link";
  return null;
}

function Thread({ id, onBack, onRead }: { id: number; onBack: () => void; onRead: () => void }) {
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<"direct" | "group">("direct");
  const [peerAvatar, setPeerAvatar] = useState<string | null>(null);
  const [peerOnline, setPeerOnline] = useState(false);
  const [peerTyping, setPeerTyping] = useState(false);
  const [peerRecording, setPeerRecording] = useState(false);
  const [peerLastSeen, setPeerLastSeen] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [sending, setSending] = useState(false);
  const [attachOpen, setAttachOpen] = useState(false);
  const [pendingFile, setPendingFile] = useState<{ name: string; dataUrl: string; kind: string } | null>(null);
  const [recording, setRecording] = useState(false);
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const bottom = useRef<HTMLDivElement>(null);
  const seen = useRef(0);
  const lastSig = useRef("");
  const draft = useRef("");
  const typingTimer = useRef<number | null>(null);
  draft.current = body;

  const load = useCallback(async () => {
    try {
      const result = await unwrap(getThread({ data: { conversationId: id } }));
      setTitle(result.conversation.title);
      setKind(result.conversation.kind === "group" ? "group" : "direct");
      setPeerAvatar((result.conversation as { peerAvatar?: string | null }).peerAvatar ?? null);
      setPeerOnline(Boolean((result.conversation as { peerOnline?: boolean }).peerOnline));
      setPeerTyping(Boolean((result.conversation as { peerTyping?: boolean }).peerTyping));
      setPeerRecording(Boolean((result.conversation as { peerRecording?: boolean }).peerRecording));
      setPeerLastSeen((result.conversation as { peerLastSeen?: string | null }).peerLastSeen ?? null);
      setError(null);
      const tail = result.messages[result.messages.length - 1];
      const sig = `${result.messages.length}:${tail?.id ?? 0}:${tail?.removed ? 1 : 0}`;
      if (sig !== lastSig.current) {
        lastSig.current = sig;
        setMessages(result.messages);
        onRead();
      }
    } catch (reason) {
      setError(failureMessage(reason));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, 4000);
    return () => window.clearInterval(timer);
  }, [load, recording]);

  useEffect(() => {
    if (messages.length !== seen.current) {
      seen.current = messages.length;
      bottom.current?.scrollIntoView({ block: "end" });
    }
  }, [messages.length]);

  async function signalPresence(typing?: boolean, isRecording?: boolean) {
    try {
      await unwrap(
        setChatPresence({
          data: {
            conversationId: id,
            typing: Boolean(typing),
            recording: Boolean(isRecording),
          },
        }),
      );
    } catch {
      /* ignore presence errors */
    }
  }

  function onBodyChange(value: string) {
    setBody(value);
    if (typingTimer.current) window.clearTimeout(typingTimer.current);
    if (value.trim()) {
      void signalPresence(true, false);
      typingTimer.current = window.setTimeout(() => void signalPresence(false, false), 5000);
    } else {
      void signalPresence(false, false);
    }
  }

  async function send(event?: FormEvent) {
    event?.preventDefault();
    if (!body.trim() && !pendingFile) return;
    setSending(true);
    void signalPresence(false, false);
    try {
      await unwrap(
        sendMessage({
          data: {
            conversationId: id,
            body: body.trim() || (pendingFile ? pendingFile.name : ""),
            ...(pendingFile ? { attachmentUrl: pendingFile.dataUrl } : {}),
            ...(replyTo ? { replyTo: replyTo.id } : {}),
          },
        }),
      );
      setBody("");
      setReplyTo(null);
      setPendingFile(null);
      setAttachOpen(false);
      await load();
    } catch (reason) {
      toast.error(failureMessage(reason));
    } finally {
      setSending(false);
    }
  }

  async function remove(messageId: number) {
    try {
      await unwrap(deleteMessage({ data: { messageId } }));
      await load();
    } catch (reason) {
      toast.error(failureMessage(reason));
    }
  }

  async function onPickFile(file: File | undefined) {
    if (!file) return;
    if (file.size > 1.8 * 1024 * 1024) {
      toast.error("Keep chat attachments under ~1.5 MB. Use Zapa Content for larger videos.");
      return;
    }
    try {
      const dataUrl = await fileToDataUrl(file);
      const k = attachKind(dataUrl) || "link";
      setPendingFile({ name: file.name, dataUrl, kind: k });
      setAttachOpen(false);
    } catch {
      toast.error("Could not read that file.");
    }
  }

  async function toggleRecord() {
    if (recording && mediaRecorder.current) {
      mediaRecorder.current.stop();
      setRecording(false);
      void signalPresence(false, false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunks.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size) chunks.current.push(e.data);
      };
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks.current, { type: rec.mimeType || "audio/webm" });
        if (blob.size > 1.8 * 1024 * 1024) {
          toast.error("Voice note too long. Keep it short.");
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          setPendingFile({
            name: "Voice note",
            dataUrl: String(reader.result),
            kind: "audio",
          });
        };
        reader.readAsDataURL(blob);
      };
      mediaRecorder.current = rec;
      rec.start();
      setRecording(true);
      void signalPresence(false, true);
    } catch {
      toast.error("Microphone permission is needed for voice notes.");
    }
  }

  return (
    <div className="flex h-[100dvh] min-h-[28rem] flex-col overflow-hidden bg-card md:h-[calc(100vh-2rem)] md:rounded-2xl md:border md:border-line">
      <header className="flex items-center gap-2 border-b border-line bg-card px-2 py-2.5 shadow-sm">
        <button type="button" aria-label="Back" onClick={onBack} className="grid size-10 place-items-center rounded-full hover:bg-sand-soft">
          <ArrowLeft className="size-5" />
        </button>
        <div className="relative shrink-0">
          {kind === "group" ? (
            <span className="grid size-10 place-items-center rounded-full bg-denim-soft text-denim-deep">
              <Users className="size-5" />
            </span>
          ) : (
            <AvatarImg name={title || "?"} src={peerAvatar} size="size-10" />
          )}
          {peerOnline ? (
            <span className="absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-card bg-emerald-500" />
          ) : null}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-semibold leading-tight">{title || "Chat"}</h2>
          <p className={`text-[11px] ${peerRecording ? "font-medium text-emerald-600" : peerTyping ? "font-medium text-denim-deep" : "text-muted"}`}>
            {peerRecording
              ? "recording audio…"
              : peerTyping
                ? "typing…"
                : peerOnline
                  ? "online"
                  : peerLastSeen
                    ? `last seen ${ago(peerLastSeen)}`
                    : kind === "group"
                      ? "Group chat"
                      : "offline"}
          </p>
        </div>
        <button type="button" className="grid size-9 place-items-center rounded-full text-muted hover:bg-sand-soft" aria-label="Call">
          <Phone className="size-4" />
        </button>
        <button type="button" className="grid size-9 place-items-center rounded-full text-muted hover:bg-sand-soft" aria-label="Video">
          <Video className="size-4" />
        </button>
        <button type="button" className="grid size-9 place-items-center rounded-full text-muted hover:bg-sand-soft" aria-label="More">
          <MoreVertical className="size-4" />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto bg-[radial-gradient(circle_at_10%_10%,rgba(59,130,246,0.06),transparent_40%),radial-gradient(circle_at_90%_90%,rgba(16,185,129,0.05),transparent_40%)] px-3 py-3">
        {loading ? (
          <Skeleton rows={3} />
        ) : error ? (
          <LoadError message={error} onRetry={() => void load()} />
        ) : messages.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted">Say hello 👋</p>
        ) : (
          <ul className="grid gap-2">
            {messages.map((m) => (
              <MessageBubble key={m.id} m={m} onReply={() => setReplyTo(m)} onRemove={() => void remove(m.id)} />
            ))}
          </ul>
        )}
        <div ref={bottom} />
      </div>

      {attachOpen ? (
        <div className="border-t border-line bg-card px-3 py-3">
          <div className="grid grid-cols-5 gap-2">
            {[
              { icon: ImageIcon, label: "Gallery", accept: "image/*", color: "bg-violet-500" },
              { icon: Camera, label: "Camera", accept: "image/*", capture: true, color: "bg-blue-500" },
              { icon: Music, label: "Audio", accept: "audio/*", color: "bg-emerald-500" },
              { icon: Video, label: "Video", accept: "video/*", color: "bg-rose-500" },
              { icon: FileText, label: "Document", accept: ".pdf,.doc,.docx,.txt", color: "bg-sky-500" },
              { icon: FileText, label: "PDF", accept: "application/pdf", color: "bg-red-500" },
              { icon: FileArchive, label: "ZIP", accept: ".zip", color: "bg-amber-500" },
              { icon: Contact, label: "Contact", accept: "", color: "bg-green-600" },
              { icon: MapPin, label: "Location", accept: "", color: "bg-blue-600" },
              { icon: MoreVertical, label: "More", accept: "*/*", color: "bg-slate-500" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  className="flex flex-col items-center gap-1 rounded-xl p-2 text-center hover:bg-sand-soft"
                  onClick={() => {
                    if (!item.accept) {
                      toast.message(`${item.label} coming soon`);
                      return;
                    }
                    const el = document.createElement("input");
                    el.type = "file";
                    el.accept = item.accept;
                    if (item.capture) el.setAttribute("capture", "environment");
                    el.onchange = () => void onPickFile(el.files?.[0]);
                    el.click();
                  }}
                >
                  <span className={`grid size-11 place-items-center rounded-2xl ${item.color} text-white shadow`}>
                    <Icon className="size-5" />
                  </span>
                  <span className="text-[10px] font-semibold text-muted">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <form onSubmit={(e) => void send(e)} className="border-t border-line bg-card p-2">
        {replyTo ? (
          <p className="mb-1.5 flex items-center justify-between rounded-lg bg-denim-soft px-2.5 py-1.5 text-xs">
            <span>
              Replying to <strong>{replyTo.author}</strong>
            </span>
            <button type="button" onClick={() => setReplyTo(null)} className="font-semibold text-denim-deep">
              Cancel
            </button>
          </p>
        ) : null}
        {pendingFile ? (
          <div className="mb-1.5 flex items-center gap-2 rounded-xl bg-sand-soft px-2.5 py-2 text-xs">
            <Paperclip className="size-3.5 shrink-0 text-denim" />
            <span className="min-w-0 flex-1 truncate font-medium">{pendingFile.name}</span>
            <span className="text-muted">{pendingFile.kind}</span>
            <button type="button" onClick={() => setPendingFile(null)} aria-label="Remove attachment">
              <X className="size-4" />
            </button>
          </div>
        ) : null}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAttachOpen((v) => !v)}
            className="grid size-10 shrink-0 place-items-center rounded-full text-muted hover:bg-sand-soft"
            aria-label="Attach"
          >
            <Paperclip className="size-5" />
          </button>
          <input
            className={`${input} flex-1 rounded-full border-line py-2.5`}
            value={body}
            onChange={(e) => onBodyChange(e.target.value)}
            placeholder="Type a message..."
            aria-label="Message"
            maxLength={4000}
          />
          <button
            type="button"
            onClick={() => void toggleRecord()}
            className={`grid size-10 shrink-0 place-items-center rounded-full ${
              recording ? "bg-danger text-white" : "text-muted hover:bg-sand-soft"
            }`}
            aria-label={recording ? "Stop recording" : "Voice note"}
          >
            <Mic className="size-5" />
          </button>
          <button
            type="submit"
            className={`${btn} size-10 shrink-0 rounded-full p-0`}
            disabled={sending || (!body.trim() && !pendingFile)}
            aria-label="Send"
          >
            <Send className="size-4" />
          </button>
        </div>
      </form>
    </div>
  );
}

function MessageBubble({
  m,
  onReply,
  onRemove,
}: {
  m: ChatMessage;
  onReply: () => void;
  onRemove: () => void;
}) {
  const kind = attachKind(m.attachmentUrl);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  return (
    <li className={`flex ${m.mine ? "justify-end" : "justify-start"} gap-2`}>
      {!m.mine ? <Avatar name={m.author} size="size-8" /> : null}
      <div
        className={`group relative max-w-[82%] rounded-2xl px-3 py-2 text-sm shadow-sm ${
          m.mine ? "rounded-br-md bg-denim text-on-denim" : "rounded-bl-md bg-card text-ink ring-1 ring-line"
        }`}
      >
        {!m.mine ? <p className="mb-0.5 text-xs font-semibold text-denim-deep">{m.author}</p> : null}
        {m.replyTo ? (
          <p className="mb-1 rounded-lg bg-black/10 px-2 py-0.5 text-xs opacity-80">Reply to #{m.replyTo}</p>
        ) : null}

        {!m.removed && kind === "image" && m.attachmentUrl ? (
          <a href={m.attachmentUrl} target="_blank" rel="noreferrer" className="mb-1 block overflow-hidden rounded-xl">
            <img src={m.attachmentUrl} alt="" className="max-h-56 w-full object-cover" />
          </a>
        ) : null}
        {!m.removed && kind === "audio" && m.attachmentUrl ? (
          <div className={`mb-1 flex items-center gap-2 rounded-xl px-2 py-2 ${m.mine ? "bg-white/15" : "bg-sand-soft"}`}>
            <button
              type="button"
              className="grid size-9 place-items-center rounded-full bg-denim text-on-denim"
              onClick={() => {
                if (!audioRef.current) {
                  audioRef.current = new Audio(m.attachmentUrl!);
                  audioRef.current.onended = () => setPlaying(false);
                }
                if (playing) {
                  audioRef.current.pause();
                  setPlaying(false);
                } else {
                  void audioRef.current.play();
                  setPlaying(true);
                }
              }}
            >
              {playing ? <Pause className="size-4" /> : <Play className="size-4 fill-current" />}
            </button>
            <div className="flex h-6 flex-1 items-end gap-0.5">
              {Array.from({ length: 18 }).map((_, i) => (
                <span
                  key={i}
                  className={`w-0.5 rounded-full ${m.mine ? "bg-on-denim/70" : "bg-denim/60"}`}
                  style={{ height: `${30 + ((i * 17) % 70)}%` }}
                />
              ))}
            </div>
            <span className="text-[10px] opacity-80">Voice</span>
          </div>
        ) : null}
        {!m.removed && kind === "pdf" && m.attachmentUrl ? (
          <a
            href={m.attachmentUrl}
            target="_blank"
            rel="noreferrer"
            className={`mb-1 flex items-center gap-2 rounded-xl px-3 py-2 ${m.mine ? "bg-white/15" : "bg-sand-soft"}`}
          >
            <span className="grid size-10 place-items-center rounded-lg bg-red-500 text-xs font-bold text-white">PDF</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">Document.pdf</span>
              <span className="text-[11px] opacity-70">PDF file</span>
            </span>
            <Download className="size-4 opacity-70" />
          </a>
        ) : null}
        {!m.removed && kind === "video" && m.attachmentUrl ? (
          <div className="mb-1 overflow-hidden rounded-xl">
            <video src={m.attachmentUrl} controls className="max-h-52 w-full bg-black" playsInline />
          </div>
        ) : null}
        {!m.removed && kind === "link" && m.attachmentUrl ? (
          <a
            href={m.attachmentUrl}
            target="_blank"
            rel="noreferrer"
            className={`mb-1 flex items-center gap-2 rounded-xl px-3 py-2 underline ${m.mine ? "bg-white/15" : "bg-sand-soft"}`}
          >
            <FileText className="size-4" />
            <span className="truncate text-xs">{m.attachmentUrl}</span>
          </a>
        ) : null}

        <p className={`whitespace-pre-wrap break-words ${m.removed ? "italic opacity-70" : ""}`}>
          {m.removed ? "Message removed" : m.body === "📎 Attachment" ? null : m.body}
        </p>
        <p className={`mt-1 flex items-center justify-end gap-2 text-[10px] ${m.mine ? "text-on-denim/70" : "text-muted"}`}>
          {ago(m.createdAt)}
          {!m.removed ? (
            <button type="button" onClick={onReply} className="underline opacity-80 hover:opacity-100">
              Reply
            </button>
          ) : null}
          {m.mine && !m.removed ? (
            <button type="button" aria-label="Delete message" onClick={onRemove}>
              <Trash2 className="size-3.5 opacity-70 hover:opacity-100" />
            </button>
          ) : null}
        </p>
      </div>
    </li>
  );
}
