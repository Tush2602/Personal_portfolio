import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/data/projects";
import { ProjectPreview } from "./previews/ProjectPreview";
import styles from "./ProjectFrame.module.scss";

interface ProjectFrameProps {
  project: Project;
  /** Show browser chrome bar with the preview label */
  chrome?: boolean;
  sizes?: string;
}

/**
 * Dark editorial visual frame: real screenshot if `project.screenshot` is set
 * (EDITABLE PLACEHOLDER in projects.ts), otherwise the built-in SVG preview.
 * Hover states are driven by the parent `.card` (see ProjectFrame.module.scss).
 */
export function ProjectFrame({ project, chrome = true, sizes = "(max-width: 1023px) 100vw, 56vw" }: ProjectFrameProps) {
  return (
    <div className={styles.frame}>
      {chrome && (
        <div className={styles.chrome} aria-hidden="true">
          <span className={styles.dots}>
            <i />
            <i />
            <i />
          </span>
          <span className={styles.url}>{project.previewLabel}</span>
        </div>
      )}
      <div className={styles.viewport}>
        {project.screenshot ? (
          <Image src={project.screenshot} alt={`${project.shortTitle} screenshot`} fill sizes={sizes} className={styles.img} />
        ) : (
          <ProjectPreview kind={project.previewKind} />
        )}
      </div>
      <span className={styles.tag}>{project.category}</span>
      <span className={styles.badge} aria-hidden="true">
        <ArrowUpRight size={16} strokeWidth={1.6} />
      </span>
    </div>
  );
}
