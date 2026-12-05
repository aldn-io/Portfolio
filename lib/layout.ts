import { dateKey, parseDate } from "./date";
import type { Branch, TreeEvent } from "./types";

/** How a lane continues below the row's dot. */
export type Below = "none" | "solid" | "dashed";

/** A vertical line in one lane of one row. */
export interface Segment {
  lane: number;
  color: string;
  /** Line from the top of the row down to the dot height. */
  above: boolean;
  /** Line from the dot height down to the bottom of the row. */
  below: Below;
}

/**
 * A fork runs from the parent lane (`from`) across and down to the new
 * branch's dot (`to`). A merge runs down the ending lane (`from`) and across
 * to the dot on the branch it joins (`to`).
 */
export interface Curve {
  kind: "fork" | "merge";
  from: number;
  to: number;
  color: string;
}

export type DotShape = "ring" | "diamond" | "head";

export interface Row {
  key: string;
  event: TreeEvent;
  /** The branch the event is on. For a merge, the branch that ends. */
  source: Branch;
  /** The branch the dot sits on. For a merge, the branch being joined. */
  branch: Branch;
  lane: number;
  dot: DotShape;
  segments: Segment[];
  curve?: Curve;
  /**
   * A fork leaving from this row's dot, down to the next row: a branch that
   * splits off from the same point a merge joined (same date, right after).
   */
  out?: Curve;
  /** The newest event: drawn as HEAD, with the lines fading out below. */
  isHead: boolean;
}

export interface TreeLayout {
  rows: Row[];
  /** Number of lanes the widest row needs. */
  laneCount: number;
}

export class TreeError extends Error {
  override name = "TreeError";
}

/**
 * Turns branches and events into rows for a `git log --graph`-style tree.
 *
 * Events are sorted by date. A branch's first event splits it off its parent
 * into the first free lane to the right of the parent; a merge event joins it
 * back and frees its lane for later branches. An event on a branch that has
 * merged splits it off again (e.g. going back to the same company). When that
 * split comes right after a merge into its parent, on the same date, it leaves
 * from the merge's dot: one chapter ends and the next starts at one point.
 */
