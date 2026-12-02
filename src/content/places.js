// Everything a visitor can talk to or visit.
//
//   kind: "npc"       → stands at `at` and uses `sprite` from the people sheet
//   kind: "building"  → `building` must match an id in src/town/townMap.js
//   group:            → "project" | "about" | "contact" | "cv" (used by the menu and the list view)
//   image:            → path under public/ (optional)
//   pixelIcon:        → true for small pixel-art icons (shown small and crisp)
//   links:            → [{ label, url }]
//   details:          → full project page shown in the info panel (src/content/projects/)
//   spriteImage:      → NPC sprite as a standalone 16×16 image instead of `sprite`
//   float:            → NPC hovers up and down (with a shadow) instead of swaying

import aboutMe from "./projects/aboutMe";
import bulletDance from "./projects/bulletDance";
import coffeeShop from "./projects/coffeeShop";
import cosmosis from "./projects/cosmosis";
import danielX4 from "./projects/danielX4";
import thrall from "./projects/thrall";

export const PLACES = [
  {
    id: "thrall",
    kind: "npc",
    at: { x: 14, y: 3 },
    spriteImage: "Units/ThrallNpc.png", // Thrall knight
    group: "project",
    name: "Thrall",
    tagline: "Project",
    image: "GameLogos/Thrall.png",
    text: "Gameplay AI developer. I was in charge of designing and creating the horde AI that charges and attacks the player.",
    details: thrall,
    links: [{ label: "Play", url: thrall.itchUrl }],
  },
  {
    id: "bullet-dance",
    kind: "npc",
    at: { x: 14, y: 9 },
    spriteImage: "Units/BulletDanceHero.png", // the Bullet Dance main character
    group: "project",
    name: "Bullet Dance",
    tagline: "Project",
    image: "GameLogos/BulletDance.png",
    text: "Backend developer and player character developer. I made both the game and the player run.",
    details: bulletDance,
    links: [{ label: "Play", url: bulletDance.itchUrl }],
  },
  {
    id: "cosmosis",
    kind: "npc",
    at: { x: 15, y: 12 },
    spriteImage: "Units/CosmosisNpc.png", // Cosmosis creature
    group: "project",
    name: "Cosmosis",
    tagline: "Project",
    image: "GameLogos/Cosmosis.png",
    text: "AI designer and creator. I made all things AI with both the behaviour and code. I was also in charge of making all things AI network compatible.",
    details: cosmosis,
    links: [{ label: "Play", url: cosmosis.itchUrl }],
  },
  {
    id: "Coffe-Shop",
    kind: "building",
    building: "west-1",
    group: "project",
    name: "Coffee Shop",
    tagline: "Project · CO-OP Café Management Game",
    image: "CoffeeShopGameImages/Slide1.png",
    text: "More intensive AI designer and creator. I made AI tools for the project with full focus on making it easier to develop and design for goal-oriented action planning",
    details: coffeeShop,
    links: [],
  },
  {
    id: "danielx4",
    kind: "npc",
    at: { x: 15, y: 7 },
    spriteImage: "Units/DanielX4Npc.png", // Daniel x4 orb
    float: true, // hovers up and down instead of swaying
    group: "project",
    name: "Daniel Daniel Daniel Daniel",
    tagline: "Project",
    image: "GameLogos/DanielDanielDanielDaniel.png",
    text: "Backend developer and world programmer. I made the world generate and that the game would run from start to finish.",
    details: danielX4,
    links: [{ label: "Play", url: danielX4.itchUrl }],
  },
  {
    id: "social-grip",
    kind: "npc",
    at: { x: 7, y: 13 },
    spriteImage: "Units/SocialGripLlama.png", // Llama Drama llama
    group: "project",
    name: "The Social Grip",
    tagline: "Project",
    image: "GameLogos/TheSocialGrip.png",
    text: "Backend developer and AI programmer. I made all things AI behaviour.",
    links: [
      { label: "Play", url: "https://chonk-cats-productions.itch.io/the-social-grip-llama-drama" },
      { label: "Steam", url: "https://store.steampowered.com/app/4100180/The_Social_Grip_Llama_Drama/" },
    ],
  },
  {
    id: "contact",
    kind: "building",
    building: "east-2",
    group: "contact",
    name: "Post Office",
    tagline: "Contact",
    text: "I am available through LinkedIn and Email",
    links: [
      { label: "Email", url: "mailto:mardunovich@gmail.com" },
      { label: "LinkedIn", url: "https://www.linkedin.com/in/daniel-mardunovich/" },
    ],
  },
  {
    id: "cv",
    kind: "building",
    building: "east-hall",
    group: "cv",
    name: "Town Hall",
    tagline: "CV / Résumé",
    image: "Icons/PDFPixel.png",
    pixelIcon: true,
    text: "Here you can find my CV.",
    links: [
      { label: "CV (English)", url: "Me/ENGCVDanielMardunovich.pdf" },
      { label: "CV (Svenska)", url: "Me/CVDanielMardunovich.pdf" },
    ],
  },
  {
    id: "github",
    kind: "building",
    building: "west-2",
    group: "contact",
    name: "GitHub",
    tagline: "Social",
    image: "Icons/githubpixel.png",
    pixelIcon: true,
    text: "The source code for this town and my other projects.",
    links: [{ label: "github.com/DanielMardunovich", url: "https://github.com/DanielMardunovich" }],
  },
  {
    id: "linkedin",
    kind: "building",
    building: "east-3",
    group: "contact",
    name: "LinkedIn",
    tagline: "Social",
    image: "Icons/linkedinpixel.png",
    pixelIcon: true,
    text: "Come visit my LinkedIn page!",
    links: [{ label: "LinkedIn", url: "https://www.linkedin.com/in/daniel-mardunovich/" }],
  },
  {
    id: "about",
    kind: "npc",
    at: { x: 14, y: 15 },
    spriteImage: "Me/PixelMe16.png",
    group: "about",
    name: "Daniel",
    tagline: "About me",
    image: "Me/PixelMe.png",
    pixelIcon: true,
    text: aboutMe.summary,
    details: aboutMe,
    links: [],
  },
  {
    id: "itchio",
    kind: "building",
    building: "west-3",
    group: "contact",
    name: "itch.io",
    tagline: "Social",
    image: "Icons/Itchiopixel.png",
    pixelIcon: true,
    text: "Play my games on itch.io!",
    links: [{ label: "itch.io", url: "https://sgtcatt.itch.io" }],
  },
  {
    id: "instagram",
    kind: "building",
    building: "west-4",
    group: "contact",
    name: "Instagram",
    tagline: "Social",
    image: "Icons/Instagrampixel.png",
    pixelIcon: true,
    text: "Follow me on Instagram!",
    links: [{ label: "Instagram", url: "https://www.instagram.com/dannemardunovich/" }],
  },
];

// The player: a 16×16 image (or [column, row] in the people sheet).
export const PLAYER_SPRITE = "Units/Hero.png";

export const GROUP_LABELS = {
  project: "Projects",
  about: "About",
  contact: "Contact",
  cv: "CV",
};
