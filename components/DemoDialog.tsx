"use client";

import { useRef, useState } from "react";
import type { ProjectDemo } from "@/lib/types";
import styles from "./DemoDialog.module.css";

/** A button that opens a demo page in a modal. The page only loads once it is opened. */
export function DemoDialog({ title, demo }: { title: string; demo: ProjectDemo }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [opened, setOpened] = useState(false);

  function open() {
    setOpened(true);
    dialog.current?.showModal();
    // Keys go to the demo straight away, without a click inside it first.
    requestAnimationFrame(() => frame.current?.focus());
  }

  return (
    <>
      <button type="button" className={styles.open} onClick={open}>
        {demo.label}
      </button>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label={`${title}: ${demo.label}`}
        onClose={() => setOpened(false)}
        onClick={(e) => {
          // A click on the backdrop closes it.
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className={styles.bar}>
          <span className={styles.name}>{title}</span>
          {demo.hint && <span className={styles.hint}>{demo.hint}</span>}
          <form method="dialog">
            <button type="submit" className={styles.close} aria-label="Close">
              ×
            </button>
          </form>
        </div>
        {/* Unloaded on close, so the game stops and its sound with it. */}
        {opened && <iframe ref={frame} src={demo.src} title={`${title} demo`} className={styles.frame} />}
      </dialog>
    </>
  );
}
