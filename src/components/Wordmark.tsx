import { MilestoneMark } from "@/components/icons/MilestoneMark";
import { business } from "@/lib/business";
import { cn } from "@/lib/utils";

type Props = {
  compact?: boolean;
  className?: string;
  /** Ivory text for over-photo nav */
  light?: boolean;
};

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
          compact
            ? "truncate text-[15px] leading-none max-[399px]:max-w-[9.5rem] sm:text-[17px]"
            : "text-[20px]",
        )}
      >
        {/* Short name fits 360–430; full name from sm up */}
        <span className="sm:hidden">Singh Tour</span>
        <span className="hidden sm:inline">{business.name}</span>
      </span>
    </span>
  );
}
