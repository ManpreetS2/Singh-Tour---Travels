import {
  HINDI_NAME_PATH_D,
  HINDI_NAME_SYMBOL_ID,
  HINDI_NAME_VIEWBOX,
} from "@/lib/hindi-name-path";

/** One path definition for the page — HindiNameMark / ShirorekhaMark <use> it. */
export function HindiNameSprite() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="pointer-events-none absolute h-0 w-0 overflow-hidden"
      aria-hidden
      focusable="false"
    >
      <defs>
        <symbol id={HINDI_NAME_SYMBOL_ID} viewBox={HINDI_NAME_VIEWBOX}>
          <path d={HINDI_NAME_PATH_D} fill="currentColor" />
        </symbol>
      </defs>
    </svg>
  );
}
