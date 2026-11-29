import { MilestoneMark } from "@/components/icons/MilestoneMark";
import { business } from "@/lib/business";
import { cn } from "@/lib/utils";

type Props = {
  className?: string;
  compact?: boolean;
  inverted?: boolean;
};

/** Milestone mark + Latin wordmark (Hindi lives as secondary lockups). */
export function Wordmark({ className, compact, inverted }: Props) {
  const text = inverted ? "text-ivory" : "text-forest";

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <MilestoneMark size={compact ? 24 : 32} />
      <span
        className={cn(
          "font-display font-medium leading-none tracking-[-0.01em]",
          compact ? "text-[15px] md:text-[16px]" : "text-[17px] md:text-[18px]",
          text,
        )}
      >
        {business.name}
      </span>
    </span>
  );
}
