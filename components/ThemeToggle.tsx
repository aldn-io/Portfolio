"use client";

import { THEME_KEY } from "@/lib/theme";
import { MoonIcon, SunIcon } from "./icons";
import styles from "./ThemeToggle.module.css";

function isDark(root: HTMLElement): boolean {
  const picked = root.dataset.theme;
  return picked ? picked === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
}

/** Flips between light and dark and remembers the choice. CSS shows the right icon. */
export function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const next = isDark(root) ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Storage blocked (private mode): the choice lasts until the page reloads.
    }
  }

  return (
    <button type="button" className={styles.toggle} onClick={toggle} aria-label="Toggle dark mode" title="Toggle dark mode">
      <MoonIcon className={styles.moon} />
      <SunIcon className={styles.sun} />
    </button>
  );
}
