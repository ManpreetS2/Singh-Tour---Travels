import { cn } from "@/lib/utils";

type Props = {
  /** Mark width in CSS pixels. Height scales with the milestone proportions. */
  size?: number;
  className?: string;
  title?: string;
};

/**
 * Primary brand mark — Indian highway kilometre stone.
 * Hand-drawn geometry (no traced glyph paths). At ≤28px the Devanagari
 * cap label is omitted so the ST monogram stays legible (favicon / nav).
 */
export function MilestoneMark({
  size = 32,
  className,
  title = "Singh Tour & Travels",
}: Props) {
  const showHindi = size >= 28;
  const h = Math.round(size * (72 / 48));

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 72"
      width={size}
      height={h}
      role="img"
      aria-label={title}
      className={cn("shrink-0", className)}
    >
      <title>{title}</title>
      {/* Body + dome */}
      <path
        d="M8 28 A16 16 0 0 1 40 28 V56 H8 Z"
        fill="#F6F1E7"
        stroke="#1F3B2D"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Brick cap */}
      <path
        d="M8 28 A16 16 0 0 1 40 28 V34 H8 Z"
        fill="#A9471F"
        stroke="#1F3B2D"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {showHindi && (
        <text
          x="24"
          y="25.5"
          textAnchor="middle"
          fontSize="7"
          fill="#F6F1E7"
          fontFamily="var(--font-yatra), ui-serif, system-ui, sans-serif"
        >
          सिंह
        </text>
      )}
      {/* ST monogram — geometric, not a font */}
      <path
        d="M17.5 48.5c0-2.2 1.4-3.4 3.6-3.4 1.4 0 2.4.5 3.1 1.3l-1.5 1.4c-.4-.4-.9-.7-1.6-.7-.8 0-1.3.4-1.3 1.1 0 .7.5 1.1 1.8 1.5 2 .6 3.7 1.3 3.7 3.5 0 2.3-1.7 3.7-4.1 3.7-1.7 0-3-.6-3.9-1.7l1.6-1.4c.5.7 1.2 1.1 2.2 1.1 1 0 1.6-.5 1.6-1.2 0-.8-.6-1.2-2-1.6-2-.6-3.6-1.4-3.6-3.6z"
        fill="#1F3B2D"
      />
      <path
        d="M28.2 42.2h3.2v12.2c0 2.6-1.5 4.1-4.1 4.1-.7 0-1.4-.1-2-.3v-2.1c.4.1.8.2 1.3.2 1.1 0 1.6-.5 1.6-1.7V42.2z"
        fill="#1F3B2D"
      />
      {/* Plinth */}
      <rect x="5" y="58" width="38" height="7" rx="1.5" fill="#1F3B2D" />
      <rect x="8" y="60" width="32" height="1.5" fill="#2F5A44" />
    </svg>
  );
}
