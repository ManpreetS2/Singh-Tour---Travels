import { BrandMark } from "@/components/icons/BrandMark";
import { business } from "@/lib/business";
import { cn } from "@/lib/utils";

type Props = {
  compact?: boolean;
  className?: string;
  /** Ivory text for over-photo nav */
  light?: boolean;
  /** Hide the monogram — typographic lockup only */
  textOnly?: boolean;
};

/**
 * Provisional typographic wordmark + ST monogram.
 * Not owner-approved — reversible while logo alternatives are reviewed.
 */
export function Wordmark({
  compact = true,
  className,
  light,
  textOnly,
}: Props) {
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center gap-2.5",
        light ? "text-ivory" : "text-forest",
        className,
      )}
    >
      {!textOnly ? (
        <BrandMark size={compact ? 28 : 36} light={light} />
      ) : null}
      <span
        className={cn(
          "min-w-0 font-medium tracking-[-0.01em]",
          compact
            ? "text-[14px] leading-[1.15] sm:text-[16px]"
            : "text-[20px] leading-[1.15]",
        )}
        style={{ fontFamily: "var(--font-anybody), system-ui, sans-serif", fontStretch: "108%" }}
      >
        <span className="hidden whitespace-nowrap min-[380px]:inline">
          {business.name}
        </span>
        <span className="block leading-[1.05] min-[380px]:hidden">
          <span className="block">Singh Tour &amp;</span>
          <span className="block pb-[0.08em]">Travels</span>
        </span>
      </span>
    </span>
  );
}
