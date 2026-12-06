import Image from "next/image";
import type { Project } from "@/lib/types";
import { DemoDialog } from "./DemoDialog";
import styles from "./ProjectCard.module.css";

interface ProjectCardProps {
  title: string;
  text?: string;
  project: Project;
}

export function ProjectCard({ title, text, project }: ProjectCardProps) {
  const { image, imageAlt, imageDark, imageFit = "cover", tags, links, demo, note } = project;
  const alt = imageAlt ?? "";
  const sizes = "200px";

  return (
    <article className={styles.card}>
      {image && (
        <div className={`${styles.shot} ${styles[imageFit]}`}>
          <Image
            src={image}
            alt={alt}
            fill
            sizes={sizes}
            className={imageDark ? styles.lightOnly : undefined}
            unoptimized={image.endsWith(".svg")}
          />
          {imageDark && (
            <Image
              src={imageDark}
              alt={alt}
              fill
              sizes={sizes}
              className={styles.darkOnly}
              unoptimized={imageDark.endsWith(".svg")}
            />
          )}
        </div>
      )}
      <div className={styles.body}>
        <h3 className={styles.title}>{title}</h3>
        {text && <p className={styles.text}>{text}</p>}
        {tags && tags.length > 0 && (
          <ul className={styles.tags} aria-label="Built with">
            {tags.map((tag, index) => (
              <li key={`${index}-${tag}`} className={styles.tag}>
                {tag}
              </li>
            ))}
          </ul>
        )}
        {(demo || (links && links.length > 0)) && (
          <div className={styles.links}>
            {demo && <DemoDialog title={title} demo={demo} />}
            {links?.map((link) => (
              <a key={link.label} href={link.href} className={styles.link}>
                {link.label}
              </a>
            ))}
          </div>
        )}
        {note && <p className={styles.note}>{note}</p>}
      </div>
    </article>
  );
}
