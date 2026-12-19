import type { LucideIcon } from "lucide-react";

export type AppNavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  soon?: boolean;
  /** Lookbook / local-only. Dropped from the menu in a production build. */
  preview?: boolean;
};

/** A labeled block appears when a group has a label. Admin pages get their own group. */
export type AppNavGroup = {
  label?: string;
  items: AppNavItem[];
};
