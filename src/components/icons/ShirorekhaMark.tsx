import { business } from "@/lib/business";
import { cn } from "@/lib/utils";

type Props = {
  className?: string;
  inverted?: boolean;
};

/**
 * Secondary brand lockup — Hindi shirorekha extended as a road to a destination dot.
 */
export function ShirorekhaMark({ className, inverted }: Props) {
  const hindi = inverted ? "#E9A07A" : "#A9471F";
  const latin = inverted ? "#F6F1E7" : "#1F3B2D";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 320 72"
      role="img"
      aria-label={`${business.nameHindi}, ${business.name}`}
      className={cn("h-auto w-full max-w-sm", className)}
    >
      <title>
        {business.nameHindi} — {business.name}
      </title>
      <text
        x="0"
        y="28"
        fill={hindi}
        fontSize="22"
        fontFamily="var(--font-yatra), ui-serif, system-ui, sans-serif"
      >
        {business.nameHindi}
      </text>
      {/* Shirorekha road + destination */}
      <line
        x1="198"
        y1="14"
        x2="300"
        y2="14"
        stroke={hindi}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="308" cy="14" r="6" fill={hindi} />
      <text
        x="0"
        y="56"
        fill={latin}
        fontSize="14"
        fontFamily="var(--font-bricolage), system-ui, sans-serif"
        fontWeight="500"
        letterSpacing="0.04em"
      >
        {business.name}
      </text>
    </svg>
  );
}
