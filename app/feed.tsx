"use client";

import Image from "next/image";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  CURRENT_USER,
  POSTS,
  STORIES,
  SUGGESTIONS,
  TEACUP,
  type Comment,
  type Post,
} from "./data";
import type { PageId } from "./_presentation/sections";
import { countComments } from "./comments/build";

// Only liking is wired up. Every other control is visual only for now.

// Comments show as an icon and a count but can't be opened, and no
// comments are previewed under posts. Set to true to bring them back.
const COMMENTS_ACTIVE = false;

// The feed has three pages, switched with the bottom bar. The presentation
// around it follows along through two window events:
//   "feed:page"     – sent here when the bottom bar changes the page
//   "feed:set-page" – received from the presentation to change the page
export function Feed() {
  const [page, setPage] = useState<PageId>("home");

  // A new page starts at the top
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.dataset.page = page;
  }, [page]);

  useEffect(() => {
    const onSetPage = (e: Event) => setPage((e as CustomEvent<PageId>).detail);
    window.addEventListener("feed:set-page", onSetPage);
    return () => window.removeEventListener("feed:set-page", onSetPage);
  }, []);

  function navigate(next: PageId) {
    if (next === page) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setPage(next);
    window.dispatchEvent(new CustomEvent("feed:page", { detail: next }));
  }

  const posts = POSTS.filter((p) => p.page === page);

  return (
    <div className="min-h-full bg-surface text-foreground text-sm">
      <SideNav />
      <MobileTopBar page={page} />

      <div className="md:pl-[72px] lg:pl-[244px]">
        <div className="mx-auto flex max-w-[1015px] justify-center gap-16 px-0 pb-16 pt-14 sm:px-4 md:pb-8 md:pt-8">
          <main className="w-full max-w-[470px]">
            {/* On every page. Tapping a story opens its next step on the
                insights page (see the presentation). */}
            <Stories />
            <div className="mt-4 flex flex-col">
              {posts.map((post, i) =>
                post.card ? (
                  <StepsScroller key={post.id} steps={post.card.items.length}>
                    <PostCard post={post} />
                  </StepsScroller>
                ) : (
                  <PostCard key={post.id} post={post} eager={i === 0} />
                ),
              )}
            </div>
          </main>
          <Suggestions />
        </div>
      </div>

      <MobileBottomNav page={page} onNavigate={navigate} />
    </div>
  );
}

/* ---------------------------------- Post ---------------------------------- */

