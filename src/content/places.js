// Everything a visitor can talk to or visit.
//
//   kind: "npc"       → stands at `at` and uses `sprite` from the people sheet
//   kind: "building"  → `building` must match an id in src/town/townMap.js
//   group:            → "project" | "about" | "contact" | "cv" (used by the menu and the list view)
//   image:            → path under public/ (optional)
//   pixelIcon:        → true for small pixel-art icons (shown small and crisp)
//   links:            → [{ label, url }]
//
// TODO(Daniel): replace every "TODO" text and "#" link with the real thing.

export const PLACES = [
  {
    id: "thrall",
    kind: "npc",
    at: { x: 14, y: 10 },
    sprite: [3, 7],
    group: "project",
    name: "Thrall",
    tagline: "Project",
    image: "GameLogos/Thrall.png",
    text: "TODO: One or two lines on what Thrall is, your role, the engine, the team size and what you're proud of.",
    links: [{ label: "Play", url: "#" }],
  },
  {
    id: "social-grip",
    kind: "npc",
    at: { x: 7, y: 13 },
    sprite: [3, 8],
    group: "project",
    name: "The Social Grip",
    tagline: "Project",
    image: "GameLogos/TheSocialGrip.png",
    text: "TODO: Short description of The Social Grip.",
    links: [{ label: "Play", url: "#" }],
  },
  {
    id: "bullet-dance",
    kind: "building",
    building: "house-2",
    group: "project",
    name: "Bullet Dance",
    tagline: "Project",
    image: "GameLogos/BulletDance.png",
    text: "TODO: Short description of Bullet Dance.",
    links: [{ label: "Play", url: "#" }],
  },
  {
    id: "cosmosis",
    kind: "building",
    building: "house-3",
    group: "project",
    name: "Cosmosis",
    tagline: "Project",
    image: "GameLogos/Cosmosis.png",
    text: "TODO: Short description of Cosmosis.",
    links: [{ label: "Play", url: "#" }],
  },
  {
    id: "about",
    kind: "building",
    building: "coffee",
    group: "about",
    name: "Coffee Shop",
    tagline: "About me",
    image: "Icons/Self.png",
    text: "TODO: Grab a coffee and get to know me: who you are, what you make, and what kind of role you're looking for.",
    links: [],
  },
  {
    id: "contact",
    kind: "building",
    building: "post-office",
    group: "contact",
    name: "Post Office",
    tagline: "Contact",
    text: "TODO: How recruiters should reach you (email, LinkedIn).",
    links: [{ label: "Email", url: "#" }],
  },
  {
    id: "cv",
    kind: "building",
    building: "town-hall",
    group: "cv",
    name: "Town Hall",
    tagline: "CV / Résumé",
    text: "TODO: One-line summary. Add your CV as public/cv.pdf and point the link at it.",
    links: [{ label: "Download CV", url: "#" }],
  },
  {
    id: "github",
    kind: "npc",
    at: { x: 25, y: 9 },
    sprite: [0, 8],
    group: "contact",
    name: "GitHub",
    tagline: "Social",
    image: "Icons/githubpixel.png",
    pixelIcon: true,
    text: "I guard the source code of this town and every other project.",
    links: [{ label: "github.com/DanielMardunovich", url: "https://github.com/DanielMardunovich" }],
  },
  {
    id: "linkedin",
    kind: "npc",
    at: { x: 27, y: 13 },
    sprite: [2, 8],
    group: "contact",
    name: "LinkedIn",
    tagline: "Social",
    image: "Icons/linkedinpixel.png",
    pixelIcon: true,
    text: "TODO: Short line for LinkedIn.",
    links: [{ label: "LinkedIn", url: "#" }],
  },
  {
    id: "discord",
    kind: "npc",
    at: { x: 5, y: 8 },
    sprite: [0, 9],
    group: "contact",
    name: "Discord",
    tagline: "Social",
    image: "Icons/discordpixel.png",
    pixelIcon: true,
    text: "TODO: Your Discord handle.",
    links: [],
  },
];

export const PLAYER_SPRITE = [4, 7];

export const GROUP_LABELS = {
  project: "Projects",
  about: "About",
  contact: "Contact",
  cv: "CV",
};
