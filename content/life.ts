import type { Branch, TreeEvent } from "@/lib/types";

/**
 * The life tree. Lanes, curves and order are worked out from this.
 *
 * - `branches`: one root (no `from`) plus a branch per chapter. Branches can
 *   share a color (all internships use the work color).
 * - `events`: a branch's first event is where it splits off; a `merge`
 *   joins it back (without a title it's a small row: date and branch only).
 *   Another event on a merged branch splits it off again; on the same date
 *   as the merge, right after it, it splits off from that merge's dot (one
 *   internship ending and the next starting). The last event is HEAD;
 *   branches still running there fade out below it. A milestone without a
 *   title is just a marker (HEAD at "now"); anywhere
 *   else, with no text either, just a dot (the root's start).
 * - Dates: "YYYY", "YYYY-MM", "YYYY-MM-DD" or "now".
 *
 * A project hangs from the branch it was built on:
 *
 *   {
 *     kind: "project",
 *     branch: "epitech",
 *     date: "2022-03",
 *     title: "Project name",
 *     text: "What it does, in a line or two.",
 *     project: {
 *       image: "/projects/name.png", // in /public; leave out for no image
 *       imageFit: "contain", // for logos; screenshots fill the frame
 *       imageDark: "/projects/name-white.png", // optional, shown in dark mode
 *       tags: ["Next.js", "Supabase"],
 *       links: [{ label: "Source code", href: "https://github.com/…" }],
 *       demo: { label: "Play in browser", src: "/demos/name.html" }, // opens in a modal
 *       note: "Discontinued.", // small print under the links; optional
 *     },
 *   },
 */

const color = {
  life: "var(--ink)", // follows the theme
  school: "#2F5BEA",
  abroad: "#EE7A1F",
  work: "#0E8C78",
  project: "#9C44FF", // Savy's own purple
};

export const branches = [
  { id: "main", color: color.life },
  { id: "epitech", color: color.school, from: "main" },
  { id: "onestock", color: color.work, from: "epitech" },
  { id: "pixilib", color: color.work, from: "epitech" },
  { id: "exchange", color: color.abroad, from: "epitech" },
  { id: "savy", color: color.project, from: "epitech" },
  { id: "capgemini", color: color.work, from: "epitech" },
] satisfies Branch[];

