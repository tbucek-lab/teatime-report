import { DOG_COMMENTS } from "./comments/dog";
import { FLOATING_ISLAND_COMMENTS } from "./comments/floating-island";
import { FLYING_FISH_COMMENTS } from "./comments/flying-fish";
import { ICELAND_COMMENTS } from "./comments/iceland";
import { RESTAURANT_COMMENTS } from "./comments/restaurant";
import { ROOFTOP_COMMENTS } from "./comments/rooftop";
import { SPORTS_GAME_COMMENTS } from "./comments/sports-game";
import { UDON_COMMENTS } from "./comments/udon";
import { WEDDING_COMMENTS } from "./comments/wedding";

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
  image: { src: string; width: number; height: number; alt: string };
  likes: number;
  caption: string;
  comments: Comment[];
};

export const CURRENT_USER = "lorem_ipsum";

export const STORIES = [
  "dolor_sit",
  "amet.consect",
  "adipiscing",
  "elit_sed",
  "eiusmod",
  "tempor.inc",
  "labore_et",
  "magna.aliqua",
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
    id: "dog",
    username: "milo.and.mornings",
    avatar: "/avatars/dog.jpg",
    postedAgo: "2d",
    image: {
      src: "/posts/dog.jpg",
      width: 1089,
      height: 940,
      alt: "A golden retriever asleep on a light linen couch next to a speckled coffee mug.",
    },
    likes: 792,
    caption: "Someone decided my afternoon plans for me 🐶",
    comments: DOG_COMMENTS,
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
    id: "udon",
    username: "morgansterny",
    avatar: "/avatars/udon.jpg",
    madeWithAi: true,
    location: "San Diego, California",
    postedAgo: "2d",
    image: {
      src: "/posts/udon-v2.jpg",
      width: 1089,
      height: 827,
      alt: "A dark bowl of udon with grilled beef, greens and red chili threads on a wooden table.",
    },
    likes: 1328,
    caption: "Udon always hits 🍜 Such a good spot for a casual dinner.",
    comments: UDON_COMMENTS,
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
    id: "iceland",
    username: "roamwithjules",
    avatar: "/avatars/iceland.jpg",
    location: "Iceland",
    postedAgo: "3d",
    image: {
      src: "/posts/iceland.jpg",
      width: 1089,
      height: 936,
      alt: "Three sheep graze in a green valley as the sun sets behind snow-streaked mountains.",
    },
    likes: 4031,
    caption: "Still thinking about this view. 🏔️",
    comments: ICELAND_COMMENTS,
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
    id: "restaurant",
    username: "morgansterny",
    avatar: "/avatars/restaurant.jpg",
    location: "San Diego, California",
    postedAgo: "3d",
    image: {
      src: "/posts/restaurant.jpg",
      width: 1089,
      height: 913,
      alt: "A bright, busy café seen from a mezzanine, with people working at a long shared table.",
    },
    likes: 28341,
    caption:
      "The best kind of coffee dates ☕ Sunlight, good people, and even better conversations.",
    comments: RESTAURANT_COMMENTS,
  },
];
