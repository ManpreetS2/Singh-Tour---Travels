import { cn } from "@/lib/utils";
import {
  HINDI_NAME_SYMBOL_ID,
  HINDI_NAME_VIEWBOX,
} from "@/lib/hindi-name-path";

/** Outlined Hindi wordmark via shared <symbol> — no Yatra font, one path def. */
export function HindiNameMark({
  className,
  fill = "#F6F1E7",
}: {
  className?: string;
  fill?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={HINDI_NAME_VIEWBOX}
      role="img"
      aria-label="सिंह टूर & ट्रेवल्स"
      className={cn("h-auto w-full", className)}
      style={{ color: fill }}
    >
      <title>सिंह टूर &amp; ट्रेवल्स</title>
      <use href={`#${HINDI_NAME_SYMBOL_ID}`} />
    </svg>
  );
}
