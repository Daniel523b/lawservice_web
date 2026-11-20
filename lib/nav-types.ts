/** Client-safe navigation types (no server-only imports). */
export interface NavLink {
  label: string;
  href: string;
}
export interface NavGroup {
  id: string;
  label: string;
  /** Overview page for the group (shown as the first link in its panel). */
  href?: string;
  links?: NavLink[];
  /** Mega menu columns (services). */
  columns?: { title: string; links: NavLink[] }[];
}
export type NavItem = NavLink | NavGroup;

export const isGroup = (i: NavItem): i is NavGroup => 'id' in i;
