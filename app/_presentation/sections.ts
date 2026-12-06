// Left-panel content for the UCRE presentation (Team Tea Time).
// Source: Module 6 Deliverable H, "AI-Generated Images on Instagram" research report.
//
// Edit this file to change what the panel says. Nothing else needs to change.
//
// kind:
//   "intro"  – shown when the feed is scrolled to the top
//   "label"  – shown while one of its `posts` is in view on the phone
//   "future" – shown when its story is tapped (1st future = 1st story, etc.)
//              or when scrolled to. All futures share the "next-steps" post.
//
// `posts` uses the post ids from data.ts, and sections should stay in the same
// order as the posts in the feed so Prev/Next walks down the feed.
// Feed order: sports-game, wedding, rooftop, flying-fish, floating-island.
// One post per "label" section.

export type Block = {
  title: string;
  body?: string;
  list?: string[];
  wide?: boolean;
};

export type Section = {
  id: string;
  kind: "intro" | "label" | "future";
  tag: string;
  title: string;
  lede: string;
  // Shown as a highlighted callout under the lede
  recommendation?: string;
  blocks?: Block[];
  posts?: string[];
};

export const SECTIONS: Section[] = [
  {
    id: "intro",
    kind: "intro",
    tag: "AI-Generated Images on Instagram",
    title: "Users won't verify AI on their own, so the label has to do the work.",
    lede: "How can Instagram reduce the harms of AI imagery, and does the type of content change how it should be labeled? Scroll the feed to see our five insights in action; tap a story for next steps.",
    blocks: [
      {
        title: "What we did",
        list: [
          "Think-aloud on a mock feed of real and AI images",
          "Directed storytelling about past run-ins with AI",
          "Usability tests of Instagram's AI Effects filters",
          "Affinity diagram and models to synthesize",
        ],
      },
      {
        title: "Who we talked to",
        list: [
          "10 adults who use Instagram at least weekly",
          "A range of usage habits and AI familiarity",
          "Not only HCI or CS students",
        ],
      },
    ],
  },

  {
    id: "insight-1",
    recommendation: "Redesign the AI label so users see it and stay informed without having to stop and investigate the post.",
    kind: "label",
    tag: "Insight 1 · Visibility",
    title: "Most people never see the AI label.",
    lede: "People rarely stop to verify posts, so a label simply being present does little. AI context has to be noticeable during everyday scrolling.",
    posts: ["sports-game"],
    blocks: [
      {
        title: "What we saw",
        list: [
          "7/10 struggled to find or notice an AI label",
          "5/10 said verifying images was too much effort",
          "8/10 didn't care deeply whether images were authentic",
        ],
      },
      {
        title: "What it means",
        body: "Users don't see the current labels, so they don't know what's real in what they're engaging with. Today's labels are ineffective.",
      },
    ],
  },

  {
    id: "insight-2",
    recommendation: "Give users a way to sort AI and non-AI content in their feed, so they can tell them apart without effort.",
    kind: "label",
    tag: "Insight 2 · Personal relevance",
    title: "People only question what feels personal.",
    lede: "Authenticity gets checked when a post relates to someone's own life. Everything else, including AI content, goes unchecked.",
    posts: ["wedding"],
    blocks: [
      {
        title: "What we saw",
        list: [
          "5/10 said personal relevance was likely the only reason they'd look closer",
          "5/10 didn't see Instagram as worth validating at all",
        ],
      },
      {
        title: "What it means",
        body: "People are interacting with AI content and either don't notice or don't care. Personal connection is what raises the stakes.",
      },
    ],
  },

  {
    id: "insight-3",
    recommendation: "Show more context about how AI was used in a post, so users can judge it for themselves.",
    kind: "label",
    tag: "Insight 3 · Specificity",
    title: "“AI” doesn't say how AI was used.",
    lede: "A generic label leaves users unsure how far to trust a post. Fully generated and lightly edited are very different things.",
    posts: ["rooftop"],
    blocks: [
      {
        title: "What we saw",
        list: [
          "4/10 said AI labels are too generic",
          "6/10 said small AI edits still matter to an image's integrity",
          "6/10 raised label specificity and consistency, or wanted every AI use labeled",
        ],
      },
      {
        title: "What it means",
        body: "Knowing AI was involved isn't enough. People can't tell whether an image is fully generated or had small edits, like removing people from the background, and that changes how much they trust it.",
      },
    ],
  },

  {
    id: "insight-4",
    recommendation: "Remind people that AI was used before they share a post, so they know what they're passing on.",
    kind: "label",
    tag: "Insight 4 · Sharing",
    title: "Sharing something fake feels like vouching for it.",
    lede: "Likes and shares are public, so people worry about how engaging with AI content makes them look.",
    posts: ["flying-fish"],
    blocks: [
      {
        title: "What we saw",
        list: [
          "9/10 held some negative sentiment toward AI content",
          "5/10 would not engage with an AI post",
          "7/10 felt deceived on learning an image was AI, and trusted the source less",
        ],
      },
      {
        title: "What it means",
        body: "Users don't want to be caught being fooled. They want to feel secure about what they like and share.",
      },
    ],
  },

  {
    id: "insight-5",
    recommendation: "Make labels stronger and more prominent on higher-stakes content.",
    kind: "label",
    tag: "Insight 5 · Stakes",
    title: "People don't mind AI. They mind being misled.",
    lede: "AI for fun or entertainment is fine. Being fooled about something real, like news, products or safety, is not.",
    posts: ["floating-island"],
    blocks: [
      {
        title: "What we saw",
        list: [
          "6/10 said AI was fine for humor or entertainment",
          "5/10 brought up politics as raising their concern",
          "6/10 worried about AI images' real effects on people's lives",
        ],
      },
      {
        title: "What it means",
        body: "Caring about authenticity is conditional: it matters for politics, news, purchases and safety, and much less elsewhere.",
      },
    ],
  },

  // ---- Future steps: 1st = 1st story in the feed, 2nd = 2nd story, ... ----
  {
    id: "future-1",
    kind: "future",
    posts: ["next-steps"],
    tag: "Next step 1",
    title: "Which topics need verifying?",
    lede: "How much people care about AI depends on the content and on personal factors. We want to pin down which topics users most need verified.",
    blocks: [
      { title: "Why", body: "Insight 5 showed care is conditional: politics, news, products and safety stand out." },
      { title: "What we'd study", body: "Which kinds of content warrant stronger labels, and where users draw the line." },
    ],
  },
  {
    id: "future-2",
    kind: "future",
    posts: ["next-steps"],
    tag: "Next step 2",
    title: "How do people want AI in their own posts?",
    lede: "Labels apply to creators too. We want to learn where users draw the line when AI touches content they post themselves.",
    blocks: [
      { title: "Why", body: "Participants cared about small edits as well as fully generated images (Insight 3)." },
      { title: "What we'd study", body: "Which uses of AI in their own posts people feel should be labeled, and how." },
    ],
  },
  {
    id: "future-3",
    kind: "future",
    posts: ["next-steps"],
    tag: "Next step 3",
    title: "Would an AI filter keep people on the app?",
    lede: "Some participants wanted a way to filter out AI content, like Pinterest offers. Another round of research could test that need.",
    blocks: [
      { title: "Why", body: "Users strongly against AI content may leave if they can't avoid it." },
      { title: "What we'd study", body: "Whether a filter meets that need and helps keep those users on Instagram." },
    ],
  },
];
