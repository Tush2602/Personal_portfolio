"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { ctaNav, drawerNav, primaryNav } from "@/data/navigation";
import { siteConfig, socialList } from "@/data/site";
import { RollLink } from "@/components/ui/RollLink";
import { MotionMenuToggle } from "@/components/ui/MotionToggle";
import { useScrollListener, useSmoothScroll } from "./SmoothScrollProvider";
import { useAnchorNavigation } from "@/hooks/useAnchorNavigation";
import styles from "./FloatingNavbar.module.scss";

const HIDE_AFTER = 110;

export function FloatingNavbar() {
  const pathname = usePathname();
  const { scrollTo, stop, start } = useSmoothScroll();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const openRef = useRef(open);
  openRef.current = open;

  // ---- Auto-hide on scroll direction --------------------------------------
  useScrollListener(({ y, direction }) => {
    setScrolled(y > 8);
    if (openRef.current) return;
    if (y <= HIDE_AFTER) setHidden(false);
    else if (direction === 1) setHidden(true);
    else if (direction === -1) setHidden(false);
  });

  // Reveal when keyboard focus enters the hidden bar
  const onFocusCapture = () => setHidden(false);

  // ---- Drawer lifecycle ----------------------------------------------------
  const closeDrawer = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    stop();
    const drawer = drawerRef.current;
    const focusables = () =>
      Array.from(drawer?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []);
    focusables()[0]?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key !== "Tab") return;
      // Focus trap — include the toggle button which sits outside the drawer.
      const items = [menuButtonRef.current, ...focusables()].filter(Boolean) as HTMLElement[];
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      start();
      menuButtonRef.current?.focus({ preventScroll: true });
    };
  }, [open, stop, start]);

  // Close drawer on route change
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Close drawer if resized up to desktop
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = (e: MediaQueryListEvent) => e.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const handleAnchor = useAnchorNavigation(closeDrawer);

  const onLogoClick = (e: MouseEvent<HTMLAnchorElement>) => {
    setOpen(false);
    if (pathname === "/") {
      e.preventDefault();
      scrollTo(0, { offset: 0 });
      window.history.replaceState(null, "", "/");
    }
  };

  return (
    <>
      <header
        className={styles.wrap}
        data-hidden={hidden && !open ? "true" : "false"}
        data-scrolled={scrolled ? "true" : "false"}
        onFocusCapture={onFocusCapture}
      >
        <nav className={styles.pill} aria-label="Primary">
          <Link href="/" className={styles.logo} onClick={onLogoClick} aria-label={`${siteConfig.name} — home`}>
            {siteConfig.name}
          </Link>

          <div className={styles.right}>
            <ul className={styles.links}>
              {primaryNav.map((item) => (
                <li key={item.href}>
                  <RollLink href={item.href} aria-current={pathname === item.href ? "page" : undefined}>
                    {item.label}
                  </RollLink>
                </li>
              ))}
            </ul>

            <Link
              href={ctaNav.href}
              className={styles.cta}
              aria-current={pathname === ctaNav.href ? "page" : undefined}
            >
              <span className={styles.ctaText}>{ctaNav.label}</span>
              <span className={styles.ctaIcon} aria-hidden="true">
                <ArrowUpRight size={15} strokeWidth={1.6} />
              </span>
            </Link>

            <button
              ref={menuButtonRef}
              type="button"
              className={styles.menuButton}
              aria-expanded={open}
              aria-controls="mobile-drawer"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
            >
              <span className={styles.burger} data-open={open ? "true" : "false"} aria-hidden="true">
                <span />
                <span />
              </span>
            </button>
          </div>
        </nav>
      </header>

      {/* ---- Mobile drawer ------------------------------------------------- */}
      <div
        id="mobile-drawer"
        ref={drawerRef}
        className={styles.drawer}
        data-open={open ? "true" : "false"}
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        aria-hidden={!open}
        inert={!open}
      >
        <div className={styles.drawerInner}>
          <p className={styles.drawerEyebrow}>
            <span className={styles.drawerDot} aria-hidden="true" />
            Navigation
          </p>

          <ol className={styles.drawerList}>
            {drawerNav.map((item, i) => (
              <li key={item.href} style={{ transitionDelay: open ? `${80 + i * 55}ms` : "0ms" }}>
                <Link
                  href={item.href}
                  className={styles.drawerLink}
                  aria-current={pathname === item.href ? "page" : undefined}
                  onClick={(e) => handleAnchor(e, item.href)}
                >
                  <span className={styles.drawerIndex}>{String(i + 1).padStart(2, "0")}</span>
                  <span className={styles.drawerLabel}>{item.label}</span>
                  <ArrowUpRight className={styles.drawerArrow} size={20} strokeWidth={1.4} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ol>

          <div className={styles.drawerFooter}>
            <ul className={styles.drawerSocials}>
              {socialList.map((s) => (
                <li key={s.key}>
                  <a
                    href={s.href}
                    {...(s.key === "linkedin" || s.key === "github"
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                  >
                    {s.label} <span aria-hidden="true">↗</span>
                    {(s.key === "linkedin" || s.key === "github") && <span className="sr-only"> (opens in new tab)</span>}
                  </a>
                </li>
              ))}
            </ul>
            <div className={styles.drawerMetaRow}>
              <p className={styles.drawerMeta}>PEC Chandigarh · India</p>
              <MotionMenuToggle />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
