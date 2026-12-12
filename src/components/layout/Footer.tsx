"use client";

import { ArrowUp } from "lucide-react";
import { profile } from "@/data/profile";
import { siteConfig, socialList } from "@/data/site";
import { useSmoothScroll } from "./SmoothScrollProvider";
import styles from "./Footer.module.scss";

export function Footer() {
  const { scrollTo } = useSmoothScroll();

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.bar}>
          <p className={styles.name}>{siteConfig.name}</p>
          <div className={styles.right}>
            <ul className={styles.links}>
              {socialList.map((s) => {
                const external = s.href.startsWith("http") || s.href.endsWith(".pdf");
                return (
                  <li key={s.key}>
                    <a
                      href={s.href}
                      className={styles.link}
                      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    >
                      {s.label} ↗
                    </a>
                  </li>
                );
              })}
            </ul>
            <button
              type="button"
              className={styles.top}
              onClick={() => scrollTo(0, { offset: 0 })}
              aria-label="Back to top"
            >
              <ArrowUp size={15} strokeWidth={1.6} />
            </button>
          </div>
        </div>
        <div className={styles.legal}>
          <p suppressHydrationWarning>© {new Date().getFullYear()} Tushar Joshi</p>
          <p>Uttarakhand &amp; Chandigarh · {profile.origin.split(", ")[1]}</p>
        </div>
      </div>
    </footer>
  );
}
