import type { CSSProperties } from "react";
import { formatDate, NOW } from "@/lib/date";
import { layoutTree, type Curve, type Row, type Segment } from "@/lib/layout";
import type { Branch, TreeEvent } from "@/lib/types";
import { ProjectCard } from "./ProjectCard";
import styles from "./Tree.module.css";

interface Action {
  label: string;
  href: string;
}

interface TreeProps {
  branches: readonly Branch[];
  events: readonly TreeEvent[];
  /** Link shown under the newest event (HEAD). */
  headAction?: Action;
}

/** CSS custom properties for the graph pieces: lane, span and color. */
function vars(values: Record<`--${string}`, string | number>): CSSProperties {
  return values as CSSProperties;
}

function cx(...names: (string | false | undefined)[]): string {
  return names.filter(Boolean).join(" ");
}

export function Tree({ branches, events, headAction }: TreeProps) {
  const { rows, laneCount } = layoutTree(branches, events);

  return (
    <ol className={styles.tree} style={vars({ "--lanes": laneCount })}>
      {rows.map((row) => (
        <TreeRow key={row.key} row={row} headAction={headAction} />
      ))}
    </ol>
  );
}

function TreeRow({ row, headAction }: { row: Row; headAction?: Action }) {
  const { event, branch, source } = row;
  const dotVars = vars({ "--i": row.lane, "--c": branch.color });
  // A merge with nothing to say is just its date and the branch that ended.
  const compact = event.kind === "merge" && !event.title && !event.text;
  // A milestone with nothing to say (the root's start) is just its dot.
  const bare = event.kind === "milestone" && !event.title && !event.text && !row.isHead;
  const chip = compact ? source : branch;

  if (bare) {
    return (
      <li className={cx(styles.row, styles.bare)} aria-hidden="true">
        <div className={styles.graph}>
          {row.segments.map((segment) => (
            <SegmentLines key={segment.lane} segment={segment} />
          ))}
          {row.curve && <CurveLine curve={row.curve} />}
          {row.out && <CurveLine curve={row.out} fromDot />}
          <i className={cx(styles.dot, styles[row.dot])} style={dotVars} />
        </div>
      </li>
    );
  }

  return (
    <li className={cx(styles.row, compact && styles.compact)}>
      <div className={styles.graph} aria-hidden="true">
        {!compact && <i className={styles.tick} style={dotVars} />}
        {row.segments.map((segment) => (
          <SegmentLines key={segment.lane} segment={segment} />
        ))}
        {row.curve && <CurveLine curve={row.curve} />}
        {row.out && <CurveLine curve={row.out} fromDot />}
        <i className={cx(styles.dot, styles[row.dot])} style={dotVars} />
      </div>

      <div className={styles.content}>
        <p className={styles.meta}>
          {row.isHead && (
            <span className={styles.chip} style={dotVars}>
              HEAD → {branch.id}
            </span>
          )}
          {event.date === NOW ? (
            <span>{formatDate(event.date)}</span>
          ) : (
            <time dateTime={event.date}>{formatDate(event.date)}</time>
          )}
          {!row.isHead && (
            <span className={styles.chip} style={vars({ "--c": chip.color })}>
              {chip.id}
            </span>
          )}
        </p>

        {event.kind === "project" ? (
          <ProjectCard title={event.title} text={event.text} project={event.project} />
        ) : (
          <>
            {event.title && <h3 className={styles.title}>{event.title}</h3>}
            {event.text && <p className={styles.text}>{event.text}</p>}
          </>
        )}

        {row.isHead && headAction && (
          <a href={headAction.href} className={styles.action}>
            {headAction.label}
          </a>
        )}
      </div>
    </li>
  );
}

function SegmentLines({ segment }: { segment: Segment }) {
  const style = vars({ "--i": segment.lane, "--c": segment.color });

  if (segment.above && segment.below === "solid") {
    return <i className={cx(styles.line, styles.full)} style={style} />;
  }
  return (
    <>
      {segment.above && <i className={cx(styles.line, styles.up)} style={style} />}
      {segment.below === "solid" && <i className={cx(styles.line, styles.down)} style={style} />}
      {segment.below === "dashed" && <i className={styles.fade} style={style} />}
    </>
  );
}

/** `fromDot`: a fork that leaves from this row's dot and runs down into the next row. */
function CurveLine({ curve, fromDot = false }: { curve: Curve; fromDot?: boolean }) {
  const left = Math.min(curve.from, curve.to);
  // A fork's vertical part is on the new branch; a merge's is on the ending one.
  const verticalLane = curve.kind === "fork" ? curve.to : curve.from;
  const side = verticalLane > left ? "Right" : "Left";
  const kind = fromDot ? "forkOut" : curve.kind;

  return (
    <i
      className={cx(styles.curve, styles[`${kind}${side}`])}
      style={vars({ "--i": left, "--n": Math.abs(curve.from - curve.to), "--c": curve.color })}
    />
  );
}
