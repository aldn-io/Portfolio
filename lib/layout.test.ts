import { describe, expect, it } from "vitest";
import { branches as lifeBranches, events as lifeEvents } from "@/content/life";
import { formatDate } from "./date";
import { layoutTree, TreeError } from "./layout";
import type { Branch, TreeEvent } from "./types";

const branches: Branch[] = [
  { id: "main", color: "black" },
  { id: "school", color: "blue", from: "main" },
  { id: "exchange", color: "orange", from: "school" },
  { id: "internship", color: "teal", from: "school" },
];

const m = (branch: string, date: string, title = `${branch} ${date}`): TreeEvent => ({
  kind: "milestone",
  branch,
  date,
  title,
});
const merge = (branch: string, date: string, into?: string): TreeEvent => ({
  kind: "merge",
  branch,
  date,
  title: `${branch} merges`,
  into,
});

describe("layoutTree", () => {
  it("lays out the real content in four lanes", () => {
    const { rows, laneCount } = layoutTree(lifeBranches, lifeEvents);
    expect(laneCount).toBe(4);
    const label = (r: (typeof rows)[number]) =>
      r.event.title ?? (r.event.kind === "merge" ? `(${r.source.id} ends)` : `(${r.source.id})`);
    expect(rows.map((r) => [label(r), r.lane, r.branch.id])).toEqual([
      ["(main)", 0, "main"],
      ["Started at Epitech", 1, "epitech"],
      ["Internship at OneStock", 2, "onestock"],
      ["(onestock ends)", 1, "epitech"],
      ["Zappy", 1, "epitech"],
      ["Internship at Pixilib", 2, "pixilib"],
      ["GaelO", 2, "pixilib"],
      // The part-time internship ends where the full-time one splits off.
      ["(pixilib ends)", 1, "epitech"],
      ["Full-time at Pixilib", 2, "pixilib"],
      ["(pixilib ends)", 1, "epitech"],
      // Savy (July 2024 to July 2026) keeps lane 2, so what starts meanwhile goes to lane 3.
      ["Savy", 2, "savy"],
      ["Exchange at Keimyung University", 3, "exchange"],
      ["Gravity Fight", 3, "exchange"],
      ["Prophunt", 3, "exchange"],
      ["3D-Party", 3, "exchange"],
      ["Back from Daegu", 1, "epitech"],
      ["Back at Pixilib", 3, "pixilib"],
      ["(pixilib ends)", 1, "epitech"],
      ["Internship at Capgemini", 3, "capgemini"],
      ["(savy ends)", 1, "epitech"],
      // The internship ends where the job splits off, back into lane 3.
      ["(capgemini ends)", 1, "epitech"],
      ["Developer at Capgemini", 3, "capgemini"],
      ["Graduated from Epitech", 0, "main"],
      ["aldn.io", 0, "main"],
      ["(capgemini)", 3, "capgemini"],
    ]);
    // Capgemini is still running: HEAD sits on it, main and capgemini fade out below.
    const head = rows.at(-1)!;
    expect(head.isHead).toBe(true);
    expect(head.segments.map((s) => [s.lane, s.below])).toEqual([
      [0, "dashed"],
      [3, "dashed"],
    ]);
  });

  it("names untitled merges in errors", () => {
    const untitled: TreeEvent = { kind: "merge", branch: "school", date: "soon" };
    expect(() => layoutTree(branches, [m("main", "2019"), untitled])).toThrow(/The merge on "school" at soon/);
  });

  it("splits a merged branch off again when it has a later event", () => {
    const { rows } = layoutTree(branches, [
      m("main", "2019"),
      m("school", "2020"),
      m("internship", "2021-01"),
      merge("internship", "2021-06"),
      m("internship", "2022-01"),
      merge("internship", "2022-06"),
      m("main", "now"),
    ]);
    expect(rows[4]!.curve).toEqual({ kind: "fork", from: 1, to: 2, color: "teal" });
    expect(rows[5]!.curve).toEqual({ kind: "merge", from: 2, to: 1, color: "teal" });
  });

  it("splits off from a merge's dot when it starts again on the same date", () => {
    const { rows } = layoutTree(branches, [
      m("main", "2019"),
      m("school", "2020"),
      m("internship", "2021-01"),
      merge("internship", "2021-06-30"),
      m("internship", "2021-06-30", "second internship"),
      m("main", "now"),
    ]);
    const [, , , merged, again] = rows;
    // The merge row draws the fork out of its own dot...
    expect(merged!.curve).toEqual({ kind: "merge", from: 2, to: 1, color: "teal" });
    expect(merged!.out).toEqual({ kind: "fork", from: 1, to: 2, color: "teal" });
    // ...so the next row has no fork of its own, just the lane coming down.
    expect(again!.curve).toBeUndefined();
    expect(again!.segments.find((s) => s.lane === 2)).toEqual({
      lane: 2,
      color: "teal",
      above: true,
      below: "solid",
    });
  });

  it("splits off from a merge's dot back into the lane that merged, when it's free", () => {
    const { rows } = layoutTree(branches, [
      m("main", "2019"),
      m("school", "2020"),
      m("exchange", "2021-01"),
      m("internship", "2021-02"),
      merge("exchange", "2021-06"),
      merge("internship", "2021-09"),
      m("internship", "2021-09", "the job"),
    ]);
    // Lane 2 is free too, but the job goes back to lane 3, where the internship was.
    expect(rows[5]!.out).toEqual({ kind: "fork", from: 1, to: 3, color: "teal" });
    expect(rows[6]!.lane).toBe(3);
  });

  it("forks as usual when the new start is on another date or off another branch", () => {
    const later = layoutTree(branches, [
      m("main", "2019"),
      m("school", "2020"),
      m("internship", "2021-01"),
      merge("internship", "2021-06-30"),
      m("internship", "2021-07-01"),
    ]).rows;
    expect(later[3]!.out).toBeUndefined();
    expect(later[4]!.curve?.kind).toBe("fork");

    // Merging into main, then splitting off school: not the same parent.
    const elsewhere = layoutTree(branches, [
      m("main", "2019"),
      m("school", "2020"),
      m("internship", "2021-01"),
      merge("internship", "2021-06", "main"),
      m("exchange", "2021-06"),
    ]).rows;
    expect(elsewhere[3]!.out).toBeUndefined();
    expect(elsewhere[4]!.curve).toEqual({ kind: "fork", from: 1, to: 2, color: "orange" });
  });

  it("starts the root lane at its first dot", () => {
    const { rows } = layoutTree(branches, [m("main", "2019")]);
    expect(rows[0]!.segments).toEqual([{ lane: 0, color: "black", above: false, below: "dashed" }]);
  });

  it("forks a branch into the first free lane right of its parent", () => {
    const { rows } = layoutTree(branches, [m("main", "2019"), m("school", "2020"), m("main", "2021")]);
    const fork = rows[1]!;
    expect(fork.lane).toBe(1);
    expect(fork.curve).toEqual({ kind: "fork", from: 0, to: 1, color: "blue" });
    expect(fork.segments).toEqual([
      { lane: 0, color: "black", above: true, below: "solid" },
      { lane: 1, color: "blue", above: false, below: "solid" },
    ]);
  });

  it("merges into the parent, puts the dot there and frees the lane", () => {
    const { rows } = layoutTree(branches, [
      m("main", "2019"),
      m("school", "2020"),
      m("exchange", "2021-01"),
      merge("exchange", "2021-06"),
      m("internship", "2022"),
      m("main", "2023"),
    ]);
    const back = rows[3]!;
    expect(back.lane).toBe(1);
    expect(back.branch.id).toBe("school");
    expect(back.curve).toEqual({ kind: "merge", from: 2, to: 1, color: "orange" });
    expect(back.segments.map((s) => s.lane)).toEqual([0, 1]);
    // The freed lane is reused by the next branch.
    expect(rows[4]!.lane).toBe(2);
  });

  it("supports merging into a branch other than the parent", () => {
    const { rows } = layoutTree(branches, [
      m("main", "2019"),
      m("school", "2020"),
      m("exchange", "2021"),
      merge("exchange", "2022", "main"),
      m("main", "2023"),
    ]);
    expect(rows[3]!.curve).toEqual({ kind: "merge", from: 2, to: 0, color: "orange" });
    expect(rows[3]!.branch.id).toBe("main");
  });

  it("marks the newest event as HEAD and fades running lines out below it", () => {
    const { rows } = layoutTree(branches, [m("main", "2019"), m("school", "2020"), m("main", "2021")]);
    const head = rows.at(-1)!;
    expect(head.isHead).toBe(true);
    expect(head.dot).toBe("head");
    expect(head.segments.every((s) => s.below === "dashed")).toBe(true);
    expect(rows.filter((r) => r.isHead)).toHaveLength(1);
  });

  it("draws projects as diamonds", () => {
    const project: TreeEvent = { kind: "project", branch: "main", date: "2020", title: "P", project: {} };
    const { rows } = layoutTree(branches, [m("main", "2019"), project, m("main", "2021")]);
    expect(rows[1]!.dot).toBe("diamond");
  });

  it("sorts by date, less precise first, now last, and keeps file order for equal dates", () => {
    const { rows } = layoutTree(branches, [
      m("main", "now", "e"),
      m("main", "2020-05-10", "d"),
      m("main", "2020-05", "b"),
      m("main", "2020", "a"),
      m("main", "2020-05", "c"),
    ]);
    expect(rows.map((r) => r.event.title)).toEqual(["a", "b", "c", "d", "e"]);
  });

  it.each([
    ["an unknown branch", [m("main", "2019"), m("nope", "2020")], /unknown branch "nope"/],
    ["a merge before the branch starts", [m("main", "2019"), merge("school", "2020")], /before it has started/],
    ["a fork off a branch that is not running", [m("main", "2019"), m("exchange", "2020")], /"school" is not running/],
    ["a day-first date", [m("main", "05/10/2021")], /use "YYYY", "YYYY-MM", "YYYY-MM-DD" or "now"/],
    ["an impossible month", [m("main", "2021-13")], /use "YYYY"/],
    ["a merge of the root", [m("main", "2019"), merge("main", "2020")], /root branch "main" cannot merge/],
  ])("rejects %s", (_name, events, message) => {
    expect(() => layoutTree(branches, events)).toThrow(message);
  });

  it("rejects branch sets without exactly one root", () => {
    expect(() => layoutTree([{ id: "a", color: "x" }, { id: "b", color: "x" }], [])).toThrow(TreeError);
    expect(() => layoutTree([{ id: "a", color: "x", from: "a" }], [])).toThrow(TreeError);
  });
});

describe("formatDate", () => {
  it("formats years, months, days and now", () => {
    expect(formatDate("2019")).toBe("2019");
    expect(formatDate("2021-03")).toBe("Mar 2021");
    expect(formatDate("2021-10-05")).toBe("Oct 2021");
    expect(formatDate("now")).toBe("Now");
  });
});
