export interface TokenEntry {
  cssVar: string;
  utility: string;
  usage: string;
}

export interface TokenGroup {
  title: string;
  description: string;
  tokens: TokenEntry[];
}

export const tokenGroups: TokenGroup[] = [
  {
    title: "Surfaces",
    description: "Layering from the outermost background inward.",
    tokens: [
      { cssVar: "--sato-canvas", utility: "bg-sato-canvas", usage: "Outermost page background" },
      { cssVar: "--sato-base", utility: "bg-sato-base", usage: "Default component background" },
      { cssVar: "--sato-elevated", utility: "bg-sato-elevated", usage: "Raised surfaces and cards" },
      { cssVar: "--sato-recessed", utility: "bg-sato-recessed", usage: "Inset or recessed areas" },
      { cssVar: "--sato-tint", utility: "bg-sato-tint", usage: "Subtle hover and fill tint" },
      { cssVar: "--sato-layer-shell", utility: "bg-sato-layer-shell", usage: "Outer frame and headers on layered surfaces" },
      { cssVar: "--sato-layer-panel", utility: "bg-sato-layer-panel", usage: "Inner panels on cards and tables" },
      { cssVar: "--sato-overlay", utility: "bg-sato-overlay", usage: "Floating overlays and popovers" },
    ],
  },
  {
    title: "Ink",
    description: "Text colors by emphasis and state.",
    tokens: [
      { cssVar: "--sato-ink", utility: "text-sato-ink", usage: "Primary body text" },
      { cssVar: "--sato-ink-strong", utility: "text-sato-ink-strong", usage: "Headings and important labels" },
      { cssVar: "--sato-ink-subtle", utility: "text-sato-ink-subtle", usage: "Descriptions and secondary labels" },
      { cssVar: "--sato-ink-inactive", utility: "text-sato-ink-inactive", usage: "Disabled or inactive text" },
      { cssVar: "--sato-ink-placeholder", utility: "text-sato-ink-placeholder", usage: "Input placeholder text" },
      { cssVar: "--sato-ink-inverse", utility: "text-sato-ink-inverse", usage: "Text on inverted surfaces" },
    ],
  },
  {
    title: "Accent",
    description: "Default emphasis is neutral grey; override --sato-accent to theme.",
    tokens: [
      { cssVar: "--sato-accent", utility: "bg-sato-accent", usage: "Primary emphasis fill" },
      { cssVar: "--sato-accent-hover", utility: "bg-sato-accent-hover", usage: "Hover state for accent fills" },
      { cssVar: "--sato-accent-ink", utility: "text-sato-accent-ink", usage: "Foreground on accent fills" },
      { cssVar: "--sato-accent-tint", utility: "bg-sato-accent-tint", usage: "Subtle accent tint" },
    ],
  },
  {
    title: "Status",
    description: "Semantic state colors with solid and tint variants.",
    tokens: [
      { cssVar: "--sato-danger", utility: "bg-sato-danger", usage: "Error and destructive indicator" },
      { cssVar: "--sato-danger-hover", utility: "bg-sato-danger-hover", usage: "Hover state for danger fills" },
      { cssVar: "--sato-danger-ink", utility: "text-sato-danger-ink", usage: "Foreground on danger fills" },
      { cssVar: "--sato-danger-tint", utility: "bg-sato-danger-tint", usage: "Soft danger background" },
      { cssVar: "--sato-success", utility: "bg-sato-success", usage: "Success indicator" },
      { cssVar: "--sato-success-tint", utility: "bg-sato-success-tint", usage: "Soft success background" },
      { cssVar: "--sato-warning", utility: "bg-sato-warning", usage: "Warning indicator" },
      { cssVar: "--sato-warning-tint", utility: "bg-sato-warning-tint", usage: "Soft warning background" },
      { cssVar: "--sato-info", utility: "bg-sato-info", usage: "Info indicator" },
      { cssVar: "--sato-info-tint", utility: "bg-sato-info-tint", usage: "Soft info background" },
    ],
  },
  {
    title: "Lines & focus",
    description: "Borders and focus rings.",
    tokens: [
      { cssVar: "--sato-line", utility: "border-sato-line", usage: "Standard borders and dividers" },
      { cssVar: "--sato-hairline", utility: "border-sato-hairline", usage: "Subtle separators on flat surfaces" },
      { cssVar: "--sato-focus", utility: "ring-sato-focus", usage: "Keyboard focus ring" },
    ],
  },
];
