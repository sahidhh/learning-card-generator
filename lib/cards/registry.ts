// Accent color, SVG icon path, and display label for each card type.
// When adding a new card type, update all three of these plus the schema/table
// in ~/.claude/skills/learning-cards/SKILL.md.

export const COLOR: Record<string, string> = {
  hook: "#F2B441", concept: "#5BA3F5", analogy: "#3FC9B0", fact: "#F26D9B", tip: "#5FD68A",
  caution: "#FF7B54", comparison: "#45D6E0", code: "#9B8CFF", quiz: "#C77DFF", links: "#8AA0FF",
  recap: "#E0C56A", cover: "#7C6CF0", diagram: "#4FA8E0",
};

export const ICON: Record<string, string> = {
  hook: '<path d="M13 2 4 13h7l-1 9 9-12h-7z"/>',
  concept: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 9h6M9 13h4"/>',
  analogy: '<circle cx="9.5" cy="12" r="6"/><circle cx="14.5" cy="12" r="6"/>',
  fact: '<path d="M12 3l2.5 5.2 5.7.8-4.1 4 1 5.7L12 16.8 6.9 18.7l1-5.7-4.1-4 5.7-.8z"/>',
  tip: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12l2.5 2.5 4.5-5.5"/>',
  caution: '<path d="M12 3 2.5 20h19z"/><path d="M12 9.5v4.5M12 17.2h.01"/>',
  comparison: '<path d="M7 8l-4 4 4 4M17 8l4 4-4 4M3 12h18"/>',
  code: '<path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/>',
  quiz: '<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.3a2.6 2.6 0 0 1 4.2 2c0 1.6-2.1 2-2.1 3.6M12 18h.01"/>',
  links: '<path d="M9 12a3 3 0 0 1 3-3h3a3 3 0 0 1 0 6h-1"/><path d="M15 12a3 3 0 0 1-3 3H9a3 3 0 0 1 0-6h1"/>',
  recap: '<path d="M6 3.5h12v17l-6-4-6 4z"/><path d="M9 8h6M9 11.5h4"/>',
  diagram: '<rect x="3" y="4" width="6" height="5" rx="1.3"/><rect x="15" y="4" width="6" height="5" rx="1.3"/><rect x="9" y="15" width="6" height="5" rx="1.3"/><path d="M9 6.5H6a3 3 0 0 0 3 3M15 6.5h3a3 3 0 0 1-3 3M12 11.5V15"/>',
};

export const LABEL: Record<string, string> = {
  hook: "Why care", concept: "Concept", analogy: "Like this", fact: "Did you know", tip: "Tip",
  caution: "Watch out", comparison: "Compare", code: "Code", quiz: "Quiz", links: "Go deeper",
  recap: "Recap", diagram: "Diagram",
};

export function rgba(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