export const events = [
  {
    kind: "milestone",
    branch: "main",
    date: "2021-09-27",
  },
  {
    kind: "milestone",
    branch: "epitech",
    date: "2021-09-27",
    title: "Started at Epitech",
    text: "Grande École Programme (PGE), five years. Toulouse campus.",
  },

  {
    kind: "milestone",
    branch: "onestock",
    date: "2022-07-19",
    title: "Internship at OneStock",
    text: "Full-time. Scraped prospective clients' online stores to list every product with its colors and sizes, and which were out of stock.",
  },
  {
    kind: "merge",
    branch: "onestock",
    date: "2022-12-30",
  },
  {
    kind: "project",
    branch: "epitech",
    date: "2023-05",
    title: "Zappy",
    text: "A network game: AI players gather food and stones on a tile map and level up through group rituals; the first team with six players at the top level wins. Server in C, live viewer in C++ with Raylib. Epitech end-of-year project in a team of six. Built the AI client: players that feed themselves, collect stones and call each other to level up together.",
    project: {
      image: "/projects/zappy.jpg",
      imageAlt: "The Zappy viewer: players on a grid of grass tiles strewn with food and stones",
      tags: ["C", "C++", "Raylib"],
      links: [{ label: "Source code", href: "https://github.com/chaquentin/zappy" }],
    },
  },

  {
    kind: "milestone",
    branch: "pixilib",
    date: "2023-09-21",
    title: "Internship at Pixilib",
    text: "Part-time, two days a week (Thursday and Friday). Back-end developer.",
  },
  {
    kind: "project",
    branch: "pixilib",
    date: "2023-09-21",
    title: "GaelO",
    text: "Medical imaging platform for clinical trials: centralizes the scans and runs their independent review. Worked on its back end.",
    project: {
      image: "/projects/gaelo.svg",
      imageAlt: "GaelO logo",
      imageFit: "contain",
      tags: ["NestJS"],
      links: [{ label: "Website", href: "https://gaelo.fr" }],
    },
  },
  // Second internship at Pixilib: same date as the merge, so it splits off from that same point.
  {
    kind: "merge",
    branch: "pixilib",
    date: "2024-02-01",
  },
  {
    kind: "milestone",
    branch: "pixilib",
    date: "2024-02-01",
    title: "Full-time at Pixilib",
    text: "Same back-end role, now five days a week.",
  },
  {
    kind: "merge",
    branch: "pixilib",
    date: "2024-05-31",
  },

  {
    kind: "project",
    branch: "savy",
    date: "2024-07",
    title: "Savy",
    text: "A language-learning app: practice speaking and writing with AI conversation partners. End-of-study project (Epitech Innovative Project), two years as an AI and back-end developer in a team of six.",
    project: {
      image: "/projects/savy.svg",
      imageDark: "/projects/savy-dark.svg",
      imageAlt: "Savy logo",
      imageFit: "contain",
      links: [{ label: "Website", href: "https://savy-eip.github.io/WEB-Savy/" }],
      note: "Discontinued when the project ended: the website is still up, but the app no longer works.",
    },
  },
  {
    kind: "milestone",
    branch: "exchange",
    date: "2024-08-30",
    title: "Exchange at Keimyung University",
    text: "Daegu, South Korea.",
  },
  {
    kind: "project",
    branch: "exchange",
    date: "2024-09",
    title: "Gravity Fight",
    text: "A fighting game built on real gravity, played on one screen with controllers. First-semester capstone game at Keimyung University, three months in a team of four. Worked on the gameplay and the gravity physics.",
    project: {
      image: "/projects/gravity-fight-title.jpg",
      imageAlt: "Gravity Fight title in pink neon, with a rocket and a revolver",
      tags: ["Godot"],
    },
  },
  {
    kind: "project",
    branch: "exchange",
    date: "2025-03",
    title: "Prophunt",
    text: "A prop hunt game: one team hides as objects around the map, the other hunts them down. Second-semester capstone game at Keimyung University, three months in a team of six. Worked on the gameplay.",
    project: {
      image: "/projects/prophunt.jpg",
      imageAlt: "Two hunter characters to choose from in Prophunt",
      tags: ["Unity"],
    },
  },
  {
    kind: "project",
    branch: "exchange",
    date: "2025-03",
    title: "3D-Party",
    text: "A handheld game console on an ESP32: a small screen, a joystick, two buttons and a buzzer. Six games, from Minesweeper, Memory, Breakout and Pong to a small 3D shooter, plus Connect 4 against a second console over ESP-NOW. Built at Keimyung University in a team of two: my teammate designed the custom PCB, I wrote all the code.",
    project: {
      image: "/projects/3d-party.jpg",
      imageAlt: "Two 3D-Party consoles playing Connect 4 against each other",
      tags: ["ESP32", "C++", "ESP-NOW"],
      demo: {
        label: "Play in browser",
        src: "/demos/3d-party.html",
        hint: "Two consoles side by side. Player 1: WASD, F, G. Player 2: arrows, K, L.",
      },
    },
  },
  {
    kind: "merge",
    branch: "exchange",
    date: "2025-06-30",
    title: "Back from Daegu",
    text: "Two semesters of game development, machine learning and computer graphics, a capstone game each semester, and Korean.",
  },

  {
    kind: "milestone",
    branch: "pixilib",
    date: "2025-09-15",
    title: "Back at Pixilib",
    text: "Part-time, three days a week (Monday to Wednesday). A bit of everything: back end, front end, internal tools and AI.",
  },
  {
    kind: "merge",
    branch: "pixilib",
    date: "2026-02-25",
  },

  {
    kind: "milestone",
    branch: "capgemini",
    date: "2026-03-02",
    title: "Internship at Capgemini",
    text: "Full-time. Worked on an internal tool for business users, on an aerospace project.",
  },
  {
    kind: "merge",
    branch: "savy",
    date: "2026-07",
  },
  // The internship ends where the job splits off.
  {
    kind: "merge",
    branch: "capgemini",
    date: "2026-09",
  },
  {
    kind: "milestone",
    branch: "capgemini",
    date: "2026-09",
    title: "Developer at Capgemini",
    text: "Full-time, permanent contract, still on the same internal tool.",
  },
  {
    kind: "merge",
    branch: "epitech",
    date: "2026-11-26",
    title: "Graduated from Epitech",
    text: "State-approved Master's-level degree (EQF level 7) in software engineering and IT security, plus the Software Engineering Expert certification (RNCP level 7).",
  },
  {
    kind: "project",
    branch: "main",
    date: "2026-12",
    title: "aldn.io",
    text: "A platform that lists the apps I make for fun.",
    project: {
      image: "/projects/aldn.svg",
      imageAlt: "aldn.io logo: an orange letter A made of square cells",
      tags: ["Next.js", "TypeScript"],
      links: [
        { label: "Website", href: "https://aldn.io" },
        { label: "Source code", href: "https://github.com/aldn-io/ALDN" },
      ],
    },
  },

  // HEAD: where things stand today.
  {
    kind: "milestone",
    branch: "capgemini",
    date: "now",
  },
] satisfies TreeEvent[];
