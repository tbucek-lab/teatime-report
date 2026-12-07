"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import { TEACUP } from "../data";
import { SECTIONS, firstSection, type PageId, type Section } from "./sections";

// Layout: info panel on the left, the feed (/feed) in a phone frame on the
// right. The feed runs in an iframe so it renders its real mobile layout and
// its fixed navs / comment sheets stay inside the phone.
//
// The panel follows the feed without the feed knowing about it:
//  - Posts: each <article> in the feed is matched to a post id by its
//    data-post-id.
//  - Pages: the feed's bottom bar switches between three pages. The feed
//    sends "feed:page" when that happens, and the panel shows that page's
//    sections. Going past a page's last section (scroll, arrow keys) sends
//    "feed:set-page" to move the feed to the next page.
//  - Stories: tapping the Nth story (in the row marked data-stories) shows
//    the Nth "future" section. A story element can also opt in explicitly
//    with data-story-index="N".
//  - The panel scrolls too: it holds every section, one screen each, with
//    scroll snapping. Scrolling either side moves the other to match.
//  - Zoom: the feed sends "feed:zoom" when a zoomable photo is clicked, and
//    the photo opens full size over the whole page (see Lightbox).

const PHONE_W = 390;
const PHONE_H = 844;
const TOP_BAR = 56; // feed's fixed mobile header height

const futures = SECTIONS.filter((s) => s.kind === "future");
const byId = new Map(SECTIONS.map((s) => [s.id, s]));

function sectionForPost(postId: string): Section | undefined {
  return SECTIONS.find((s) => s.posts?.includes(postId));
}

// Ignores the scroll events caused by our own scrollTo calls, so the panel
// and the feed don't keep driving each other. Stays busy until the scroll
// has been quiet for a moment.
function useScrollGuard() {
  const busy = useRef(false);
  const timer = useRef(0);
  const release = (ms: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => (busy.current = false), ms);
  };
  return useMemo(
    () => ({
      start() {
        busy.current = true;
        release(300);
      },
      // Call on every scroll event. True means "this one is ours, ignore it".
      check() {
        if (!busy.current) return false;
        release(150);
        return true;
      },
    }),
    [],
  );
}

