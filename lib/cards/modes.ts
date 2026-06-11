import { rgba } from "./registry";
import type { ModeId } from "./schema";

// Accent color, icon, density, and generation guidance for each card-feed mode.
// This is the consumer-side counterpart to the modes contract documented in
// CLAUDE.md — when adding/changing a mode, update both together, then sync the
// generation guidance into ~/.claude/skills/learning-cards/SKILL.md.

export type ModeDensity = "compact" | "default" | "spacious";

export interface ModeMeta {
  id: ModeId;
  label: string;
  description: string;
  color: string;
  icon: string;
  density: ModeDensity;
  guidance: {
    cardCountRange: [number, number];
    bodyLength: string;
    tone: string;
  };
}

export const MODE: Record<ModeId, ModeMeta> = {
  eli9: {
    id: "eli9",
    label: "ELI9",
    description: "Explained for a curious 9-year-old",
    color: "#FFB454",
    icon: '<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1"/><circle cx="15" cy="10" r="1"/><path d="M8 14c1 1.5 2.5 2.5 4 2.5s3-1 4-2.5"/>',
    density: "compact",
    guidance: {
      cardCountRange: [8, 14],
      bodyLength: "1-2 short sentences",
      tone: "Simple words, short sentences, analogy-heavy, playful, no jargon",
    },
  },
  "crash-course": {
    id: "crash-course",
    label: "Crash Course",
    description: "The need-to-know overview",
    color: "#5BD6FF",
    icon: '<path d="M5 4l7 8-7 8z"/><path d="M13 4l7 8-7 8z"/>',
    density: "default",
    guidance: {
      cardCountRange: [10, 16],
      bodyLength: "1-3 sentences",
      tone: "Hits the highlights fast, light on theory, practical framing",
    },
  },
  expert: {
    id: "expert",
    label: "Expert",
    description: "In-depth, assumes background knowledge",
    color: "#B98CFF",
    icon: '<path d="M12 4 2 9l10 5 10-5z"/><path d="M6 11.5V17c0 1.5 3 3 6 3s6-1.5 6-3v-5.5"/>',
    density: "spacious",
    guidance: {
      cardCountRange: [12, 20],
      bodyLength: "2-4 sentences",
      tone: "Technical depth, precise terminology, edge cases and trade-offs",
    },
  },
  "cheat-sheet": {
    id: "cheat-sheet",
    label: "Cheat Sheet",
    description: "Terse reference for quick lookup",
    color: "#6CF0C2",
    icon: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    density: "compact",
    guidance: {
      cardCountRange: [10, 20],
      bodyLength: "1 terse fragment",
      tone: "Reference/lookup format — commands, syntax, minimal prose",
    },
  },
  mastery: {
    id: "mastery",
    label: "Mastery",
    description: "Comprehensive, multi-angle deep dive",
    color: "#F2618C",
    icon: '<path d="M7 4h10v3a5 5 0 0 1-10 0z"/><path d="M5 5H3v2a4 4 0 0 0 4 4M19 5h2v2a4 4 0 0 1-4 4"/><path d="M9 16h6M12 12v4M8 20h8"/>',
    density: "spacious",
    guidance: {
      cardCountRange: [16, 24],
      bodyLength: "3-5 sentences",
      tone: "Comprehensive, multi-angle, more comparison/code/caution cards",
    },
  },
  "deep-dive": {
    id: "deep-dive",
    label: "Deep Dive",
    description: "Detailed, structured walkthrough with diagrams",
    color: "#4C9AFF",
    icon: '<rect x="4" y="3" width="16" height="6" rx="2"/><rect x="4" y="10.5" width="16" height="6" rx="2"/><rect x="4" y="18" width="10" height="3" rx="1.5"/>',
    density: "spacious",
    guidance: {
      cardCountRange: [14, 20],
      bodyLength: "2-4 sentences",
      tone: "Detailed, structured explanation; weave in 1-3 diagram cards (flow or chart) at key conceptual turning points — process flows, comparisons, data relationships. Diagrams are occasional (1-3 per feed), not dominant.",
    },
  },
  lite: {
    id: "lite",
    label: "Lite",
    description: "Bare essentials only",
    color: "#A8E063",
    icon: '<path d="M12 3c4 0 7 3 7 7 0 6-7 11-7 11s-7-5-7-11c0-4 3-7 7-7z"/><path d="M12 3v18"/>',
    density: "compact",
    guidance: {
      cardCountRange: [6, 10],
      bodyLength: "1 sentence",
      tone: "Bare essentials only, fewest cards, shortest bodies",
    },
  },
};

export function modeMeta(mode?: string): ModeMeta | undefined {
  return mode ? MODE[mode as ModeId] : undefined;
}

export function modeVars(meta: ModeMeta): React.CSSProperties {
  return {
    "--mc": meta.color,
    "--mc-soft": rgba(meta.color, 0.14),
    "--mc-line": rgba(meta.color, 0.32),
  } as React.CSSProperties;
}
