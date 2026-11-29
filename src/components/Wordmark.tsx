import { MilestoneMark } from "@/components/icons/MilestoneMark";
import { business } from "@/lib/business";
import { cn } from "@/lib/utils";

type Props = {
  compact?: boolean;
  className?: string;
  /** Ivory text for over-photo nav */
  light?: boolean;
};

/**
 * Full business name at every width. Below ~380px: intentional two-line
 * lockup ("Singh Tour &" / "Travels"). From 380 up: one line (Call is
 * icon-only below 400 so the name fits). Never truncate — that clipped the "g".
 */
export function Wordmark({ compact = true, className, light }: Props) {
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center gap-2",
        light ? "text-ivory" : "text-forest",
        className,
      )}
    >
      <MilestoneMark size={compact ? 24 : 40} showHindi={!compact} />
      <span
        className={cn(
          "min-w-0 font-medium tracking-[-0.005em]",
          compact ? "text-[14px] leading-[1.2] sm:text-[17px]" : "text-[20px] leading-[1.2]",
        )}
      >
        <span className="max-[379px]:hidden whitespace-nowrap">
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
