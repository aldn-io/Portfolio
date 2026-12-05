import { BranchIcon } from "@/components/icons";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Tree } from "@/components/Tree";
import { branches, events } from "@/content/life";
import { site } from "@/content/site";
import styles from "./page.module.css";

export default function Home() {
  const year = new Date().getFullYear();

  return (
    <>
      <header className={styles.header}>
        <a href={site.links.home ?? "#top"} className={styles.brand}>
          <BranchIcon />
          {site.handle}
        </a>
        <nav aria-label="Main" className={styles.nav}>
          <a href="#tree" className={styles.navLink}>
            Tree
          </a>
          <a href="#contact" className={styles.navLink}>
            Contact
          </a>
          {site.links.resume && (
            <a href={site.links.resume} className={styles.resume}>
              Résumé (PDF)
            </a>
          )}
          <ThemeToggle />
        </nav>
      </header>

      <main>
        <section id="top" className={styles.hero}>
          <p className={styles.prompt}>
            ~/{site.handle} <span className={styles.promptBranch}>(main)</span> $ git log --graph --all
          </p>
          <h1 className={styles.name}>{site.name}</h1>
          <p className={styles.tagline}>{site.tagline}</p>
          <div className={styles.actions}>
            <a href={site.links.github} className={`${styles.button} ${styles.primary}`}>
              GitHub
            </a>
            {site.links.linkedin && (
              <a href={site.links.linkedin} className={styles.button}>
                LinkedIn
              </a>
            )}
            {site.email && (
              <a href={`mailto:${site.email}`} className={styles.button}>
                Email me
              </a>
            )}
          </div>
        </section>

        <section id="tree" aria-labelledby="tree-title" className={styles.treeSection}>
          <h2 id="tree-title" className={styles.treeTitle}>
            The tree
          </h2>
          <Tree branches={branches} events={events} headAction={{ label: "Get in touch", href: "#contact" }} />
        </section>
      </main>

      <footer id="contact" className={styles.footer}>
        <div className={styles.footerInner}>
          <p className={styles.footerPrompt}>$ git checkout -b next-chapter</p>
          <h2 className={styles.footerTitle}>Let&apos;s start the next branch together.</h2>
          {site.contactText && <p className={styles.footerText}>{site.contactText}</p>}
          <div className={styles.actions}>
            {site.email && (
              <a href={`mailto:${site.email}`} className={`${styles.footerButton} ${styles.footerPrimary}`}>
                {site.email}
              </a>
            )}
            {/* Without an email, GitHub is the main way to reach out. */}
            <a
              href={site.links.github}
              className={site.email ? styles.footerButton : `${styles.footerButton} ${styles.footerPrimary}`}
            >
              GitHub
            </a>
            {site.links.linkedin && (
              <a href={site.links.linkedin} className={styles.footerButton}>
                LinkedIn
              </a>
            )}
          </div>
          <div className={styles.footerBottom}>
            <span>
              © {year} {site.name}
            </span>
            <span>built with {site.builtWith}</span>
          </div>
        </div>
      </footer>
    </>
  );
}
