import { cn } from "@/lib/utils";
import {
  HINDI_NAME_SYMBOL_ID,
  HINDI_NAME_VIEWBOX,
} from "@/lib/hindi-name-path";

/** Secondary brand — Hindi wordmark + road shirorekha (shared path symbol). */
export function ShirorekhaMark({
  className,
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  const fill = inverted ? "#F6F1E7" : "#A9471F";
  return (
    <svg
      className={cn("h-auto w-[150px] max-w-full", className)}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 805 140"
      role="img"
      aria-label="सिंह टूर & ट्रेवल्स"
      style={{ color: fill }}
    >
      <title>सिंह टूर &amp; ट्रेवल्स</title>
      <svg viewBox={HINDI_NAME_VIEWBOX} x="0" y="0" width="640" height="140">
        <use href={`#${HINDI_NAME_SYMBOL_ID}`} />
      </svg>
      <rect x="634.8" y="50.6" width="136" height="10.8" fill={fill} />
      <circle cx="784.8" cy="56" r="12.4" fill={fill} />
    </svg>
  );
}
