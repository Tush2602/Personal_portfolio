export interface NavItem {
  label: string;
  href: string;
}

/** Primary pill navbar links (homepage anchors). */
export const primaryNav: NavItem[] = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/about" },
  { label: "Skills", href: "/#foundations" },
  { label: "Journey", href: "/#interlude" },
];
// The AI assistant is reached through the floating launcher (ChatLauncher),
// so it is deliberately not repeated in the navbar.

/** Mobile drawer adds direct page routes beneath the anchors. */
export const drawerNav: NavItem[] = [
  ...primaryNav,
  { label: "Contact", href: "/contact" },
];

export const ctaNav: NavItem = { label: "Let's talk", href: "/contact" };

/** Section 02 bottom sub-navigation strip. */
export const workSubNav: NavItem[] = [
  { label: "All work", href: "/work" },
  { label: "ML & Deep Learning", href: "/#foundations" },
  { label: "Experiments", href: "/#experiments" },
  { label: "About & Background", href: "/about" },
];
