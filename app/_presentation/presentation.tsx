"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { POSTS } from "../data";
import { SECTIONS, type Section } from "./sections";

// Layout: info panel on the left, the feed (/feed) in a phone frame on the
// right. The feed runs in an iframe so it renders its real mobile layout and
// its fixed navs / comment sheets stay inside the phone.
//
// The panel follows the feed without the feed knowing about it:
//  - Posts: each <article> in the feed is matched to a post id, using
//    data-post-id if present, otherwise its position in POSTS.
//  - Stories: tapping the Nth story shows the Nth "future" section. A story
//    element can also opt in explicitly with data-story-index="N".

const PHONE_W = 390;
const PHONE_H = 844;
const TOP_BAR = 56; // feed's fixed mobile header height

const futures = SECTIONS.filter((s) => s.kind === "future");
const byId = new Map(SECTIONS.map((s) => [s.id, s]));

function sectionForPost(postId: string): Section | undefined {
  return SECTIONS.find((s) => s.posts?.includes(postId));
}

export function Presentation() {
  const [currentId, setCurrentId] = useState(SECTIONS[0].id);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const suppressUntil = useRef(0);
  const currentRef = useRef(currentId);
  useEffect(() => {
    currentRef.current = currentId;
  }, [currentId]);

  const current = byId.get(currentId) ?? SECTIONS[0];

  /* ---------------------------- feed helpers ---------------------------- */

  const frame = useCallback(() => {
    const win = frameRef.current?.contentWindow ?? null;
    const doc = frameRef.current?.contentDocument ?? null;
    return win && doc ? { win, doc } : null;
  }, []);

  const articles = useCallback((doc: Document) => {
    return Array.from(doc.querySelectorAll<HTMLElement>("main article"));
  }, []);

  const postIdOf = useCallback((el: HTMLElement, index: number) => {
    return el.dataset.postId ?? POSTS[index]?.id;
  }, []);

  /* ------------------------------ navigation ---------------------------- */

  const goTo = useCallback(
    (id: string) => {
      const section = byId.get(id);
      if (!section) return;
      setCurrentId(id);

      const f = frame();
      if (!f) return;
      if (section.kind === "intro") {
        suppressUntil.current = Date.now() + 800;
        f.win.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (!section.posts?.length) return;
      const list = articles(f.doc);
      const target = list.find((el, i) => postIdOf(el, i) === section.posts![0]);
      if (!target) return;
      suppressUntil.current = Date.now() + 800;
      const top =
        target.getBoundingClientRect().top + f.win.scrollY - TOP_BAR - 4;
      f.win.scrollTo({ top, behavior: "smooth" });
    },
    [frame, articles, postIdOf],
  );

  const step = useCallback(
    (dir: 1 | -1) => {
      const i = SECTIONS.findIndex((s) => s.id === currentRef.current);
      const next = SECTIONS[Math.min(SECTIONS.length - 1, Math.max(0, i + dir))];
      goTo(next.id);
    },
    [goTo],
  );

  /* ------------------------ follow the feed's scroll --------------------- */

  const syncFromScroll = useCallback(() => {
    if (Date.now() < suppressUntil.current) return;
    const f = frame();
    if (!f) return;
    if (f.win.scrollY < 40) {
      setCurrentId(SECTIONS[0].id);
      return;
    }
    // The post whose box covers the middle of the screen (or is nearest to it)
    const mid = TOP_BAR + (f.win.innerHeight - TOP_BAR) / 2;
    let best: { id: string; dist: number } | null = null;
    articles(f.doc).forEach((el, i) => {
      const r = el.getBoundingClientRect();
      const dist = r.top <= mid && r.bottom >= mid ? 0 : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid));
      const id = postIdOf(el, i);
      if (id && (!best || dist < best.dist)) best = { id, dist };
    });
    const found = best as { id: string; dist: number } | null;
    const section = found ? sectionForPost(found.id) : undefined;
    if (section) setCurrentId(section.id);
  }, [frame, articles, postIdOf]);

  /* ------------------------------ keyboard ------------------------------ */

  const onKey = useCallback(
    (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      // Leave keys alone while the comments sheet is open in the feed
      if (frame()?.doc.querySelector("dialog[open]")) return;
      if (["ArrowDown", "ArrowRight", "PageDown"].includes(e.key)) {
        e.preventDefault();
        step(1);
      } else if (["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)) {
        e.preventDefault();
        step(-1);
      }
    },
    [frame, step],
  );

  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onKey]);

  /* --------------------------- wire up the iframe ------------------------ */

  const [frameLoads, setFrameLoads] = useState(0);

  useEffect(() => {
    // The iframe may finish loading before this component hydrates.
    const doc = frameRef.current?.contentDocument;
    if (doc?.readyState === "complete" && frameLoads === 0) setFrameLoads(1);
  }, [frameLoads]);

  useEffect(() => {
    const f = frame();
    if (!f || frameLoads === 0) return;
    const { win, doc } = f;

    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(syncFromScroll);
    };

    const onClick = (e: MouseEvent) => {
      const el = e.target as HTMLElement | null;
      if (!el) return;
      // Explicit opt-in
      const tagged = el.closest<HTMLElement>("[data-story-index]");
      let index = tagged ? Number(tagged.dataset.storyIndex) : -1;
      // Otherwise: the stories row is the first child of <main>
      if (index < 0) {
        const row = doc.querySelector("main > :first-child");
        if (row && row.contains(el) && row !== el) {
          const item = Array.from(row.children).find((c) => c.contains(el));
          if (item) index = Array.from(row.children).indexOf(item);
        }
      }
      const future = futures[index];
      if (future) setCurrentId(future.id);
    };

    // Stories look tappable
    const style = doc.createElement("style");
    style.textContent = `main > :first-child > * { cursor: pointer; }`;
    doc.head.appendChild(style);

    win.addEventListener("scroll", onScroll, { passive: true });
    doc.addEventListener("click", onClick);
    doc.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      style.remove();
      win.removeEventListener("scroll", onScroll);
      doc.removeEventListener("click", onClick);
      doc.removeEventListener("keydown", onKey);
    };
  }, [frame, frameLoads, syncFromScroll, onKey]);

  /* ------------------------- scale phone to fit -------------------------- */

  const [scale, setScale] = useState(1);
  useEffect(() => {
    const fit = () => {
      const s = Math.min(1, (window.innerHeight - 48) / (PHONE_H + 24));
      setScale(Math.max(0.5, s));
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  /* -------------------------------- render ------------------------------- */

  return (
    <div className="grid h-dvh grid-cols-[minmax(0,1fr)_auto] overflow-hidden bg-[#fafafa] text-[#0a0a0a] max-[900px]:h-auto max-[900px]:grid-cols-1 max-[900px]:overflow-visible">
      <style>{`
        @keyframes ucer-fade { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
        .ucer-fade { animation: ucer-fade .35s ease both }
        @media (prefers-reduced-motion: reduce) { .ucer-fade { animation: none } }
      `}</style>

      {/* ------------------------------ Panel ------------------------------ */}
      <section
        aria-live="polite"
        className="relative flex min-h-0 flex-col border-r border-[#efefef] bg-white py-8 pl-16 pr-14 [@media(max-height:800px)]:py-5 max-[900px]:border-r-0 max-[900px]:px-6"
      >
        <header className="mb-4 flex items-center gap-3 [@media(max-height:800px)]:mb-2">
          <Ring size={40}>
            <TeaIcon />
          </Ring>
          <div className="leading-tight">
            <div className="text-[15px] font-semibold">teamteatime</div>
            <div className="text-[13px] text-[#737373]">UCRE · AI Labeling · Tea Time</div>
          </div>
        </header>


        <div className="mt-5 min-h-0 flex-1 overflow-y-auto pb-4 pr-2 [@media(max-height:800px)]:mt-3">
          <div key={current.id} className="ucer-fade">
            {current.kind === "intro" && <IntroView section={current} />}
            {current.kind === "label" && <PostView section={current} />}
            {current.kind === "future" && <StoryView section={current} />}
          </div>
        </div>

        <ProgressRail currentId={currentId} onPick={goTo} />

        <footer className="mt-4 text-[13px] text-[#737373]">
          Scroll the feed or use <Kbd>↑</Kbd> <Kbd>↓</Kbd>
        </footer>
      </section>

      {/* ------------------------------ Phone ------------------------------ */}
      <section className="flex items-center justify-center px-12 max-[900px]:py-8">
        <div
          style={{
            width: (PHONE_W + 24) * scale,
            height: (PHONE_H + 24) * scale,
          }}
        >
          <div
            className="origin-top-left rounded-[52px] bg-black p-3 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.35)]"
            style={{ transform: `scale(${scale})`, width: PHONE_W + 24 }}
          >
            <iframe
              ref={frameRef}
              src="/feed"
              title="AI labeling feed prototype"
              onLoad={() => setFrameLoads((n) => n + 1)}
              className="block rounded-[40px] bg-white"
              style={{ width: PHONE_W, height: PHONE_H, border: 0 }}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

/* --------------------------------- Styles --------------------------------- */

// Instagram's brand gradient, used sparingly as an accent.
const IG_GRADIENT =
  "linear-gradient(45deg, #feda75 0%, #fa7e1e 25%, #d62976 50%, #962fbf 75%, #4f5bd5 100%)";
const IG_RING = "linear-gradient(45deg, #f9ce34, #ee2a7b, #6228d7)";
const IG_STORY =
  "linear-gradient(160deg, #4f5bd5 0%, #962fbf 35%, #d62976 70%, #fa7e1e 100%)";

/* --------------------------------- Views ---------------------------------- */

function IntroView({ section }: { section: Section }) {
  const insights = SECTIONS.filter((s) => s.kind === "label").length;
  return (
    <>
      <div className="mb-5 [@media(max-height:800px)]:mb-3">
        <div>
          <div className="mb-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#737373]">
            {section.tag}
          </div>
          <div className="flex gap-8">
            <Stat value="10" label="participants" />
            <Stat value={String(insights)} label="insights" />
            <Stat value={String(futures.length)} label="next steps" />
          </div>
        </div>
      </div>
      <Title>{section.title}</Title>
      <Lede>{section.lede}</Lede>
      <Blocks blocks={section.blocks} />
    </>
  );
}

function PostView({ section }: { section: Section }) {
  const [label, topic] = section.tag.split(" · ");
  return (
    <article className="max-w-[52em]">
      <div className="mb-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#737373]">
        {label} <span className="text-[#c7c7c7]">·</span> {topic}
      </div>

      <Title>{section.title}</Title>
      <Lede>{section.lede}</Lede>

      {section.recommendation && (
        <div className="mb-4 rounded-2xl p-[1.5px]" style={{ background: IG_GRADIENT }}>
          <div className="rounded-[15px] bg-white px-5 py-4">
            <div
              className="mb-1 inline-block bg-clip-text text-xs font-bold uppercase tracking-[0.1em] text-transparent"
              style={{ backgroundImage: IG_GRADIENT }}
            >
              Our recommendation
            </div>
            <p className="text-[clamp(15px,min(1.3vw,2.4vh),19px)] font-semibold leading-snug">
              {section.recommendation}
            </p>
          </div>
        </div>
      )}

      <Blocks blocks={section.blocks} />
    </article>
  );
}

function StoryView({ section }: { section: Section }) {
  const index = futures.findIndex((f) => f.id === section.id);
  return (
    <div
      className="relative max-w-[52em] overflow-hidden rounded-3xl px-8 pb-8 pt-5 text-white shadow-[0_14px_28px_-18px_rgba(98,40,215,0.5)]"
      style={{ background: IG_STORY }}
    >
      <div className="mb-5 flex gap-1">
        {futures.map((f, i) => (
          <span
            key={f.id}
            className={`h-[3px] flex-1 rounded-full ${i <= index ? "bg-white" : "bg-white/35"}`}
          />
        ))}
      </div>
      <div className="mb-6 text-[13px] font-semibold uppercase tracking-[0.08em] text-white/75">
        {section.tag}
      </div>

      <h1 className="mb-3 text-[clamp(26px,min(3.2vw,5.2vh),44px)] font-bold leading-[1.1] tracking-[-0.02em]">
        {section.title}
      </h1>
      <p className="mb-6 max-w-[38em] text-[clamp(15px,min(1.35vw,2.5vh),20px)] leading-normal text-white/90">
        {section.lede}
      </p>

      {section.blocks && (
        <div className="grid grid-cols-2 gap-3 max-[1100px]:grid-cols-1">
          {section.blocks.map((b, i) => (
            <div key={i} className="rounded-2xl bg-white/15 px-5 py-4 backdrop-blur-sm">
              <h3 className="mb-1.5 text-xs font-bold uppercase tracking-[0.1em] text-white/75">
                {b.title}
              </h3>
              <p className="text-[clamp(13px,min(1.1vw,2.1vh),16px)] leading-snug">{b.body}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* --------------------------------- Pieces --------------------------------- */

function Title({ children }: { children: React.ReactNode }) {
  return (
    <h1 className="mb-3 max-w-[22em] text-[clamp(26px,min(3.2vw,5.2vh),44px)] font-bold leading-[1.1] tracking-[-0.02em]">
      {children}
    </h1>
  );
}

function Lede({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-5 [@media(max-height:800px)]:mb-4 max-w-[38em] text-[clamp(15px,min(1.35vw,2.5vh),20px)] leading-normal text-[#404040]">
      {children}
    </p>
  );
}

function Blocks({ blocks }: { blocks?: Section["blocks"] }) {
  if (!blocks?.length) return null;
  return (
    <div className="grid max-w-[52em] grid-cols-2 gap-3 max-[1100px]:grid-cols-1">
      {blocks.map((b, i) => (
        <div
          key={i}
          className={`rounded-2xl border border-[#efefef] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.08)] ${b.wide ? "col-span-full" : ""}`}
        >
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#737373]">
            {b.title}
          </h3>
          {b.list ? (
            <ul className="space-y-1.5 text-[clamp(13px,min(1.1vw,2.1vh),16px)] leading-snug">
              {b.list.map((li, j) => (
                <li key={j} className="flex gap-2.5">
                  <span
                    className="mt-[0.45em] h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ background: IG_RING }}
                  />
                  <span>{li}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[clamp(13px,min(1.1vw,2.1vh),16px)] leading-snug">{b.body}</p>
          )}
        </div>
      ))}
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="leading-tight">
      <div className="text-xl font-semibold">{value}</div>
      <div className="text-sm text-[#737373]">{label}</div>
    </div>
  );
}

// Gradient story ring around a white circle
function Ring({ size, children }: { size: number; children: React.ReactNode }) {
  return (
    <span
      className="inline-flex shrink-0 rounded-full p-[2px]"
      style={{ width: size, height: size, background: IG_RING }}
    >
      <span className="flex h-full w-full items-center justify-center rounded-full border-2 border-white bg-[#fafafa] text-[#0a0a0a]">
        {children}
      </span>
    </span>
  );
}

// Small grey dots down the right edge of the panel, one per section.
// Filled = viewed so far (up to the current section), hollow = still ahead.
function ProgressRail({
  currentId,
  onPick,
}: {
  currentId: string;
  onPick: (id: string) => void;
}) {
  const currentIndex = SECTIONS.findIndex((s) => s.id === currentId);
  return (
    <nav
      aria-label="Sections"
      className="absolute right-6 top-1/2 flex -translate-y-1/2 flex-col items-center max-[900px]:hidden"
    >
      {SECTIONS.map((s, i) => {
        const filled = i <= currentIndex;
        const firstFuture = s.kind === "future" && SECTIONS[i - 1]?.kind !== "future";
        return (
          <button
            key={s.id}
            type="button"
            title={s.tag}
            aria-label={s.tag}
            aria-current={i === currentIndex || undefined}
            onClick={() => onPick(s.id)}
            className={`group p-[5px] ${firstFuture ? "mt-3" : ""}`}
          >
            <span
              className={`block h-[7px] w-[7px] rounded-full border transition-colors duration-300 ${
                filled
                  ? "border-[#8e8e8e] bg-[#8e8e8e]"
                  : "border-[#c7c7c7] bg-transparent group-hover:border-[#8e8e8e]"
              }`}
            />
          </button>
        );
      })}
    </nav>
  );
}

function TeaIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M4 10h12v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-4Z" />
      <path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16" />
      <path d="M8 3c0 1 1 1.5 1 2.5S8 7 8 7M12 3c0 1 1 1.5 1 2.5S12 7 12 7" />
    </svg>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded border border-b-2 border-[#dbdbdb] bg-white px-1.5 py-px font-sans text-xs">
      {children}
    </kbd>
  );
}
