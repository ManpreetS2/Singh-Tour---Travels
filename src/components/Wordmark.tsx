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
        "inline-flex items-center gap-2.5",
        light ? "text-ivory" : "text-forest",
        className,
      )}
    >
      <MilestoneMark size={compact ? 24 : 40} showHindi={!compact} />
      <span
        className={cn(
          "font-medium tracking-[-0.005em]",
          compact ? "text-[17px] leading-tight max-[359px]:text-[15px]" : "text-[20px]",
        )}
      >
        {business.name}
      </span>
    </span>
  );
}
