import { cn } from "@/lib/utils";

type Props = {
  size?: number;
  className?: string;
  /** Ivory glyph for dark / over-photo surfaces */
  light?: boolean;
  title?: string;
};

/**
 * Provisional V5 monogram — restrained "ST" lettermark (not the rejected
 * milestone emblem). Reversible while the owner reviews logo alternatives.
 */
export function BrandMark({
  size = 28,
  className,
  light,
  title = "Singh Tour & Travels",
}: Props) {
  const ink = light ? "var(--ivory)" : "var(--forest)";
  const fill = light ? "color-mix(in srgb, var(--ivory) 12%, transparent)" : "var(--forest)";
  const letter = light ? "var(--ivory)" : "var(--ivory)";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      className={cn("shrink-0", className)}
      role="img"
      aria-label={title}
    >
      <title>{title}</title>
      <rect
        x="1.5"
        y="1.5"
        width="37"
        height="37"
        rx="3"
        fill={fill}
        stroke={ink}
        strokeWidth="1.25"
      />
      <text
        x="20"
        y="25.5"
        textAnchor="middle"
        fill={letter}
        fontFamily="var(--font-anybody), system-ui, sans-serif"
        fontSize="15"
        fontWeight="500"
        letterSpacing="0.04em"
      >
        ST
      </text>
    </svg>
  );
}