export function Presentation() {
  const [currentId, setCurrentId] = useState(SECTIONS[0].id);
  const [page, setPage] = useState<PageId>(SECTIONS[0].page);
  const pageRef = useRef(page);
  // After a page change: the section to scroll both sides to once the new
  // page has rendered, and whether the feed is already in place.
  const pendingRef = useRef<{ id: string; feedDone: boolean } | null>(null);
  const [frameLoads, setFrameLoads] = useState(0);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const currentRef = useRef(currentId);
  const feedGuard = useScrollGuard();
  const panelGuard = useScrollGuard();
  // The photo open in the Lightbox, if any. The ref lets key handlers see it.
  const [zoom, setZoom] = useState<ZoomImage | null>(null);
  const zoomRef = useRef(zoom);
  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  /* ---------------------------- feed helpers ---------------------------- */

  const frame = useCallback(() => {
    const win = frameRef.current?.contentWindow ?? null;
    const doc = frameRef.current?.contentDocument ?? null;
    return win && doc ? { win, doc } : null;
  }, []);

  const articles = useCallback((doc: Document) => {
    return Array.from(doc.querySelectorAll<HTMLElement>("main article"));
  }, []);

  const postIdOf = useCallback((el: HTMLElement) => el.dataset.postId, []);

  // For a post that is scrolled through in steps (see StepsScroller in the
  // feed): the scroll range it sticks for and how many steps it has.
  const stepsRange = useCallback(
    (article: HTMLElement) => {
      const f = frame();
      const wrap = article.closest<HTMLElement>("[data-steps]");
      const sticky = wrap?.querySelector<HTMLElement>("[data-steps-sticky]");
      if (!f || !wrap || !sticky) return null;
      const start = wrap.getBoundingClientRect().top + f.win.scrollY - TOP_BAR;
      const maxScroll = f.doc.documentElement.scrollHeight - f.win.innerHeight;
      const end = Math.max(
        start,
        Math.min(start + wrap.offsetHeight - sticky.offsetHeight, maxScroll),
      );
      return { start, end, steps: Number(wrap.dataset.steps) || 1 };
    },
    [frame],
  );

  const scrollFeedTo = useCallback(
    (section: Section) => {
      const f = frame();
      if (!f) return;
      let top = 0;
      if (section.kind !== "intro") {
        if (!section.posts?.length) return;
        const target = articles(f.doc).find(
          (el) => postIdOf(el) === section.posts![0],
        );
        if (!target) return;
        const range = stepsRange(target);
        if (range) {
          // The k-th section on this post scrolls to the k-th step
          const shared = SECTIONS.filter((x) =>
            x.posts?.includes(section.posts![0]),
          );
          const k = Math.max(0, shared.indexOf(section));
          const frac = range.steps > 1 ? Math.min(1, k / (range.steps - 1)) : 0;
          top = range.start + frac * (range.end - range.start);
        } else {
          top =
            target.getBoundingClientRect().top + f.win.scrollY - TOP_BAR - 4;
        }
      }
      // Already there (e.g. moving between next steps on the same post)
      if (Math.abs(f.win.scrollY - top) < 2) return;
      feedGuard.start();
      f.win.scrollTo({ top, behavior: "smooth" });
    },
    [frame, articles, postIdOf, stepsRange, feedGuard],
  );

  /* ---------------------------- panel helpers --------------------------- */

  const panelItems = useCallback(() => {
    const p = panelRef.current;
    return p
      ? Array.from(p.querySelectorAll<HTMLElement>("[data-section-id]"))
      : [];
  }, []);

  const scrollPanelTo = useCallback(
    (id: string) => {
      const p = panelRef.current;
      const el = panelItems().find((e) => e.dataset.sectionId === id);
      if (!p || !el || Math.abs(p.scrollTop - el.offsetTop) < 2) return;
      panelGuard.start();
      p.scrollTo({ top: el.offsetTop, behavior: "smooth" });
    },
    [panelItems, panelGuard],
  );

  // The section covering the middle of the panel
  const sectionFromPanel = useCallback(() => {
    const p = panelRef.current;
    if (!p) return undefined;
    const probe = p.scrollTop + p.clientHeight / 2;
    let id: string | undefined;
    for (const el of panelItems())
      if (el.offsetTop <= probe) id = el.dataset.sectionId;
    return id;
  }, [panelItems]);

  /* ------------------------------ navigation ---------------------------- */

  // Switch the panel to another page, then scroll both sides to `id` once
  // it has rendered (see the effect on `page` below).
  const showPage = useCallback(
    (next: PageId, id: string, feedDone: boolean) => {
      pageRef.current = next;
      currentRef.current = id;
      pendingRef.current = { id, feedDone };
      feedGuard.start();
      panelGuard.start();
      setPage(next);
      setCurrentId(id);
    },
    [feedGuard, panelGuard],
  );

  // `from` is the side the user moved; the other side follows.
  const goTo = useCallback(
    (id: string, from?: "panel" | "feed") => {
      const section = byId.get(id);
      if (!section) return;
      if (section.page !== pageRef.current) {
        // Tell the feed to change page too
        const win = frameRef.current?.contentWindow;
        win?.dispatchEvent(
          new CustomEvent("feed:set-page", { detail: section.page }),
        );
        showPage(section.page, id, false);
        return;
      }
      currentRef.current = id;
      setCurrentId(id);
      if (from !== "panel") scrollPanelTo(id);
      if (from !== "feed") scrollFeedTo(section);
    },
    [scrollPanelTo, scrollFeedTo, showPage],
  );

  // The panel has just swapped to a new page's sections: put it on the
  // target section before it paints, so its old scroll position is never
  // read as a scroll to some other section.
  useLayoutEffect(() => {
    const pending = pendingRef.current;
    const p = panelRef.current;
    if (!pending || !p) return;
    const el = panelItems().find((e) => e.dataset.sectionId === pending.id);
    panelGuard.start();
    p.scrollTop = el?.offsetTop ?? 0;
  }, [page, panelItems, panelGuard]);

  // Then scroll the feed to the section's post. The feed marks its page on
  // <html data-page>, so wait for that first.
  useEffect(() => {
    const pending = pendingRef.current;
    const section = pending && byId.get(pending.id);
    if (!pending || !section) return;
    let raf = 0;
    let frames = 0;
    const tick = () => {
      const doc = frameRef.current?.contentDocument;
      const feedReady =
        pending.feedDone || doc?.documentElement.dataset.page === section.page;
      // Give up waiting on the feed after about a second
      if (!feedReady && frames++ < 60) {
        raf = requestAnimationFrame(tick);
        return;
      }
      raf = requestAnimationFrame(() => {
        pendingRef.current = null;
        if (!pending.feedDone) scrollFeedTo(section);
      });
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [page, scrollFeedTo]);

  const step = useCallback(
    (dir: 1 | -1) => {
      const i = SECTIONS.findIndex((s) => s.id === currentRef.current);
      const next =
        SECTIONS[Math.min(SECTIONS.length - 1, Math.max(0, i + dir))];
      goTo(next.id);
    },
    [goTo],
  );

  /* ------------------------ follow the panel's scroll -------------------- */

  const panelRaf = useRef(0);
  const onPanelScroll = useCallback(() => {
    if (panelGuard.check()) return;
    cancelAnimationFrame(panelRaf.current);
    panelRaf.current = requestAnimationFrame(() => {
      const id = sectionFromPanel();
      if (id && id !== currentRef.current) goTo(id, "panel");
    });
  }, [panelGuard, sectionFromPanel, goTo]);

  // Mouse wheels and trackpads move the panel one section per gesture. On
  // its own, scroll snapping would pull a small wheel tick back to where it
  // started. Touch swipes are left to the native snapping.
  useEffect(() => {
    const p = panelRef.current;
    if (!p) return;
    let acc = 0;
    let lockedUntil = 0;
    let lastWheel = 0;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return; // pinch zoom / sideways
      const dir = e.deltaY > 0 ? 1 : -1;
      // A section taller than the panel scrolls normally until its edge
      const el = panelItems().find(
        (x) => x.dataset.sectionId === currentRef.current,
      );
      if (el) {
        const atEnd =
          p.scrollTop + p.clientHeight >= el.offsetTop + el.offsetHeight - 2;
        const atStart = p.scrollTop <= el.offsetTop + 2;
        if ((dir > 0 && !atEnd) || (dir < 0 && !atStart)) return;
      }
      e.preventDefault();
      const now = performance.now();
      const gap = now - lastWheel;
      lastWheel = now;
      // After a step, wait for the gesture (and trackpad momentum) to stop
      if (now < lockedUntil || (lockedUntil && gap < 120)) {
        lockedUntil = Math.max(lockedUntil, now);
        acc = 0;
        return;
      }
      lockedUntil = 0;
      acc += e.deltaY;
      if (Math.abs(acc) < 30) return;
      acc = 0;
      lockedUntil = now + 450;
      step(dir);
    };
    p.addEventListener("wheel", onWheel, { passive: false });
    return () => p.removeEventListener("wheel", onWheel);
  }, [panelItems, step]);

  /* ------------------------ follow the feed's scroll --------------------- */

  const syncFromFeed = useCallback(() => {
    const f = frame();
    if (!f) return;
    let target: Section | undefined;
    if (f.win.scrollY < 40) {
      target = firstSection(pageRef.current);
    } else {
      // The post whose box covers the middle of the screen (or is nearest to it)
      const mid = TOP_BAR + (f.win.innerHeight - TOP_BAR) / 2;
      let best: { id: string; el: HTMLElement; dist: number } | null = null;
      articles(f.doc).forEach((el) => {
        const r = el.getBoundingClientRect();
        const dist =
          r.top <= mid && r.bottom >= mid
            ? 0
            : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid));
        const id = postIdOf(el);
        if (id && (!best || dist < best.dist)) best = { id, el, dist };
      });
      const found = best as {
        id: string;
        el: HTMLElement;
        dist: number;
      } | null;
      if (!found) return;
      const shared = SECTIONS.filter((x) => x.posts?.includes(found.id));
      const range = stepsRange(found.el);
      if (range && shared.length > 1) {
        // A post scrolled through in steps: how far through it picks the section
        const span = range.end - range.start;
        const frac = span > 0 ? (f.win.scrollY - range.start) / span : 0;
        // Equal share of the scroll for each step
        const k = Math.min(
          range.steps - 1,
          Math.floor(Math.max(0, frac) * range.steps),
        );
        target = shared[Math.min(k, shared.length - 1)];
      } else {
        // Stay put if the current section already covers this post
        const current = byId.get(currentRef.current);
        target = current?.posts?.includes(found.id)
          ? current
          : sectionForPost(found.id);
      }
    }
    if (target && target.id !== currentRef.current) goTo(target.id, "feed");
  }, [frame, articles, postIdOf, stepsRange, goTo]);

  /* ------------------------------ keyboard ------------------------------ */

  const onKey = useCallback(
    (e: KeyboardEvent) => {
      // The Lightbox is open: Escape closes it, other keys do nothing
      if (zoomRef.current) {
        if (e.key === "Escape") setZoom(null);
        return;
      }
      const t = e.target as HTMLElement | null;
      if (
        t &&
        (t.tagName === "INPUT" ||
          t.tagName === "TEXTAREA" ||
          t.isContentEditable)
      )
        return;
      // Leave keys alone while a sheet or popup is open in the feed
      if (
        frame()?.doc.querySelector(
          "dialog[open], [role='dialog'], [role='alertdialog']",
        )
      )
        return;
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
      if (feedGuard.check()) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(syncFromFeed);
    };

    const onClick = (e: MouseEvent) => {
      const el = e.target as HTMLElement | null;
      if (!el) return;
      // Explicit opt-in
      const tagged = el.closest<HTMLElement>("[data-story-index]");
      let index = tagged ? Number(tagged.dataset.storyIndex) : -1;
      // Otherwise: the item's position in the stories row
      if (index < 0) {
        const row = doc.querySelector("[data-stories]");
        if (row && row.contains(el) && row !== el) {
          const item = Array.from(row.children).find((c) => c.contains(el));
          if (item) index = Array.from(row.children).indexOf(item);
        }
      }
      const future = futures[index];
      if (future) goTo(future.id);
    };

    // Stories look tappable
    const style = doc.createElement("style");
    style.textContent = `[data-stories] > * { cursor: pointer; }`;
    doc.head.appendChild(style);

    // The feed's bottom bar changed the page: show its first section
    const onFeedPage = (e: Event) => {
      const next = (e as CustomEvent<PageId>).detail;
      showPage(next, firstSection(next).id, true);
    };

    // A zoomable photo was clicked in the feed
    const onZoom = (e: Event) => setZoom((e as CustomEvent<ZoomImage>).detail);

    win.addEventListener("scroll", onScroll, { passive: true });
    win.addEventListener("feed:page", onFeedPage);
    win.addEventListener("feed:zoom", onZoom);
    doc.addEventListener("click", onClick);
    doc.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      style.remove();
      win.removeEventListener("scroll", onScroll);
      win.removeEventListener("feed:page", onFeedPage);
      win.removeEventListener("feed:zoom", onZoom);
      doc.removeEventListener("click", onClick);
      doc.removeEventListener("keydown", onKey);
    };
  }, [frame, frameLoads, syncFromFeed, onKey, goTo, feedGuard, showPage]);

  // Highlight the active step on the feed's "next steps" post
  useEffect(() => {
    const doc = frame()?.doc;
    if (!doc || frameLoads === 0) return;
    const step = futures.findIndex((s) => s.id === currentId) + 1;
    if (!step) return;
    const style = doc.createElement("style");
    style.textContent = `
      [data-step-item] { opacity: .45; }
      [data-step-item="${step}"] { opacity: 1; background: rgba(255,255,255,.25); }
    `;
    doc.head.appendChild(style);
    return () => style.remove();
  }, [frame, frameLoads, currentId]);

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
      {/* ------------------------------ Panel ------------------------------ */}
      <section className="relative flex min-h-0 flex-col border-r border-[#efefef] bg-white py-8 pl-16 pr-14 [@media(max-height:800px)]:py-5 max-[900px]:border-r-0 max-[900px]:px-6">
        <header className="mb-4 flex items-center gap-3 [@media(max-height:800px)]:mb-2">
          <Ring size={40}>
            <Image
              src={TEACUP}
              width={36}
              height={36}
              alt=""
              className="h-full w-full rounded-full object-cover"
            />
          </Ring>
          <div className="leading-tight">
            <div className="text-[15px] font-semibold">team_tea_time</div>
            <div className="text-[13px] text-[#737373]">
              UCRE · AI Labeling · Tea Time
            </div>
          </div>
        </header>

        {/* Every section stacked, one screen each. Scroll snapping makes each
            one click into place; scroll-snap-stop keeps a fast flick from
            skipping past a section. */}
        <div
          ref={panelRef}
          onScroll={onPanelScroll}
          className="relative mt-5 min-h-0 flex-1 snap-y snap-mandatory overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [@media(max-height:800px)]:mt-3 max-[900px]:h-[75vh] max-[900px]:flex-none"
        >
          {SECTIONS.filter((s) => s.page === page).map((s) => (
            <div
              key={s.id}
              data-section-id={s.id}
              aria-current={s.id === currentId || undefined}
              className="min-h-full snap-start snap-always pb-6 pr-2 pt-2"
            >
              {s.kind === "intro" && <IntroView section={s} />}
              {(s.kind === "label" || s.kind === "info") && (
                <PostView section={s} />
              )}
              {s.kind === "future" && <StoryView section={s} />}
            </div>
          ))}
        </div>

        <ProgressRail
          page={page}
          currentId={currentId}
          onPick={(id) => goTo(id)}
        />

        <footer className="mt-4 text-[13px] text-[#737373]">
          Scroll either side or use <Kbd>↑</Kbd> <Kbd>↓</Kbd> · Switch pages
          with the phone&apos;s bottom bar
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

      {zoom && <Lightbox image={zoom} onClose={() => setZoom(null)} />}
    </div>
  );
}

