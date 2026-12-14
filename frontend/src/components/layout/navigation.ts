import { BarChart3, Compass, HeartPulse, LayoutDashboard, MessageCircle, Settings, Shield, Wind, type LucideIcon } from "lucide-react";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  adminOnly?: boolean;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { to: "/chat", label: "AI Chat", icon: MessageCircle },
      { to: "/mood", label: "Mood Tracker", icon: HeartPulse },
      { to: "/insights", label: "Insights", icon: BarChart3 },
    ],
  },
  {
    label: "Wellbeing",
    items: [
      { to: "/calm", label: "Calm Space", icon: Wind },
      { to: "/campus", label: "Campus Life", icon: Compass },
    ],
  },
  {
    label: "Account",
    items: [
      { to: "/admin", label: "Admin Console", icon: Shield, adminOnly: true },
      { to: "/profile", label: "Profile & Settings", icon: Settings },
    ],
  },
];

export const titleForPath = (pathname: string): string => {
  for (const group of NAV_GROUPS) {
    const match = group.items.find((i) => pathname.startsWith(i.to));
    if (match) return match.label;
  }
  return "MindMate AI";
};