function PostCard({ post, eager }: { post: Post; eager?: boolean }) {
  const [liked, setLiked] = useState(false);
  const [burst, setBurst] = useState(0);
  const [comments, setComments] = useState<Comment[]>(post.comments);
  const [likedComments, setLikedComments] = useState<Set<string>>(
    () => new Set(),
  );
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const likes = post.likes + (liked ? 1 : 0);
  const commentCount = post.commentCount ?? countComments(comments);
  const previewComments = comments.slice(0, 2);

  function likeFromMedia() {
    setLiked(true);
    setBurst((n) => n + 1);
  }

  // `threadId` is the top-level comment a reply belongs to. Replies to
  // replies join the same thread, as on Instagram.
  function addComment(text: string, threadId?: string) {
    const comment: Comment = {
      id: `${post.id}-${Date.now()}`,
      username: CURRENT_USER,
      text,
      postedAgo: "now",
      likes: 0,
      replies: [],
    };
    setComments((prev) =>
      threadId
        ? prev.map((c) =>
            c.id === threadId ? { ...c, replies: [...c.replies, comment] } : c,
          )
        : [...prev, comment],
    );
  }

  function toggleCommentLike(id: string) {
    setLikedComments((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <article
      data-post-id={post.id}
      className="border-b border-line pb-4 mb-4 sm:mb-5"
    >
      <header className="flex items-center gap-3 px-3 py-2 sm:px-0">
        <Avatar size={32} src={post.avatar} ring />
        <div className="min-w-0 flex-1 leading-tight">
          <div className="flex items-center gap-1">
            <span className="font-semibold">{post.username}</span>
            <span className="text-muted">• {post.postedAgo}</span>
          </div>
          <PostSubtitle location={post.location} madeWithAi={post.madeWithAi} />
        </div>
        <IconButton label="More options">
          <MoreIcon />
        </IconButton>
      </header>

      <div
        className="relative w-full select-none overflow-hidden bg-placeholder sm:rounded"
        onDoubleClick={likeFromMedia}
      >
        {post.labelDesign ? (
          <LabelDesign design={post.labelDesign} />
        ) : post.card ? (
          <PostTextCard card={post.card} />
        ) : post.image ? (
          <Image
            src={post.image.src}
            width={post.image.width}
            height={post.image.height}
            alt={post.image.alt}
            sizes="(min-width: 640px) 470px, 100vw"
            loading={eager ? "eager" : "lazy"}
            draggable={false}
            className="block h-auto w-full"
          />
        ) : null}
        {burst > 0 && (
          <div
            key={burst}
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <HeartIcon
              filled
              className="h-24 w-24 animate-heart-pop text-white drop-shadow-lg"
            />
          </div>
        )}
      </div>

      <div className="px-3 sm:px-0">
        <div className="flex items-center pt-2">
          <IconButton
            label={liked ? "Unlike" : "Like"}
            onClick={() => setLiked((v) => !v)}
            className="-ml-2"
          >
            <HeartIcon
              filled={liked}
              className={
                liked ? "animate-like-bump text-[#ff3040]" : "hover:text-muted"
              }
            />
          </IconButton>
          {COMMENTS_ACTIVE ? (
            <button
              type="button"
              aria-label={`View ${commentCount} comments`}
              onClick={() => setCommentsOpen(true)}
              className="flex items-center gap-1.5 p-2 hover:text-muted"
            >
              <CommentIcon />
              {commentCount > 0 && (
                <span className="font-semibold">
                  {commentCount.toLocaleString("en-US")}
                </span>
              )}
            </button>
          ) : (
            <span
              aria-label={`${commentCount} comments`}
              className="flex items-center gap-1.5 p-2"
            >
              <CommentIcon />
              {commentCount > 0 && (
                <span className="font-semibold">
                  {commentCount.toLocaleString("en-US")}
                </span>
              )}
            </span>
          )}
          {post.shareConfirm ? (
            <span className="relative">
              <ClickHereDown />
              <IconButton
                label="Share"
                onClick={() => setShareOpen(true)}
                className="hover:text-muted"
              >
                <ShareIcon />
              </IconButton>
            </span>
          ) : (
            <IconButton label="Share">
              <ShareIcon />
            </IconButton>
          )}
          <IconButton label="Save" className="ml-auto -mr-2">
            <SaveIcon />
          </IconButton>
        </div>

        <div className="font-semibold">
          {likes.toLocaleString("en-US")} {likes === 1 ? "like" : "likes"}
        </div>

        <p className="mt-1 break-words">
          <span className="mr-1 font-semibold">{post.username}</span>
          <Caption text={post.caption} />
        </p>

        {COMMENTS_ACTIVE && commentCount > previewComments.length && (
          <button
            type="button"
            onClick={() => setCommentsOpen(true)}
            className="mt-1 text-muted"
          >
            View all {commentCount.toLocaleString("en-US")} comments
          </button>
        )}

        {COMMENTS_ACTIVE && previewComments.length > 0 && (
          <ul className="mt-1 flex flex-col gap-0.5">
            {previewComments.map((c) => (
              <li key={c.id} className="flex items-center gap-2">
                <p className="min-w-0 flex-1 break-words">
                  <span className="mr-1 font-semibold">{c.username}</span>
                  {c.text}
                </p>
                <CommentLikeButton
                  liked={likedComments.has(c.id)}
                  onClick={() => toggleCommentLike(c.id)}
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      {post.shareConfirm && shareOpen && (
        <ShareConfirmDialog
          {...post.shareConfirm}
          onClose={() => setShareOpen(false)}
        />
      )}

      <CommentsSheet
        open={COMMENTS_ACTIVE && commentsOpen}
        onClose={() => setCommentsOpen(false)}
        post={post}
        comments={comments}
        likedComments={likedComments}
        onToggleLike={toggleCommentLike}
        onAdd={addComment}
      />
    </article>
  );
}

// When a post has both a location and the AI label, they share one line
// and cross-fade every few seconds. Both stay in the DOM so screen
// readers always get both.
function PostSubtitle({
  location,
  madeWithAi,
}: {
  location?: string;
  madeWithAi?: boolean;
}) {
  const [showAi, setShowAi] = useState(false);
  const rotates = Boolean(location && madeWithAi);

  useEffect(() => {
    if (!rotates) return;
    const id = setInterval(() => setShowAi((v) => !v), 3000);
    return () => clearInterval(id);
  }, [rotates]);

  if (!location && !madeWithAi) return null;
  if (!rotates) {
    return (
      <div className="truncate text-xs">{location ?? <MadeWithAiLabel />}</div>
    );
  }

  const fade =
    "col-start-1 row-start-1 truncate transition-opacity duration-500 motion-reduce:transition-none";
  return (
    <div className="grid text-xs">
      <span className={`${fade} ${showAi ? "opacity-0" : "opacity-100"}`}>
        {location}
      </span>
      <span className={`${fade} ${showAi ? "opacity-100" : "opacity-0"}`}>
        <MadeWithAiLabel />
      </span>
    </div>
  );
}

function MadeWithAiLabel() {
  return (
    <span className="inline-flex items-center gap-1">
      <SparkleIcon />
      Made with AI
    </span>
  );
}

/* -------------------------------- Comments -------------------------------- */

const QUICK_EMOJIS = ["❤️", "🙌", "🔥", "👏", "😢", "😍", "😮", "😂"];

// Bottom sheet on phones, centered dialog from md up. Uses the native
// <dialog> so Escape, focus trapping and the backdrop come for free.
function CommentsSheet({
  open,
  onClose,
  post,
  comments,
  likedComments,
  onToggleLike,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  post: Post;
  comments: Comment[];
  likedComments: Set<string>;
  onToggleLike: (id: string) => void;
  onAdd: (text: string, threadId?: string) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listEndRef = useRef<HTMLDivElement>(null);
  const scrollToEnd = useRef(false);
  const [draft, setDraft] = useState("");
  const [replyingTo, setReplyingTo] = useState<{
    threadId: string;
    username: string;
  } | null>(null);
  const [openThreads, setOpenThreads] = useState<Set<string>>(() => new Set());
  const canPost = draft.trim().length > 0;
  const headerRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // Swipe down to close on phones. A drag can start on the header, or on
  // the comment list once it's scrolled to the top, so scrolling still works.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    let start: { y: number; time: number } | null = null;
    let engaged = false;
    let offset = 0;

    function onStart(e: TouchEvent) {
      if (window.matchMedia("(min-width: 768px)").matches) return;
      const target = e.target as Node;
      const fromHeader = headerRef.current?.contains(target);
      const list = listRef.current;
      const fromListTop = list?.contains(target) && list.scrollTop <= 0;
      if (!fromHeader && !fromListTop) return;
      start = { y: e.touches[0].clientY, time: e.timeStamp };
      engaged = false;
    }

    function onMove(e: TouchEvent) {
      if (!start) return;
      const dy = e.touches[0].clientY - start.y;
      if (!engaged) {
        // Moving up first means the user wants to scroll, not close.
        if (dy <= 0) {
          start = null;
          return;
        }
        engaged = true;
        setDragging(true);
      }
      e.preventDefault();
      offset = Math.max(0, dy);
      setDragY(offset);
    }

    function onEnd(e: TouchEvent) {
      if (!start) return;
      const velocity = offset / Math.max(1, e.timeStamp - start.time);
      start = null;
      if (!engaged) return;
      engaged = false;
      setDragging(false);
      if (offset > 120 || velocity > 0.6) {
        setDragY(dialog!.offsetHeight);
        // Close once it has slid away, then reset for the next open.
        window.setTimeout(() => {
          onCloseRef.current();
          setDragY(0);
        }, 200);
      } else {
        setDragY(0);
      }
      offset = 0;
    }

    dialog.addEventListener("touchstart", onStart, { passive: true });
    dialog.addEventListener("touchmove", onMove, { passive: false });
    dialog.addEventListener("touchend", onEnd);
    dialog.addEventListener("touchcancel", onEnd);
    return () => {
      dialog.removeEventListener("touchstart", onStart);
      dialog.removeEventListener("touchmove", onMove);
      dialog.removeEventListener("touchend", onEnd);
      dialog.removeEventListener("touchcancel", onEnd);
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // On phones, open to the comments rather than straight into typing,
      // which would pull up the keyboard and cover most of the sheet.
      if (window.matchMedia("(min-width: 768px)").matches) {
        inputRef.current?.focus();
      } else {
        dialog.focus();
      }
      document.body.style.overflow = "hidden";
    } else if (!open && dialog.open) {
      dialog.close();
    }
    if (!open) document.body.style.overflow = "";
  }, [open]);

  // Keep a freshly posted top-level comment in view. Replies show up
  // inline under the comment being replied to, so they need no scroll.
  useEffect(() => {
    if (!scrollToEnd.current) return;
    scrollToEnd.current = false;
    listEndRef.current?.scrollIntoView({ block: "end" });
  }, [comments.length]);

  function setThreadOpen(threadId: string, isOpen: boolean) {
    setOpenThreads((prev) => {
      const next = new Set(prev);
      if (isOpen) next.add(threadId);
      else next.delete(threadId);
      return next;
    });
  }

  function startReply(threadId: string, username: string) {
    setReplyingTo({ threadId, username });
    setDraft(`@${username} `);
    setThreadOpen(threadId, true);
    inputRef.current?.focus();
  }

  function cancelReply() {
    setReplyingTo(null);
    setDraft("");
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    if (!replyingTo) scrollToEnd.current = true;
    onAdd(text, replyingTo?.threadId);
    setDraft("");
    setReplyingTo(null);
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      aria-label="Comments"
      tabIndex={-1}
      style={dragY ? { transform: `translateY(${dragY}px)` } : undefined}
      className={`${dragging ? "" : "transition-transform duration-200 ease-out motion-reduce:transition-none"} m-0 mt-auto outline-none h-[80dvh] max-h-none w-full max-w-none overflow-hidden rounded-t-2xl bg-surface p-0 text-sm text-foreground backdrop:bg-black/60 md:m-auto md:h-[min(80vh,640px)] md:w-[500px] md:rounded-xl`}
    >
      <div className="flex h-full flex-col">
        <header
          ref={headerRef}
          className="relative flex touch-none items-center justify-center border-b border-line py-3 md:touch-auto"
        >
          <div className="absolute top-1.5 h-1 w-10 rounded-full bg-line md:hidden" />
          <h2 className="font-semibold">Comments</h2>
          <button
            type="button"
            aria-label="Close comments"
            onClick={onClose}
            className="absolute right-2 p-2"
          >
            <CloseIcon />
          </button>
        </header>

        <div
          ref={listRef}
          className="flex-1 overflow-y-auto overscroll-contain px-4 py-3"
        >
          <div className="flex gap-3 border-b border-line pb-4">
            <Avatar size={32} src={post.avatar} />
            <p className="min-w-0 flex-1 break-words">
              <span className="mr-1 font-semibold">{post.username}</span>
              <Caption text={post.caption} />
              <span className="mt-1 block text-xs text-muted">
                {post.postedAgo}
              </span>
            </p>
          </div>

          {comments.length === 0 ? (
            <p className="py-10 text-center text-muted">
              No comments yet. Start the conversation.
            </p>
          ) : (
            <ul className="flex flex-col gap-4 pt-4">
              {comments.map((c) => (
                <CommentItem
                  key={c.id}
                  comment={c}
                  avatarSize={32}
                  liked={likedComments.has(c.id)}
                  onToggleLike={() => onToggleLike(c.id)}
                  onReply={() => startReply(c.id, c.username)}
                >
                  {c.replies.length > 0 && (
                    <div className="mt-2">
                      <button
                        type="button"
                        aria-expanded={openThreads.has(c.id)}
                        onClick={() =>
                          setThreadOpen(c.id, !openThreads.has(c.id))
                        }
                        className="flex items-center gap-3 text-xs font-semibold text-muted hover:text-foreground"
                      >
                        <span className="h-px w-6 bg-muted" aria-hidden />
                        {openThreads.has(c.id)
                          ? "Hide replies"
                          : `View replies (${c.replies.length})`}
                      </button>
                      {openThreads.has(c.id) && (
                        <ul className="mt-3 flex flex-col gap-3">
                          {c.replies.map((r) => (
                            <CommentItem
                              key={r.id}
                              comment={r}
                              avatarSize={24}
                              liked={likedComments.has(r.id)}
                              onToggleLike={() => onToggleLike(r.id)}
                              onReply={() => startReply(c.id, r.username)}
                            />
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </CommentItem>
              ))}
            </ul>
          )}
          <div ref={listEndRef} />
        </div>

        {replyingTo && (
          <div className="flex items-center justify-between border-t border-line bg-placeholder px-4 py-2 text-xs text-muted">
            <span>Replying to {replyingTo.username}</span>
            <button
              type="button"
              onClick={cancelReply}
              className="font-semibold hover:text-foreground"
            >
              Cancel
            </button>
          </div>
        )}

        <div className="border-t border-line pb-[max(0.5rem,env(safe-area-inset-bottom))] md:pb-0">
          {/* Quick reactions, like the row above Instagram's mobile composer. */}
          <div className="flex justify-between px-5 pt-2 text-xl md:hidden">
            {QUICK_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                aria-label={`Add ${emoji}`}
                onClick={() => setDraft((d) => d + emoji)}
                className="leading-none"
              >
                {emoji}
              </button>
            ))}
          </div>
          <form
            onSubmit={submit}
            className="flex items-center gap-3 px-4 py-2 md:py-3"
          >
            <Avatar size={32} />
            <div className="flex min-w-0 flex-1 items-center rounded-full border border-line px-4 md:rounded-none md:border-0 md:px-0">
              <input
                ref={inputRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Add a comment for ${post.username}…`}
                aria-label={`Add a comment to ${post.username}'s post`}
                maxLength={2200}
                className="min-w-0 flex-1 bg-transparent py-2 text-base outline-none placeholder:text-muted md:py-1 md:text-sm"
              />
              <button
                type="submit"
                disabled={!canPost}
                className="ml-2 font-semibold text-[#0095f6] hover:text-foreground disabled:opacity-40 disabled:hover:text-[#0095f6] max-md:disabled:hidden"
              >
                Post
              </button>
            </div>
          </form>
        </div>
      </div>
    </dialog>
  );
}

function CommentItem({
  comment,
  avatarSize,
  liked,
  onToggleLike,
  onReply,
  children,
}: {
  comment: Comment;
  avatarSize: number;
  liked: boolean;
  onToggleLike: () => void;
  onReply: () => void;
  children?: ReactNode;
}) {
  const likes = comment.likes + (liked ? 1 : 0);
  return (
    <li className="flex gap-3">
      <Avatar size={avatarSize} />
      <div className="min-w-0 flex-1">
        <p className="break-words">
          <span className="mr-1 font-semibold">{comment.username}</span>
          {comment.text}
        </p>
        <div className="mt-1 flex items-center gap-3 text-xs text-muted">
          <span>{comment.postedAgo}</span>
          {likes > 0 && (
            <span className="font-semibold">
              {likes.toLocaleString("en-US")} {likes === 1 ? "like" : "likes"}
            </span>
          )}
          <button
            type="button"
            onClick={onReply}
            className="font-semibold hover:text-foreground"
          >
            Reply
          </button>
        </div>
        {children}
      </div>
      <div className="pt-1">
        <CommentLikeButton liked={liked} onClick={onToggleLike} />
      </div>
    </li>
  );
}

function CommentLikeButton({
  liked,
  onClick,
}: {
  liked: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={liked ? "Unlike comment" : "Like comment"}
      aria-pressed={liked}
      onClick={onClick}
      className="flex shrink-0 items-center justify-center"
    >
      <svg
        viewBox="0 0 24 24"
        width={14}
        height={14}
        fill={liked ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinejoin="round"
        className={`h-3.5 w-3.5 ${
          liked
            ? "animate-like-bump text-[#ff3040]"
            : "text-muted hover:text-foreground"
        }`}
        aria-hidden
      >
        <path d={HEART_PATH} />
      </svg>
    </button>
  );
}

/* ------------------------------ Steps scroller ----------------------------- */

// Lets one post be scrolled through in steps: the post sticks under the top
// bar while an empty spacer scrolls past, half a screen per extra step. The
// presentation reads how far through the spacer the feed is (via
// data-steps) to pick the step.
function StepsScroller({
  steps,
  children,
}: {
  steps: number;
  children: ReactNode;
}) {
  return (
    <div data-steps={steps}>
      <div data-steps-sticky className="sticky top-14 md:top-0">
        {children}
      </div>
      <div aria-hidden style={{ height: `${(steps - 1) * 50}dvh` }} />
    </div>
  );
}

/* ------------------------------ Label designs ------------------------------ */

// Proposed AI-label designs, one component per option.
function LabelDesign({ design }: { design: NonNullable<Post["labelDesign"]> }) {
  switch (design.option) {
    case "corner-badge":
      return <CornerBadgeDesign headline={design.headline} />;
    case "filter-toggle":
      return <FilterToggleDesign headline={design.headline} />;
    case "share-reminder":
    case "headline":
      return <HeadlineDesign headline={design.headline} />;
    case "blur-gate":
      return (
        <BlurGateDesign
          headline={design.headline}
          statement={
            design.details?.title ?? "This content was created with AI"
          }
        />
      );
    case "info-badge":
      return (
        <InfoBadgeDesign headline={design.headline} details={design.details} />
      );
  }
}

// Option: for high-stakes content. The post starts blurred behind a
// statement and a "View Anyway" button. Clicking it clears the blur and
// shows the post with the corner badge from "corner-badge", which stays.
// Scrolling the post out of view blurs it again.
function BlurGateDesign({
  headline,
  statement,
}: {
  headline: string;
  statement: string;
}) {
  const [revealed, setRevealed] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Blur again once the post is fully scrolled out of view, so it is
  // blurred whenever someone comes back to it.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || !revealed) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setRevealed(false);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [revealed]);

  return (
    <div ref={rootRef} className="relative overflow-hidden">
      <div
        aria-hidden={!revealed}
        className={`transition-[filter,transform] duration-500 ease-out motion-reduce:transition-none ${
          revealed ? "" : "scale-110 blur-2xl"
        }`}
      >
        <CornerBadgeDesign headline={headline} />
      </div>

      <div
        className={`absolute inset-0 flex flex-col items-center justify-center gap-5 bg-black/35 px-8 text-center text-white transition-opacity duration-500 motion-reduce:transition-none ${
          revealed ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
        onDoubleClick={(e) => e.stopPropagation()}
      >
        <AiBadgeIcon size="lg" />
        <p className="text-[26px] font-bold leading-tight tracking-[-0.01em]">
          {statement}
        </p>
        <button
          type="button"
          tabIndex={revealed ? -1 : 0}
          onClick={() => setRevealed(true)}
          className="rounded-full border-2 border-white px-6 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-white hover:text-[#0a1a4a]"
        >
          View Anyway
        </button>
      </div>
    </div>
  );
}

// Option: just the headline. Used with a post's shareConfirm, where the
// share button itself is the design.
function HeadlineDesign({ headline }: { headline: string }) {
  return (
    <div
      className="flex aspect-[4/5] w-full items-center justify-center px-8"
      style={{ background: DESIGN_BG }}
    >
      <p className="text-center text-[28px] font-bold leading-tight tracking-[-0.01em] text-white">
        {headline}
      </p>
    </div>
  );
}

// "Click here" with an arrow curving down to the button below it. Sits
// just above the share button, over the bottom of the post.
function ClickHereDown() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute bottom-[calc(100%-4px)] left-1/2 flex items-start gap-1 text-white"
    >
      <svg
        viewBox="0 0 40 40"
        className="h-10 w-10 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M36 6C20 6 10 14 6 34" />
        <path d="M2 26l4 8 7-6" />
      </svg>
      <span className="-mt-1 whitespace-nowrap -rotate-6 text-[17px] font-semibold italic">
        Click here
      </span>
    </span>
  );
}

// Confirmation before sharing. Covers the feed; clicking outside the card
// or pressing Escape closes it, as does Continue.
function ShareConfirmDialog({
  title,
  body,
  onClose,
}: {
  title: string;
  body: string;
  onClose: () => void;
}) {
  const titleId = useId();
  const continueRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    continueRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 px-10 animate-ai-popup-in motion-reduce:animate-none"
      onClick={onClose}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[300px] overflow-hidden rounded-2xl bg-white text-center text-[#0a1a4a] shadow-[0_20px_48px_-12px_rgba(0,0,0,0.6)]"
      >
        <div className="px-6 pb-5 pt-6">
          <h3 id={titleId} className="mb-2 text-lg font-bold leading-snug">
            {title}
          </h3>
          <p className="text-sm leading-snug text-[#0a1a4a]/75">{body}</p>
        </div>
        <button
          ref={continueRef}
          type="button"
          onClick={onClose}
          className="block w-full bg-[#2b4fa3] py-3.5 text-[15px] font-semibold text-white hover:bg-[#244591] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/70"
        >
          Continue
        </button>
      </div>
    </div>
  );
}

// Option: the corner badge from "corner-badge", but clickable. It adds a
// chevron, a "Click here" hint points at it, and clicking
// opens a small popup explaining how AI was used. The popup closes with its
// X, a click anywhere else, or Escape.
function InfoBadgeDesign({
  headline,
  details,
}: {
  headline: string;
  details?: { title: string; body: string };
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      className="relative flex aspect-[4/5] w-full items-center justify-center px-8"
      style={{ background: DESIGN_BG }}
    >
      <p className="text-center text-[28px] font-bold leading-tight tracking-[-0.01em] text-white">
        {headline}
      </p>

      {/* "Click here" hint, pointing up at the badge */}
      {!open && (
        <div
          aria-hidden
          className="pointer-events-none absolute right-[92px] top-[70px] flex items-end gap-1 text-white"
        >
          <span className="mb-0.5 -rotate-6 text-[17px] font-semibold italic">
            Click here
          </span>
          <svg
            viewBox="0 0 40 40"
            className="h-10 w-10"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 34C18 34 28 26 32 8" />
            <path d="M25 13l7-6 3 9" />
          </svg>
        </div>
      )}

      <div
        ref={wrapRef}
        className="absolute right-4 top-4 flex flex-col items-end"
      >
        <button
          type="button"
          aria-expanded={open}
          aria-haspopup="dialog"
          onClick={() => setOpen((v) => !v)}
          onDoubleClick={(e) => e.stopPropagation()}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white py-1.5 pl-1.5 pr-3 text-[15px] font-semibold text-[#0a1a4a] shadow-[0_6px_20px_-6px_rgba(0,0,0,0.5)] transition-transform hover:scale-[1.03] active:scale-[0.97]"
        >
          <AiBadgeIcon />
          Made with AI
          <svg
            viewBox="0 0 12 12"
            aria-hidden
            className={`h-3 w-3 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2.5 4.5 6 8l3.5-3.5" />
          </svg>
        </button>

        {open && details && (
          <div
            role="dialog"
            aria-labelledby={titleId}
            onDoubleClick={(e) => e.stopPropagation()}
            className="relative mt-3 w-64 rounded-2xl bg-white p-4 text-left text-[#0a1a4a] shadow-[0_12px_32px_-8px_rgba(0,0,0,0.55)] animate-ai-popup-in motion-reduce:animate-none"
          >
            {/* Caret pointing up at the badge */}
            <span
              aria-hidden
              className="absolute -top-1.5 right-8 h-3 w-3 rotate-45 bg-white"
            />
            <button
              type="button"
              aria-label="Close"
              onClick={() => setOpen(false)}
              className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full text-[#0a1a4a]/60 hover:bg-[#0a1a4a]/5 hover:text-[#0a1a4a]"
            >
              <svg
                viewBox="0 0 12 12"
                aria-hidden
                className="h-3 w-3"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
              >
                <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" />
              </svg>
            </button>
            <h3
              id={titleId}
              className="mb-1.5 pr-6 text-[17px] font-bold leading-snug"
            >
              {details.title}
            </h3>
            <p className="text-sm leading-snug text-[#0a1a4a]/80">
              {details.body}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// Background shared by the label designs: deep blue, lighter at the top.
const DESIGN_BG =
  "linear-gradient(180deg, #2b4fa3 0%, #142c6e 45%, #0a1a4a 100%)";

// Option: a question above a big switch. A cursor moves in and clicks it,
// the switch turns on, the cursor leaves, then the switch resets. All parts
// share one 5s loop (see the ai-filter-* animations in globals.css).
function FilterToggleDesign({ headline }: { headline: string }) {
  return (
    <div
      className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-8 px-8"
      style={{ background: DESIGN_BG }}
    >
      <p className="text-center text-[28px] font-bold leading-tight tracking-[-0.01em] text-white">
        {headline}
      </p>
      <div
        className="relative"
        role="img"
        aria-label="A switch being turned on"
      >
        {/* Track */}
        <div className="h-12 w-[84px] rounded-full bg-white/25 p-1 animate-ai-filter-track motion-reduce:animate-none">
          {/* Knob */}
          <div className="h-10 w-10 rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.3)] animate-ai-filter-knob motion-reduce:animate-none" />
        </div>
        {/* Click ripple, centered on the switch */}
        <span
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 -ml-6 -mt-6 h-12 w-12 rounded-full border-2 border-white opacity-0 animate-ai-filter-ripple motion-reduce:hidden"
        />
        {/* Arrow cursor, its tip on the switch's center. Drawn larger than
            a real cursor so it isn't mistaken for one. */}
        <svg
          viewBox="0 0 24 24"
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-12 w-12 origin-top-left opacity-0 drop-shadow-[0_3px_6px_rgba(0,0,0,0.45)] animate-ai-filter-cursor motion-reduce:hidden"
        >
          <path
            d="M2 1.5v18.2l5-4.6 3.3 7.4 3.4-1.5-3.3-7.3H17L2 1.5Z"
            fill="white"
            stroke="#0a1a4a"
            strokeWidth={1.4}
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}

// Option: a large "Made with AI" badge in the top-right corner. The badge
// stays still; the motion is all in its icon: the big star gently swells
// and the small star twinkles out of step with it.
function CornerBadgeDesign({ headline }: { headline: string }) {
  return (
    <div
      className="relative flex aspect-[4/5] w-full items-center justify-center px-8"
      style={{ background: DESIGN_BG }}
    >
      <span className="absolute right-4 top-4 inline-flex items-center gap-2.5 rounded-full bg-white py-1.5 pl-1.5 pr-4 text-[15px] font-semibold text-[#0a1a4a] shadow-[0_6px_20px_-6px_rgba(0,0,0,0.5)]">
        <AiBadgeIcon />
        Made with AI
      </span>
      <p className="text-center text-[28px] font-bold leading-tight tracking-[-0.01em] text-white">
        {headline}
      </p>
    </div>
  );
}

// Three stars: the big one gently swells, the two small ones twinkle in turn.
function AiBadgeIcon({ size = "md" }: { size?: "md" | "lg" }) {
  const large = size === "lg";
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full bg-white text-[#2b4fa3] ring-[#2b4fa3]/20 ${large ? "h-12 w-12 ring-2" : "h-8 w-8 ring-1"}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className={`overflow-visible ${large ? "h-7 w-7" : "h-5 w-5"}`}
        aria-hidden
      >
        <path
          d="M10 2c.4 4.4 2.6 6.6 7 7-4.4.4-6.6 2.6-7 7-.4-4.4-2.6-6.6-7-7 4.4-.4 6.6-2.6 7-7Z"
          className="origin-[10px_9px] animate-ai-star motion-reduce:animate-none"
        />
        <path
          d="M18.5 13c.2 2.2 1.3 3.3 3.5 3.5-2.2.2-3.3 1.3-3.5 3.5-.2-2.2-1.3-3.3-3.5-3.5 2.2-.2 3.3-1.3 3.5-3.5Z"
          className="origin-[18.5px_16.5px] animate-ai-twinkle motion-reduce:animate-none"
        />
        <path
          d="M19.5 2c.14 1.57.93 2.36 2.5 2.5-1.57.14-2.36.93-2.5 2.5-.14-1.57-.93-2.36-2.5-2.5 1.57-.14 2.36-.93 2.5-2.5Z"
          className="origin-[19.5px_4.5px] animate-ai-twinkle [animation-delay:-1.1s] motion-reduce:animate-none"
        />
      </svg>
    </span>
  );
}

/* ------------------------------ Post text card ----------------------------- */

// Shown in place of a photo. Each row has data-step-item="N" so the
// presentation can highlight the step it is showing.
function PostTextCard({ card }: { card: NonNullable<Post["card"]> }) {
  return (
    <div
      className="flex aspect-[4/5] w-full flex-col justify-center gap-5 px-7 text-white"
      style={{
        background:
          "linear-gradient(160deg, #4f5bd5 0%, #962fbf 35%, #d62976 70%, #fa7e1e 100%)",
      }}
    >
      <div className="text-xs font-semibold uppercase tracking-[0.12em] text-white/75">
        Team Tea Time
      </div>
      <h2 className="text-3xl font-bold leading-tight">{card.title}</h2>
      <ol className="flex flex-col gap-2.5">
        {card.items.map((item, i) => (
          <li
            key={item}
            data-step-item={i + 1}
            className="flex items-start gap-3 rounded-xl bg-white/10 px-4 py-3 text-[15px] font-semibold leading-snug transition-[opacity,background-color] duration-300"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-[#962fbf]">
              {i + 1}
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* --------------------------------- Stories -------------------------------- */

function Stories() {
  return (
    // Five stories that always fit across the row; first and last name
    // stack on two lines so long names show in full.
    <div data-stories className="flex justify-between gap-1 px-3 py-3 sm:px-0">
      {STORIES.map(({ name, avatar }) => {
        const [first, ...rest] = name.split(" ");
        return (
          <div
            key={name}
            className="flex min-w-0 flex-1 flex-col items-center gap-1"
          >
            <Avatar size={56} src={avatar} ring />
            <span className="flex w-full flex-col items-center text-center text-xs leading-4">
              <span className="whitespace-nowrap">{first}</span>
              <span className="whitespace-nowrap">{rest.join(" ")}</span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------- Suggestions ------------------------------ */

function Suggestions() {
  return (
    <aside className="hidden w-[320px] shrink-0 pt-8 xl:block">
      <div className="flex items-center gap-3">
        <Avatar size={44} />
        <div className="min-w-0 flex-1 leading-tight">
          <div className="font-semibold">{CURRENT_USER}</div>
          <div className="text-muted">Lorem Ipsum</div>
        </div>
        <span className="text-xs font-semibold text-[#0095f6]">Switch</span>
      </div>

      <div className="mt-6 mb-3 flex items-center justify-between">
        <span className="font-semibold text-muted">Suggested for you</span>
        <span className="text-xs font-semibold">See all</span>
      </div>

      <ul className="flex flex-col gap-3">
        {SUGGESTIONS.map((s) => (
          <li key={s.username} className="flex items-center gap-3">
            <Avatar size={44} />
            <div className="min-w-0 flex-1 leading-tight">
              <div className="truncate font-semibold">{s.username}</div>
              <div className="truncate text-xs text-muted">{s.reason}</div>
            </div>
            <span className="text-xs font-semibold text-[#0095f6]">Follow</span>
          </li>
        ))}
      </ul>

      <p className="mt-8 text-xs text-muted">
        Lorem · Ipsum · Dolor · Sit · Amet · Consectetur
      </p>
      <p className="mt-4 text-xs uppercase text-muted">© 2026 Lorem Ipsum</p>
    </aside>
  );
}

/* ------------------------------- Navigation ------------------------------- */

const NAV_ITEMS: { label: string; icon: ReactNode; mobile?: boolean }[] = [
  { label: "Home", icon: <HomeIcon />, mobile: true },
  { label: "Search", icon: <SearchIcon /> },
  { label: "Explore", icon: <ExploreIcon />, mobile: true },
  { label: "Reels", icon: <ReelsIcon />, mobile: true },
  { label: "Messages", icon: <MessagesIcon /> },
  { label: "Notifications", icon: <HeartIcon /> },
  { label: "Create", icon: <CreateIcon />, mobile: true },
  { label: "Profile", icon: <Avatar size={24} />, mobile: true },
];

function SideNav() {
  return (
    <nav className="fixed inset-y-0 left-0 z-20 hidden w-[72px] flex-col border-r border-line bg-surface px-3 pb-5 pt-8 md:flex lg:w-[244px]">
      <div className="mb-6 flex h-10 items-center px-3">
        <span className="hidden text-2xl font-semibold italic tracking-tight lg:inline">
          Instagram
        </span>
        <span className="text-2xl font-semibold italic lg:hidden">I</span>
      </div>
      <ul className="flex flex-1 flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <li key={item.label}>
            <NavRow
              label={item.label}
              icon={item.icon}
              active={item.label === "Home"}
            />
          </li>
        ))}
      </ul>
      <NavRow label="More" icon={<MenuIcon />} />
    </nav>
  );
}

function NavRow({
  label,
  icon,
  active,
}: {
  label: string;
  icon: ReactNode;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`flex w-full items-center gap-4 rounded-lg p-3 text-base hover:bg-placeholder ${
        active ? "font-bold" : ""
      }`}
    >
      <span className="flex h-6 w-6 items-center justify-center">{icon}</span>
      <span className="hidden lg:inline">{label}</span>
    </button>
  );
}

// The top bar changes with the page, like Instagram's: the logo on Home, a
// search field on Search, and the handle on Profile.
function MobileTopBar({ page }: { page: PageId }) {
  return (
    <header className="fixed inset-x-0 top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-line bg-surface px-4 md:hidden">
      {page === "home" && (
        <>
          <span className="text-2xl font-semibold italic tracking-tight">
            Instagram
          </span>
          <div className="flex items-center gap-1">
            <IconButton label="Notifications">
              <HeartIcon />
            </IconButton>
            <IconButton label="Messages">
              <MessagesIcon />
            </IconButton>
          </div>
        </>
      )}
      {page === "methods" && (
        <div className="flex h-9 flex-1 items-center gap-2 rounded-lg bg-placeholder px-3 text-muted">
          <SearchIcon />
          <span>Research methods</span>
        </div>
      )}
      {page === "insights" && (
        <>
          <span className="text-xl font-bold tracking-tight">
            team_tea_time
          </span>
          <IconButton label="Menu">
            <MenuIcon />
          </IconButton>
        </>
      )}
    </header>
  );
}

// Three tabs: Home (problem statement and research questions), Search
// (research methods) and Profile (insights). The active tab's icon is
// filled; the profile picture gets a ring.
function MobileBottomNav({
  page,
  onNavigate,
}: {
  page: PageId;
  onNavigate: (page: PageId) => void;
}) {
  const tabs: { page: PageId; label: string; icon: ReactNode }[] = [
    {
      page: "home",
      label: "Home",
      icon: <HomeIcon filled={page === "home"} />,
    },
    {
      page: "methods",
      label: "Search",
      icon: <SearchIcon bold={page === "methods"} />,
    },
    {
      page: "insights",
      label: "Profile",
      icon: (
        <span
          className={`flex rounded-full p-[1.5px] ${page === "insights" ? "ring-2 ring-foreground" : ""}`}
        >
          <Avatar size={24} src={TEACUP} />
        </span>
      ),
    },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 flex h-12 items-center justify-around border-t border-line bg-surface md:hidden">
      {tabs.map((tab) => (
        <button
          key={tab.page}
          type="button"
          aria-label={tab.label}
          aria-current={tab.page === page ? "page" : undefined}
          onClick={() => onNavigate(tab.page)}
          className="flex items-center justify-center p-2"
        >
          {tab.icon}
        </button>
      ))}
    </nav>
  );
}

/* --------------------------------- Shared --------------------------------- */

function Avatar({
  size,
  src,
  ring,
}: {
  size: number;
  src?: string;
  ring?: boolean;
}) {
  const circle = src ? (
    <Image
      src={src}
      width={size}
      height={size}
      alt=""
      className="rounded-full bg-placeholder object-cover"
      style={{ width: size, height: size }}
    />
  ) : (
    <div
      className="rounded-full bg-placeholder"
      style={{ width: size, height: size }}
      aria-hidden
    />
  );
  if (!ring) return circle;
  return (
    <div className="shrink-0 rounded-full bg-gradient-to-tr from-[#feda75] via-[#d62976] to-[#4f5bd5] p-[2px]">
      <div className="rounded-full bg-surface p-[2px]">{circle}</div>
    </div>
  );
}

function IconButton({
  label,
  onClick,
  className = "",
  children,
}: {
  label: string;
  onClick?: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`flex items-center justify-center p-2 ${className}`}
    >
      {children}
    </button>
  );
}

/* ---------------------------------- Icons --------------------------------- */

function Svg({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={24}
      height={24}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`h-6 w-6 ${className}`}
      aria-hidden
    >
      {children}
    </svg>
  );
}

const HEART_PATH =
  "M16.8 3.5A5.2 5.2 0 0 0 12 6.6a5.2 5.2 0 0 0-4.8-3.1A5.2 5.2 0 0 0 2 8.8c0 5.6 8 11.2 10 11.7 2-.5 10-6.1 10-11.7a5.2 5.2 0 0 0-5.2-5.3Z";

function HeartIcon({
  filled,
  className,
}: {
  filled?: boolean;
  className?: string;
}) {
  return (
    <Svg className={className}>
      <path d={HEART_PATH} fill={filled ? "currentColor" : "none"} />
    </Svg>
  );
}

function CommentIcon({ className }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M20.7 16.3A9.5 9.5 0 1 0 17 20.1L22 21Z" />
    </Svg>
  );
}

function ShareIcon() {
  return (
    <Svg>
      <path d="M22 3 9.2 10.1" />
      <path d="M22 3 15 21l-5.8-10.9L2 6.6Z" />
    </Svg>
  );
}

function SaveIcon() {
  return (
    <Svg>
      <path d="M20 21 12 13.5 4 21V3h16Z" />
    </Svg>
  );
}

// Sized for the 12px subtitle line, so it skips the 24px Svg wrapper.
function SparkleIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width={12}
      height={12}
      fill="currentColor"
      className="h-3 w-3 shrink-0"
      aria-hidden
    >
      <path d="M10 2c.4 4.4 2.6 6.6 7 7-4.4.4-6.6 2.6-7 7-.4-4.4-2.6-6.6-7-7 4.4-.4 6.6-2.6 7-7Z" />
      <path d="M18.5 13c.2 2.2 1.3 3.3 3.5 3.5-2.2.2-3.3 1.3-3.5 3.5-.2-2.2-1.3-3.3-3.5-3.5 2.2-.2 3.3-1.3 3.5-3.5Z" />
    </svg>
  );
}

function MoreIcon() {
  return (
    <Svg>
      <circle cx="5" cy="12" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="19" cy="12" r="1.3" fill="currentColor" stroke="none" />
    </Svg>
  );
}

function HomeIcon({ filled = false }: { filled?: boolean }) {
  return (
    <Svg>
      <path
        d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3Z"
        fill={filled ? "currentColor" : "none"}
      />
    </Svg>
  );
}

function SearchIcon({ bold = false }: { bold?: boolean }) {
  return (
    <Svg className={bold ? "[stroke-width:3]" : ""}>
      <circle cx="10.5" cy="10.5" r="7.5" />
      <path d="m16 16 6 6" />
    </Svg>
  );
}

function ExploreIcon() {
  return (
    <Svg>
      <circle cx="12" cy="12" r="10" />
      <path d="m15.5 8.5-2 5-5 2 2-5Z" />
    </Svg>
  );
}

function ReelsIcon() {
  return (
    <Svg>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
      <path d="M2.5 8h19M8 2.5l3 5.5M14 2.5l3 5.5" />
      <path d="m10 11.5 5 3-5 3Z" />
    </Svg>
  );
}

function MessagesIcon() {
  return (
    <Svg>
      <path d="M12 2.5c-5.4 0-9.5 3.9-9.5 9 0 2.7 1.1 5 3 6.6V21.5l3-1.6c1.1.4 2.3.6 3.5.6 5.4 0 9.5-3.9 9.5-9s-4.1-9-9.5-9Z" />
      <path d="m7 14 3.5-4 2.5 2.5L17 9" />
    </Svg>
  );
}

function CreateIcon() {
  return (
    <Svg>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
      <path d="M12 7.5v9M7.5 12h9" />
    </Svg>
  );
}

function MenuIcon() {
  return (
    <Svg>
      <path d="M3 5h18M3 12h18M3 19h18" />
    </Svg>
  );
}

function CloseIcon() {
  return (
    <Svg>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  );
}

// A caption with its links made clickable. Links open in a new tab, so the
// feed (which runs inside the presentation) stays put.
function Caption({ text }: { text: string }) {
  return text.split(/(https?:\/\/\S+)/).map((part, i) =>
    i % 2 ? (
      <a
        key={i}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
        className="break-all text-[#0095f6] hover:underline"
      >
        {part.replace(/^https?:\/\//, "")}
      </a>
    ) : (
      part
    ),
  );
}