/* -------------------------------- Lightbox -------------------------------- */

type ZoomImage = { src: string; width: number; height: number; alt: string };

// A photo from the feed, full size over the whole page. Click the photo to
// zoom in on that spot (drag or scroll to move around), click again to zoom
// out. Click outside it, the X, or press Escape to close.
function Lightbox({
  image,
  onClose,
}: {
  image: ZoomImage;
  onClose: () => void;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  // Where the photo was clicked, as fractions of its size, while zoomed in
  const [zoomed, setZoomed] = useState<{ fx: number; fy: number } | null>(null);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  // Zoomed in: bring the clicked spot to the middle of the screen
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box || !zoomed) return;
    box.scrollLeft = zoomed.fx * box.scrollWidth - box.clientWidth / 2;
    box.scrollTop = zoomed.fy * box.scrollHeight - box.clientHeight / 2;
  }, [zoomed]);

  const onImageClick = (e: React.MouseEvent<HTMLImageElement>) => {
    if (drag.current?.moved) return; // the end of a drag, not a click
    if (zoomed) return setZoomed(null);
    const r = e.currentTarget.getBoundingClientRect();
    setZoomed({
      fx: (e.clientX - r.left) / r.width,
      fy: (e.clientY - r.top) / r.height,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={image.alt}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm"
    >
      <div
        ref={boxRef}
        className={`absolute inset-0 overflow-auto overscroll-contain ${zoomed ? "cursor-grab active:cursor-grabbing" : ""}`}
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, y: e.clientY, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!zoomed || !d || e.buttons !== 1) return;
          const dx = e.clientX - d.x;
          const dy = e.clientY - d.y;
          if (Math.abs(dx) + Math.abs(dy) > 4) d.moved = true;
          boxRef.current?.scrollBy(-dx, -dy);
          d.x = e.clientX;
          d.y = e.clientY;
        }}
      >
        <div
          className={`flex min-h-full items-center justify-center ${zoomed ? "w-max p-10" : "min-w-full p-16"}`}
          onClick={(e) =>
            e.target === e.currentTarget && !drag.current?.moved && onClose()
          }
        >
          <Image
            src={image.src}
            width={image.width}
            height={image.height}
            alt={image.alt}
            unoptimized
            draggable={false}
            onClick={onImageClick}
            className={`select-none rounded-lg shadow-2xl ${zoomed ? "max-w-none cursor-zoom-out" : "h-auto max-h-[calc(100dvh-8rem)] w-auto max-w-full cursor-zoom-in"}`}
            style={zoomed ? { width: "220vw", height: "auto" } : undefined}
          />
        </div>
      </div>

      <button
        type="button"
        autoFocus
        onClick={onClose}
        aria-label="Close"
        className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        >
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>

      <p className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-4 py-1.5 text-[13px] text-white/85">
        {zoomed
          ? "Drag to move around · Click to zoom out"
          : "Click to zoom in"}{" "}
        · Esc to close
      </p>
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
        {label}
        {topic && (
          <>
            {" "}
            <span className="text-[#c7c7c7]">·</span> {topic}
          </>
        )}
      </div>

      {section.stats && (
        <div className="mb-4 flex flex-wrap gap-x-8 gap-y-2">
          {section.stats.map((st) => (
            <Stat key={st.label} value={st.value} label={st.label} />
          ))}
        </div>
      )}

      <Title>{section.title}</Title>
      {section.lede && <Lede>{section.lede}</Lede>}

      {section.recommendation && (
        <div
          className="mb-4 rounded-2xl p-[1.5px]"
          style={{ background: IG_GRADIENT }}
        >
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
            <div
              key={i}
              className="rounded-2xl bg-white/15 px-5 py-4 backdrop-blur-sm"
            >
              <h3 className="mb-1.5 text-xs font-bold uppercase tracking-[0.1em] text-white/75">
                {b.title}
              </h3>
              <p className="text-[clamp(13px,min(1.1vw,2.1vh),16px)] leading-snug">
                {b.body}
              </p>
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
            <p className="text-[clamp(13px,min(1.1vw,2.1vh),16px)] leading-snug">
              {b.body}
            </p>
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

// Small grey dots down the right edge of the panel, one per section of the
// current page. Filled = viewed so far (up to the current section), hollow =
// still ahead.
function ProgressRail({
  page,
  currentId,
  onPick,
}: {
  page: PageId;
  currentId: string;
  onPick: (id: string) => void;
}) {
  const sections = SECTIONS.filter((s) => s.page === page);
  const currentIndex = sections.findIndex((s) => s.id === currentId);
  return (
    <nav
      aria-label="Sections"
      className="absolute right-6 top-1/2 flex -translate-y-1/2 flex-col items-center max-[900px]:hidden"
    >
      {sections.map((s, i) => {
        const filled = i <= currentIndex;
        const firstFuture =
          s.kind === "future" && sections[i - 1]?.kind !== "future";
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

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded border border-b-2 border-[#dbdbdb] bg-white px-1.5 py-px font-sans text-xs">
      {children}
    </kbd>
  );
}