export function layoutTree(branches: readonly Branch[], events: readonly TreeEvent[]): TreeLayout {
  const byId = indexBranches(branches);
  const ordered = sortEvents(events);

  const lanes: (string | undefined)[] = [];
  const laneOf = new Map<string, number>();
  const rows: Row[] = [];
  let laneCount = 0;

  ordered.forEach((event, index) => {
    const name = describe(event);
    const branch = byId.get(event.branch);
    if (!branch) throw new TreeError(`${name} is on unknown branch "${event.branch}"`);

    // Lanes running into this row from the row above.
    const incoming = lanes.flatMap((id, lane) => (id === undefined ? [] : [{ lane, id }]));

    let curve: Curve | undefined;
    let startedLane: number | undefined;
    // Split off from the dot of the merge just above (drawn in that row).
    let fromMergeDot = false;

    if (!laneOf.has(branch.id)) {
      if (event.kind === "merge") {
        throw new TreeError(`Branch "${branch.id}" merges at ${event.date} before it has started`);
      }
      if (branch.from === undefined) {
        startedLane = firstFreeLane(lanes, 0);
      } else {
        const parentLane = laneOf.get(branch.from);
        if (parentLane === undefined) {
          throw new TreeError(
            `Branch "${branch.id}" splits off "${branch.from}" at ${event.date}, but "${branch.from}" is not running then`,
          );
        }
        const previous = rows.at(-1);
        fromMergeDot =
          previous?.curve?.kind === "merge" &&
          previous.lane === parentLane &&
          !previous.out &&
          dateKey(parseDate(previous.event.date)!) === dateKey(parseDate(event.date)!);
        // Out of a merge's dot, back into the lane that merged when it's free: one "}" shape.
        const mergedLane = previous?.curve?.from;
        startedLane =
          fromMergeDot && mergedLane !== undefined && mergedLane > parentLane && lanes[mergedLane] === undefined
            ? mergedLane
            : firstFreeLane(lanes, parentLane + 1);
        const fork: Curve = { kind: "fork", from: parentLane, to: startedLane, color: branch.color };
        if (fromMergeDot) previous!.out = fork;
        else curve = fork;
      }
      lanes[startedLane] = branch.id;
      laneOf.set(branch.id, startedLane);
    }

    const ownLane = laneOf.get(branch.id)!;
    let dotLane = ownLane;
    let dotBranch = branch;

    if (event.kind === "merge") {
      const targetId = event.into ?? branch.from;
      if (targetId === undefined) throw new TreeError(`The root branch "${branch.id}" cannot merge`);
      const target = byId.get(targetId);
      if (!target) throw new TreeError(`Branch "${branch.id}" merges into unknown branch "${targetId}"`);
      const targetLane = laneOf.get(target.id);
      if (targetLane === undefined) {
        throw new TreeError(`Branch "${branch.id}" merges into "${target.id}" at ${event.date}, but "${target.id}" is not running then`);
      }
      curve = { kind: "merge", from: ownLane, to: targetLane, color: branch.color };
      dotLane = targetLane;
      dotBranch = target;
    }

    const segments: Segment[] = [];
    for (const { lane, id } of incoming) {
      // The merging lane is drawn by its curve.
      if (event.kind === "merge" && lane === ownLane) continue;
      segments.push({ lane, color: byId.get(id)!.color, above: true, below: "solid" });
    }
    if (startedLane !== undefined) {
      segments.push({ lane: startedLane, color: branch.color, above: fromMergeDot, below: "solid" });
    }
    segments.sort((a, b) => a.lane - b.lane);

    if (event.kind === "merge") {
      // Freed: a later event on this branch splits it off again.
      lanes[ownLane] = undefined;
      laneOf.delete(branch.id);
      while (lanes.length > 0 && lanes[lanes.length - 1] === undefined) lanes.pop();
    }

    rows.push({
      key: `${index}-${event.branch}-${event.date}`,
      event,
      source: branch,
      branch: dotBranch,
      lane: dotLane,
      dot: event.kind === "project" ? "diamond" : "ring",
      segments,
      curve,
      isHead: false,
    });

    const widest = Math.max(dotLane, ...segments.map((s) => s.lane), curve ? Math.max(curve.from, curve.to) : 0);
    laneCount = Math.max(laneCount, widest + 1);
  });

  const head = rows.at(-1);
  if (head) {
    head.isHead = true;
    head.dot = "head";
    // Whatever is still running fades out below the newest event.
    for (const segment of head.segments) {
      if (segment.below === "solid") segment.below = "dashed";
    }
  }

  return { rows, laneCount };
}

/** How an event is named in error messages. */
function describe(event: TreeEvent): string {
  return event.title ? `"${event.title}" (${event.date})` : `The ${event.kind} on "${event.branch}" at ${event.date}`;
}

function indexBranches(branches: readonly Branch[]): Map<string, Branch> {
  const byId = new Map<string, Branch>();
  for (const branch of branches) {
    if (byId.has(branch.id)) throw new TreeError(`Branch "${branch.id}" is defined twice`);
    byId.set(branch.id, branch);
  }
  const roots = branches.filter((b) => b.from === undefined);
  if (roots.length !== 1) {
    throw new TreeError(`Exactly one branch must have no "from" (the root), found ${roots.length}`);
  }
  for (const branch of branches) {
    if (branch.from !== undefined && !byId.has(branch.from)) {
      throw new TreeError(`Branch "${branch.id}" splits off unknown branch "${branch.from}"`);
    }
  }
  return byId;
}

function sortEvents(events: readonly TreeEvent[]): TreeEvent[] {
  return events
    .map((event, index) => {
      const date = parseDate(event.date);
      if (!date) {
        throw new TreeError(`${describe(event)} has a bad date; use "YYYY", "YYYY-MM", "YYYY-MM-DD" or "now"`);
      }
      return { event, index, key: dateKey(date) };
    })
    .sort((a, b) => a.key - b.key || a.index - b.index)
    .map(({ event }) => event);
}

function firstFreeLane(lanes: readonly (string | undefined)[], from: number): number {
  let lane = from;
  while (lanes[lane] !== undefined) lane += 1;
  return lane;
}
