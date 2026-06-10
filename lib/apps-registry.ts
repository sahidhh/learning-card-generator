// The hub's app launcher. Internal mini-apps point at routes ("/cards");
// future externally-deployed apps (e.g. Python services) point at full URLs.

export type AppEntry = {
  id: string;
  name: string;
  desc: string;
  href: string;
  color: string;
  icon: string; // inner SVG markup, 24x24 stroke style
  enabled: boolean;
};

export const APPS: AppEntry[] = [
  {
    id: "cards",
    name: "Learning Cards",
    desc: "JSON feeds → swipeable micro-learning",
    href: "/cards",
    color: "#7C6CF0",
    icon: '<rect x="4" y="6" width="13" height="15" rx="3"/><path d="M8.5 3.5H17a3 3 0 0 1 3 3V17"/><path d="M8 11h5M8 14.5h3"/>',
    enabled: true,
  },
  {
    id: "expenses",
    name: "Expenses",
    desc: "Bank statements → graphs & insights",
    href: "/expenses",
    color: "#5FD68A",
    icon: '<path d="M4 19V5"/><path d="M4 19h16"/><path d="M8 15l3.5-4 3 2.5L19 8"/>',
    enabled: false,
  },
];
