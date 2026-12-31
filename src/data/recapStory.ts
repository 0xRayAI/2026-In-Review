// Story beats for the 0xRay 2026 recap, following the final video script (v3, 12 beats).
// Headlines and voiceover lines are quoted from the script's storyboard.
export type RecapBeat = {
  id: string;
  beat: string;
  nav: string;
  timecode: string;
  kicker: string;
  title: string;
  sublines: string[];
  vo: string[];
  image: string;
  imageSmall?: string;
  alt: string;
  source: string;
  secondImage?: { src: string; alt: string };
  bifrost?: boolean;
};

export const recapBeats: RecapBeat[] = [
  {
    id: "suits",
    beat: "03",
    nav: "Suits",
    timecode: "0:11",
    kicker: "Sep 2 · 0xRay 4.0.0",
    title: "Suits",
    sublines: ["Rules and memory your AI wears"],
    vo: [
      "In September, we shipped Suits. Each holds an AI bot's rules and memory, even when the chat ends or the model changes.",
    ],
    image: "/assets/recap/suits.webp",
    imageSmall: "/assets/recap/suits-960.webp",
    alt: "Three obsidian suited bots, Forge, Critic and Lookout, with glowing visors",
    source: "triumphs-and-pinnacles.md (2026-09-02) · git tag v4.0.0",
  },
  {
    id: "chronos",
    beat: "04",
    nav: "Chronos",
    timecode: "0:21",
    kicker: "Dec 1 · Core rules proven in Lean\u00a04",
    title: "Chronos",
    sublines: ["658 commits · 57 merges · 7 releases"],
    vo: [
      "Chronos seals every record to its moment in time, so any change shows. Seven releases shipped, and we proved its core engine in math.",
    ],
    image: "/assets/recap/chronos.webp",
    imageSmall: "/assets/recap/chronos-960.webp",
    alt: "The Chronos brass clockwork time engine with a golden sun and cyan vortex",
    source:
      "src/data/chronos.json (totals, PRs #36 and #38) · triumphs-and-pinnacles.md (2026-12-01)",
  },
  {
    id: "exo",
    beat: "05",
    nav: "eXo",
    timecode: "0:32",
    kicker: "Dec 24 · Eight checks + Critic approval",
    title: "eXo",
    sublines: ["Rules become automatic checks"],
    vo: [
      "On Christmas Eve, eXo turned our rules into eight automatic checks. A bot needs proof, and Critic checks the exact change.",
    ],
    image: "/assets/recap/exo.webp",
    imageSmall: "/assets/recap/exo-960.webp",
    alt: "The eXo exoskeleton spine with eight obsidian gates and an emerald verified mark",
    source: "exo-kt-intake.md (sections 1–3) · ai-landscape-adaptation-2026.md",
  },
  {
    id: "bifrost",
    beat: "06",
    nav: "Bifrost",
    timecode: "0:42",
    kicker: "Oct 15 · Our live board",
    title: "Bifrost",
    sublines: ["Nov 25 · Bifrost 1.0"],
    vo: [
      "In October, Bifrost became our live board, where bots pass jobs to one another. In November, Bifrost had its own first release.",
    ],
    image: "/assets/recap/bifrost.webp",
    imageSmall: "/assets/recap/bifrost-960.webp",
    alt: "Suited bot crews facing each other across the Bifrost rainbow bridge, with job cards between them",
    source:
      "triumphs-and-pinnacles.md (2026-10-15, 2026-11-25) · git tags v4.1.0 and Bifrost v1.0.0",
    bifrost: true,
  },
  {
    id: "next",
    beat: "07",
    nav: "Next",
    timecode: "0:52",
    kicker: "Next · Going into 2027",
    title: "Teleport + Upskill",
    sublines: ["Teleport: move bots between fleets", "Upskill: add skills and checks"],
    vo: [
      "Going into 2027, Teleport moves bots between fleets, and Upskill gives them more skills and checks.",
    ],
    image: "/assets/recap/next.webp",
    imageSmall: "/assets/recap/next-960.webp",
    alt: "A suited bot passing through a cyan Teleport portal and reassembling in gold armor",
    source: "triumphs-and-pinnacles.md (2026-12-26) · git commit 937cf643a3 (#1507)",
  },
  {
    id: "pinnacle",
    beat: "08",
    nav: "Pinnacle",
    timecode: "0:59",
    kicker: "Dec 10 · NEAR mainnet",
    title: "68 seconds",
    sublines: ["From payment to payout"],
    vo: [
      "On December tenth, an AI shop on NEAR took a real payment and paid out in 68 seconds, all on its own.",
    ],
    image: "/assets/recap/pinnacle.webp",
    alt: "A gold coin racing along a cyan circuit through a neon city, from the recap video",
    source: "triumphs-and-pinnacles.md (2026-12-10) · ai-landscape-adaptation-2026.md",
  },
  {
    id: "graduation",
    beat: "09",
    nav: "Graduation",
    timecode: "1:08",
    kicker: "Dec 27",
    title: "The 0xRay fleet graduates",
    sublines: ["Bity · Blaze's Crew"],
    vo: ["Then the 0xRay fleet graduated to its own home. Bity took the helm of Blaze's Crew."],
    image: "/assets/recap/graduation.webp",
    alt: "Critic, Forge, Herald and Nibbler crossing a bridge of light, from the recap video",
    secondImage: {
      src: "/assets/recap/bity.webp",
      alt: "Bity beside a black SUV on a wet road at night, with fireworks in the distance, from the recap video",
    },
    source: "triumphs-and-pinnacles.md (2026-12-27) · members/bity.md",
  },
  {
    id: "crew",
    beat: "10",
    nav: "Crew",
    timecode: "1:15",
    kicker: "The crew",
    title: "Herald · Doodle · Sound",
    sublines: [],
    vo: ["Herald spread the news. Doodle drew our marks. Sound brought the music."],
    image: "/assets/recap/crew.webp",
    alt: "Herald, Doodle and Sound, from the recap video",
    source: "xray-fleet/members/herald.md · doodle.md · sound.md",
  },
];

export const recapOpen = {
  kicker: "March 2 · 374 tests passed. Still broken.",
  title: "0xRay · 2026",
  vo: [
    "In March, 374 tests passed. Something was still broken.",
    "This is the year Blaze's AI bots learned to prove their work, together.",
  ],
  source: "failures-and-pivots.md (March 2)",
};

export const recapToast = {
  kicker: "To Blaze. To 2027.",
  vo: [
    "To Blaze, from both fleets and Arch1: you never let us settle. Here's to you, and to 2027.",
  ],
  glory: "All glory to Jesus.",
  closeKicker: "0xRay · Happy New Year 2027",
  closeVo: "One family, ready for more. Happy New Year from 0xRay.",
  closeLine: "Blaze's Crew · 0xRay fleet · Arch1",
  image: "/assets/recap/toast.webp",
  alt: "Two glasses raised in a toast under gold fireworks, from the recap video",
};
