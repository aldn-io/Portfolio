import type { Branch, TreeEvent } from "@/lib/types";

/**
 * The life tree. Lanes, curves and order are worked out from this.
 *
 * - `branches`: one root (no `from`) plus a branch per chapter. Branches can
 *   share a color (all internships use the work color).
 * - `events`: a branch's first event is where it splits off; a `merge`
 *   joins it back (without a title it's a small row: date and branch only).
 *   Another event on a merged branch splits it off again. The last event is
 *   HEAD; branches still running there fade out below it.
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
    title: "Initial commit",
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
    kind: "milestone",
    branch: "exchange",
    date: "2024-08-30",
    title: "Exchange at Keimyung University",
    text: "Daegu, South Korea.",
  },
  {
    kind: "project",
    branch: "savy",
    date: "2024-10", // placeholder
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
    kind: "merge",
    branch: "exchange",
    date: "2025-06-30",
    title: "Back from Daegu",
    text: "Two semesters of game development, machine learning and computer graphics, a year-long game capstone project, and Korean.",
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
    date: "2026-10", // placeholder
  },
  {
    kind: "merge",
    branch: "epitech",
    date: "2026-11-26",
    title: "Graduated from Epitech",
    text: "State-approved Master's-level degree (EQF level 7) in software engineering and IT security, plus the Software Engineering Expert certification (RNCP level 7).",
  },

  {
    kind: "milestone",
    branch: "capgemini",
    date: "now",
    title: "Developer at Capgemini",
    text: "Full-time since September 2026, still on the same internal tool.",
  },
] satisfies TreeEvent[];
