/** A line in the tree: your life ("main") or a chapter that splits off it. */
export interface Branch {
  /** Unique id, shown as the branch name on the page. */
  id: string;
  /** Line and dot color, any CSS color. */
  color: string;
  /** The branch this one splits off from. Leave it out for the root branch. */
  from?: string;
}

export interface ProjectLink {
  label: string;
  href: string;
}

/** A page under /public that runs the project, opened in a modal from the card. */
export interface ProjectDemo {
  /** Button text, e.g. "Play in browser". */
  label: string;
  /** Path under /public, e.g. "/demos/game.html". */
  src: string;
  /** One line shown above the demo, e.g. the controls. */
  hint?: string;
}

export interface Project {
  tags?: string[];
  links?: ProjectLink[];
  demo?: ProjectDemo;
  /** Small print under the links, e.g. that a project is discontinued. */
  note?: string;
  /** Path under /public, e.g. "/projects/coffee.png". Leave it out for a card without image. */
  image?: string;
  imageAlt?: string;
  /** Optional version of `image` for dark mode, e.g. a white logo. */
  imageDark?: string;
  /** "cover" (default) fills the frame, for screenshots; "contain" shows all of it, for logos. */
  imageFit?: "cover" | "contain";
}

interface BaseEvent {
  /**
   * The branch this happened on. A branch's first event is where it splits
   * off its `from` branch, so there is no separate "start" kind. After a
   * merge, the next event on the same branch splits it off again.
   */
  branch: string;
  /**
   * "YYYY", "YYYY-MM", "YYYY-MM-DD", or "now" (always last). Events are
   * sorted by date; equal dates keep file order. Shown as month and year.
   */
  date: string;
  title: string;
  text?: string;
}

/** Without a title it is just a marker, e.g. HEAD at "now" on the branch you're on. */
export type MilestoneEvent = Omit<BaseEvent, "title"> & { kind: "milestone"; title?: string };
export type ProjectEvent = BaseEvent & { kind: "project"; project: Project };
/**
 * Ends `branch` and joins it back into `into` (by default the branch it split
 * off from). The dot is drawn on the branch it joins. Without a title the row
 * is small: just the date and the branch that ended.
 */
export type MergeEvent = Omit<BaseEvent, "title"> & { kind: "merge"; into?: string; title?: string };

export type TreeEvent = MilestoneEvent | ProjectEvent | MergeEvent;
