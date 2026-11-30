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
    text: "Gameplay AI developer. I was in charge of designing and creating the horde AI that charges and attacks the player.",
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
    text: "Backend developer and AI programmer. I made all things AI behaviour.",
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
    text: "Backend developer and player character developer. I made both the game and the player run.",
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
    text: "AI designer and creator. I made all things AI with both the behaviour and code. I was also in charge of making all things AI network compatable.",
    links: [{ label: "Play", url: "#" }],
  },
  {
    id: "Coffe-Shop",
    kind: "building",
    building: "coffee",
    group: "about",
    name: "Coffee Shop",
    tagline: "About me",
    image: "Icons/Self.png",
    text: "More intensive AI designer and creator. I made AI tools for the project with full focus on making it easier to develop and design for goal oriented actionplanning",
    links: [],
  },
  {
    id: "danielx4",
    kind: "npc",
    at: { x: 10, y: 13 },
    sprite: [3, 8],
    group: "project",
    name: "Daniel Daniel Daniel Daniel",
    tagline: "Project",
    image: "GameLogos/Daniel.png",
    text: "Backend developer and world programmer. I made the world generate and that the game would run from start to finish.",
    links: [{ label: "Play", url: "#" }],
  },
  {
    id: "contact",
    kind: "building",
    building: "post-office",
    group: "contact",
    name: "Post Office",
    tagline: "Contact",
    text: "I am available through LinkedIn and Email",
    links: [{ label: "Email", url: "Mardunovich@gmail.com" }],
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
    text: "Come visit my linked in page!",
    links: [{ label: "LinkedIn", url: "https://www.linkedin.com/in/daniel-mardunovich/" }],
  },
];

export const PLAYER_SPRITE = [4, 7];

export const GROUP_LABELS = {
  project: "Projects",
  about: "About",
  contact: "Contact",
  cv: "CV",
};
