import { FLOATING_ISLAND_COMMENTS } from "./comments/floating-island";
import { FLYING_FISH_COMMENTS } from "./comments/flying-fish";
import { ROOFTOP_COMMENTS } from "./comments/rooftop";
import { SPORTS_GAME_COMMENTS } from "./comments/sports-game";
import { WEDDING_COMMENTS } from "./comments/wedding";
import { SECTIONS, type PageId } from "./_presentation/sections";

// Posts come from the designs in /mockups. Stories and suggestions are
// still placeholder content.

export type Comment = {
  id: string;
  username: string;
  text: string;
  postedAgo: string;
  likes: number;
  replies: Comment[];
};

export type Post = {
  id: string;
  // Which phone page the post is on. Comes from its section in sections.ts.
  page: PageId;
  username: string;
  avatar: string;
  // Shows a "Made with AI" label that takes turns with the location.
  madeWithAi?: boolean;
  location?: string;
  postedAgo: string;
  // A post shows either a photo or a text card (used for "next steps").
  image?: { src: string; width: number; height: number; alt: string };
  card?: { title: string; items: string[] };
  // A proposed AI-label design, shown in place of the photo. Each option is
  // a component in feed.tsx (see LabelDesign).
  labelDesign?: {
    option:
      | "corner-badge"
      | "filter-toggle"
      | "info-badge"
      | "share-reminder"
      | "blur-gate"
      | "headline";
    headline: string;
    // For "info-badge": what the popup says when the label is clicked.
    // For "blur-gate": title is the statement shown over the blur.
    details?: { title: string; body: string };
  };
  likes: number;
  caption: string;
  comments: Comment[];
  // Shown in place of the real number of comments.
  commentCount?: number;
  // Clicking the photo opens it full size over the whole presentation.
  zoomable?: boolean;
  // Makes the share button work for this post: it opens a confirmation
  // popup first, and a "Click here" hint points at the button.
  shareConfirm?: { title: string; body: string };
};

// Posts leave out what their section in sections.ts supplies (see
// fromSection below): page always, and username, avatar and caption for
// insight, home and methods posts.
type PostInput = Omit<Post, "page" | "username" | "caption" | "avatar"> &
  Partial<Pick<Post, "username" | "caption" | "avatar">>;

// Team Tea Time's teacup, used for the team's post and the insight posts.
export const TEACUP = "/avatars/teacup.png";

export const CURRENT_USER = "lorem_ipsum";

export const STORIES = [
  { name: "Ishita Jain", avatar: "/stories/ishita.jpg" },
  { name: "Mahala Femovich", avatar: "/stories/mahala.jpg" },
  { name: "Sabrina Cheng", avatar: "/stories/sabrina.jpg" },
  { name: "Trevor Bucek", avatar: "/stories/trevor.jpg" },
  { name: "Vincent Ryan", avatar: "/stories/vincent.jpg" },
];

export const SUGGESTIONS = [
  { username: "ut_enim", reason: "Followed by minim + 3 more" },
  { username: "veniam.quis", reason: "Suggested for you" },
  { username: "nostrud_ex", reason: "Followed by ullamco" },
  { username: "laboris.nisi", reason: "New to the app" },
  { username: "aliquip_ea", reason: "Suggested for you" },
];

// Extras for home and methods posts:
//   image   – a photo. A post without one shows its section's title on the
//             deep blue design instead.
//   caption – replaces the caption taken from its section. Links in a
//             caption are clickable.
//   zoomable – clicking the photo opens it full size
//   likes   – the post's like count (0 if left out)
const INFO_POSTS: Record<string, Partial<PostInput>> = {
  "problem-statement": {
    likes: 1247,
    image: {
      src: "/posts/problem-statement.png",
      width: 1080,
      height: 1380,
      alt: 'An Instagram post of a woman at a rooftop table at sunset, with the small "Made with AI" line under the username marked "Current AI Label".',
    },
  },
  "method-1": {
    likes: 892,
    caption:
      "Find a link to our interactive Instagram prototype here: https://insta-gram-two.vercel.app/",
    image: {
      src: "/posts/how-we-studied-it.png",
      width: 1080,
      height: 1380,
      alt: "Screenshots of the mock Instagram feed used in the study, tilted at an angle: a rooftop portrait labeled Made with AI, a bowl of udon, and a giant koi fish in the sky over a Tokyo street.",
    },
  },
  "method-2": {
    likes: 563,
    caption:
      "This is the affinity diagram created from our contextual research. Click on the image to get a closer look.",
    image: {
      src: "/posts/affinity-diagram.png",
      width: 1242,
      height: 930,
      alt: "Our affinity diagram on a whiteboard wall: rows of white interpretation notes grouped under blue, yellow, pink and green sticky-note headings, joined by hand-drawn lines.",
    },
    zoomable: true,
  },
};

