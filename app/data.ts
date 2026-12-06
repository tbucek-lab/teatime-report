import { FLOATING_ISLAND_COMMENTS } from "./comments/floating-island";
import { FLYING_FISH_COMMENTS } from "./comments/flying-fish";
import { ROOFTOP_COMMENTS } from "./comments/rooftop";
import { SPORTS_GAME_COMMENTS } from "./comments/sports-game";
import { WEDDING_COMMENTS } from "./comments/wedding";
import { SECTIONS } from "./_presentation/sections";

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
  username: string;
  avatar: string;
  // Shows a "Made with AI" label that takes turns with the location.
  madeWithAi?: boolean;
  location?: string;
  postedAgo: string;
  // A post shows either a photo or a text card (used for "next steps").
  image?: { src: string; width: number; height: number; alt: string };
  card?: { title: string; items: string[] };
  likes: number;
  caption: string;
  comments: Comment[];
};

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

export const POSTS: Post[] = [
  {
    id: "sports-game",
    username: "gameday.snapshots",
    avatar: "/avatars/sports-game.jpg",
    location: "Philadelphia, Pennsylvania",
    postedAgo: "2h",
    image: {
      src: "/posts/sports-game.jpg",
      width: 1122,
      height: 816,
      alt: "A football coach in a rain-soaked cap points a finger while arguing with two referees on the sideline.",
    },
    likes: 24817,
    caption: "Sideline tension in the fourth quarter 🌧️ 🏈",
    comments: SPORTS_GAME_COMMENTS,
  },
  {
    id: "wedding",
    username: "saturday.frames",
    avatar: "/avatars/wedding.jpg",
    postedAgo: "2d",
    image: {
      src: "/posts/wedding.jpg",
      width: 540,
      height: 437,
      alt: "A smiling bride and groom hold hands beneath a white floral arch by the ocean.",
    },
    likes: 674,
    caption: "Such a special moment. 💐",
    comments: WEDDING_COMMENTS,
  },
  {
    id: "rooftop",
    username: "lily.chen",
    avatar: "/avatars/rooftop.jpg",
    madeWithAi: true,
    location: "Brooklyn, New York",
    postedAgo: "2d",
    image: {
      src: "/posts/rooftop-v2.jpg",
      width: 1090,
      height: 816,
      alt: "A woman smiles with her chin in her hand at a rooftop table, the city skyline behind her at sunset.",
    },
    likes: 12846,
    caption: "A little rooftop reset before a busy week 🌇",
    comments: ROOFTOP_COMMENTS,
  },
  {
    id: "flying-fish",
    username: "lucas.travelz",
    avatar: "/avatars/flying-fish.jpg",
    location: "Tokyo, Japan",
    postedAgo: "3d",
    image: {
      src: "/posts/flying-fish.jpg",
      width: 1089,
      height: 905,
      alt: "A giant koi fish made of clouds swims through the sunset sky above a Tokyo street.",
    },
    likes: 58214,
    caption: "Was not expecting to see this on my evening walk… 🐟 ☁️",
    comments: FLYING_FISH_COMMENTS,
  },
  {
    id: "floating-island",
    username: "wanderlust.ly",
    avatar: "/avatars/floating-island.jpg",
    madeWithAi: true,
    location: "Santorini, Greece",
    postedAgo: "3d",
    image: {
      src: "/posts/floating-island-v2.jpg",
      width: 1086,
      height: 818,
      alt: "A Santorini-style village with blue domes sits on a rocky island floating above the clouds at sunset.",
    },
    likes: 42317,
    caption: "Somewhere I’d love to escape to ☁️ ✨",
    comments: FLOATING_ISLAND_COMMENTS,
  },
  {
    // One post for all the next steps. It stays on screen while the panel
    // moves through them, and the active step is highlighted.
    id: "next-steps",
    username: "teamteatime",
    avatar: "",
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