const POST_INPUTS: PostInput[] = [
  // Home and methods posts: one per "info" section in sections.ts, which
  // supplies everything else
  ...SECTIONS.filter((s) => s.kind === "info")
    .flatMap((s) => s.posts ?? [])
    .map((id): PostInput => ({
      id,
      postedAgo: "1d",
      likes: 0,
      comments: [],
      ...INFO_POSTS[id],
    })),
  {
    id: "sports-game",
    postedAgo: "2h",
    image: {
      src: "/posts/sports-game.jpg",
      width: 1122,
      height: 816,
      alt: "A football coach in a rain-soaked cap points a finger while arguing with two referees on the sideline.",
    },
    likes: 24817,
    labelDesign: {
      option: "corner-badge",
      headline: "Proposed new AI label to ensure visibility",
    },
    comments: SPORTS_GAME_COMMENTS,
    commentCount: 1486,
  },
  {
    id: "wedding",
    labelDesign: {
      option: "filter-toggle",
      headline: "Filter out AI content?",
    },
    postedAgo: "2d",
    image: {
      src: "/posts/wedding.jpg",
      width: 540,
      height: 437,
      alt: "A smiling bride and groom hold hands beneath a white floral arch by the ocean.",
    },
    likes: 674,
    comments: WEDDING_COMMENTS,
  },
  {
    id: "rooftop",
    labelDesign: {
      option: "info-badge",
      headline: "AI label has more information",
      details: {
        title: "How Was AI Used?",
        body: "This popup will contain specifics of how the image was altered with AI.",
      },
    },
    postedAgo: "2d",
    image: {
      src: "/posts/rooftop-v2.jpg",
      width: 1090,
      height: 816,
      alt: "A woman smiles with her chin in her hand at a rooftop table, the city skyline behind her at sunset.",
    },
    likes: 12846,
    comments: ROOFTOP_COMMENTS,
  },
  {
    id: "flying-fish",
    labelDesign: {
      option: "share-reminder",
      headline: "A reminder that AI was used when sharing posts.",
    },
    shareConfirm: {
      title: "Are you sure you want to share?",
      body: "AI was used to generate this image.",
    },
    postedAgo: "3d",
    image: {
      src: "/posts/flying-fish.jpg",
      width: 1089,
      height: 905,
      alt: "A giant koi fish made of clouds swims through the sunset sky above a Tokyo street.",
    },
    likes: 58214,
    comments: FLYING_FISH_COMMENTS,
  },
  {
    id: "floating-island",
    labelDesign: {
      option: "blur-gate",
      headline: "A more prominent label on high stakes content.",
      details: {
        title: "This content was created with AI",
        body: "",
      },
    },
    postedAgo: "3d",
    image: {
      src: "/posts/floating-island-v2.jpg",
      width: 1086,
      height: 818,
      alt: "A Santorini-style village with blue domes sits on a rocky island floating above the clouds at sunset.",
    },
    likes: 42317,
    comments: FLOATING_ISLAND_COMMENTS,
  },
  {
    // One post for all the next steps. It stays on screen while the panel
    // moves through them, and the active step is highlighted.
    id: "next-steps",
    username: "team_tea_time",
    avatar: TEACUP,
    postedAgo: "Just now",
    card: {
      title: "Next steps",
      // Step titles come from the panel, so edit them in sections.ts.
      items: SECTIONS.filter((s) => s.kind === "future").map((s) => s.title),
    },
    likes: 128,
    caption: "What we'd research next 👇",
    comments: [],
  },
];

// Posts follow their section in sections.ts:
//   page     = the section's page
// Insight posts:
//   username = insight_N   (N = the insight's number)
//   avatar   = the teacup
//   location = its category, e.g. "Visibility" from "Insight 1 · Visibility"
//   caption  = its recommendation
// Home and methods posts ("info" sections):
//   username = team_tea_time, avatar = the teacup
//   location = the part of the tag after " · ", or the whole tag
//   caption  = the section's lede (or its title, if the lede is empty),
//              unless INFO_POSTS gives one
//   headline = the section's title, on the deep blue design (unless the
//              post has a photo in INFO_POSTS)
const INSIGHTS = SECTIONS.filter((s) => s.kind === "label");

function fromSection(post: PostInput): Post {
  const section = SECTIONS.find((s) => s.posts?.includes(post.id));
  const page = section?.page ?? "insights";
  const category = section?.tag.split(" · ").at(-1) ?? "";

  if (section?.kind === "info") {
    return {
      ...post,
      page,
      username: "team_tea_time",
      avatar: TEACUP,
      location: category,
      caption: post.caption ?? (section.lede || section.title),
      labelDesign:
        post.labelDesign ??
        (post.image
          ? undefined
          : { option: "headline", headline: section.title }),
    };
  }

  const i = INSIGHTS.findIndex((s) => s.posts?.includes(post.id));
  if (i < 0) {
    return {
      ...post,
      page,
      username: post.username ?? "",
      caption: post.caption ?? "",
      avatar: post.avatar ?? "",
    };
  }
  const insight = INSIGHTS[i];
  return {
    ...post,
    page,
    username: `insight_${i + 1}`,
    avatar: TEACUP,
    location: category,
    caption: insight.recommendation ?? "",
  };
}

export const POSTS: Post[] = POST_INPUTS.map(fromSection);
