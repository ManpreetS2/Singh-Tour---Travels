import { cn } from "@/lib/utils";

/**
 * Place coordinates in viewBox 0 0 360 520.
 * Spread across the frame (assessment C2) while keeping relative geography.
 */
export const MAP_POINTS = {
  delhi: { x: 178, y: 372, label: "Delhi" },
  agra: { x: 248, y: 458, label: "Agra" },
  jaipur: { x: 88, y: 468, label: "Jaipur" },
  amritsar: { x: 62, y: 188, label: "Amritsar" },
  shimla: { x: 198, y: 218, label: "Shimla" },
  manali: { x: 208, y: 148, label: "Manali" },
  leh: { x: 252, y: 42, label: "Leh" },
  srinagar: { x: 58, y: 48, label: "Srinagar" },
  katra: { x: 78, y: 112, label: "Katra" },
  haridwar: { x: 258, y: 292, label: "Haridwar" },
  rishikesh: { x: 278, y: 278, label: "Rishikesh" },
  yamunotri: { x: 286, y: 228, label: "" },
  gangotri: { x: 308, y: 226, label: "" },
  kedarnath: { x: 318, y: 242, label: "Kedarnath" },
  badrinath: { x: 338, y: 238, label: "" },
} as const;

export const ROUTE_PATHS = {
  triangle:
    "M178 372 Q214 418 248 458 Q168 488 88 468 Q128 415 178 372",
  amritsar: "M178 372 Q118 290 62 188",
  himalaya: "M178 372 Q188 295 198 218 Q203 180 208 148 Q220 95 252 42",
  ganga:
    "M178 372 Q220 335 258 292 Q268 285 278 278 Q298 260 318 242 Q328 240 338 238",
  kashmir: "M178 372 Q118 255 78 112 Q68 80 58 48",
} as const;

export type RoutePathId = keyof typeof ROUTE_PATHS;

type LabelLayout = {
  dx: number;
  dy: number;
  anchor: "start" | "end" | "middle";
};

/** Per-point label offsets to avoid path collisions (esp. Jaipur). */
const LABEL_LAYOUT: Partial<Record<keyof typeof MAP_POINTS, LabelLayout>> = {
  delhi: { dx: 10, dy: 5, anchor: "start" },
  agra: { dx: 10, dy: 5, anchor: "start" },
  jaipur: { dx: -12, dy: 18, anchor: "end" },
  amritsar: { dx: 9, dy: 4, anchor: "start" },
  shimla: { dx: 10, dy: 4, anchor: "start" },
  manali: { dx: 10, dy: 4, anchor: "start" },
  leh: { dx: 10, dy: 4, anchor: "start" },
  srinagar: { dx: 9, dy: 4, anchor: "start" },
  katra: { dx: 9, dy: 4, anchor: "start" },
  haridwar: { dx: -9, dy: 4, anchor: "end" },
  rishikesh: { dx: 10, dy: 4, anchor: "start" },
  kedarnath: { dx: 8, dy: 14, anchor: "middle" },
};

type Props = {
  activeId?: RoutePathId | null;
  /** When true, all routes fully drawn (reduced motion / landscape chapter mini). */
  staticAll?: boolean;
  /** Highlight only one route at full opacity; others dimmed. */
  highlightOnly?: RoutePathId | null;
  litPlaces?: string[];
  className?: string;
  /** Compact chapter thumbnail */
  compact?: boolean;
  /** Minimum label font size in SVG user units (legibility). */
  labelMinPx?: number;
};

export function NorthMapSvg({
  activeId = null,
  staticAll = false,
  highlightOnly = null,
  litPlaces = [],
  className,
  compact,
  labelMinPx = 11,
}: Props) {
  const labelSize = Math.max(11, labelMinPx);
  const lit = new Set(litPlaces.map((p) => p.toLowerCase()));

  return (
    <svg
      viewBox="0 0 360 520"
      className={cn("h-full w-full", className)}
      role="img"
      aria-label="Illustrative map of example routes from Delhi. Not to scale."
    >
      <rect width="360" height="520" fill="#14271E" />

      {/* Hairline rivers — not to scale */}
      <path
        d="M248 458 Q250 380 258 292 Q268 255 286 228"
        fill="none"
        stroke="#2F5A44"
        strokeWidth="1"
        opacity="0.7"
      />
      <path
        d="M178 372 Q200 340 230 310"
        fill="none"
        stroke="#2F5A44"
        strokeWidth="1"
        opacity="0.5"
      />

      {(Object.entries(ROUTE_PATHS) as [RoutePathId, string][]).map(
        ([id, d]) => {
          const highlight =
            highlightOnly != null
              ? highlightOnly === id
              : activeId == null || activeId === id || staticAll;
          const isActive =
            highlightOnly != null ? highlightOnly === id : activeId === id;

          return (
            <path
              key={id}
              id={`route-${id}`}
              data-route={id}
              d={d}
              className={cn(
                "route-path",
                staticAll && "is-static",
                !staticAll && isActive && "is-active",
                !staticAll && !highlight && "is-dim",
                !staticAll &&
                  highlight &&
                  !isActive &&
                  activeId == null &&
                  "is-active",
              )}
              pathLength={1}
              style={
                staticAll
                  ? { strokeDasharray: "1", strokeDashoffset: 0 }
                  : isActive || (activeId == null && highlight)
                    ? { strokeDasharray: "1", strokeDashoffset: 0 }
                    : highlightOnly === id
                      ? { strokeDasharray: "1", strokeDashoffset: 0 }
                      : highlightOnly != null
                        ? {
                            strokeDasharray: "1",
                            strokeDashoffset: 0,
                            opacity: 0.2,
                          }
                        : { strokeDasharray: "1", strokeDashoffset: 1 }
              }
            />
          );
        },
      )}

      {/* Char Dham cluster label */}
      {!compact && (
        <text
          x="312"
          y="214"
          fill="#E8EEE7"
          fontSize={labelSize}
          fontFamily="var(--font-mukta), sans-serif"
          paintOrder="stroke"
          stroke="#0F1F18"
          strokeWidth="3"
          strokeLinejoin="round"
        >
          Char Dham
        </text>
      )}

      {Object.entries(MAP_POINTS).map(([key, pt]) => {
        if (!pt.label && compact) return null;
        const isDelhi = key === "delhi";
        const isLit =
          isDelhi ||
          lit.has(key) ||
          lit.has(pt.label.toLowerCase()) ||
          staticAll ||
          litPlaces.length === 0;
        const layout = LABEL_LAYOUT[key as keyof typeof MAP_POINTS] ?? {
          dx: 8,
          dy: 4,
          anchor: "start" as const,
        };
        return (
          <g key={key}>
            <circle
              cx={pt.x}
              cy={pt.y}
              r={isDelhi ? 6 : 4}
              fill={isDelhi ? "#F6F1E7" : isLit ? "#B08D57" : "#2F5A44"}
              stroke={isDelhi ? "#D9BC85" : "none"}
              strokeWidth={isDelhi ? 1.5 : 0}
            />
            {pt.label && !compact && (
              <text
                x={pt.x + layout.dx}
                y={pt.y + layout.dy}
                fill={isLit ? "#F6F1E7" : "#E8EEE7"}
                fontSize={labelSize}
                fontFamily="var(--font-mukta), sans-serif"
                fontWeight={isLit ? 600 : 500}
                textAnchor={layout.anchor}
                paintOrder="stroke"
                stroke="#0F1F18"
                strokeWidth={isLit ? 3.5 : 3}
                strokeLinejoin="round"
              >
                {pt.label}
              </text>
            )}
          </g>
        );
      })}

      <text
        x="12"
        y="508"
        fill="#D7E0D6"
        fontSize={Math.max(11, labelSize - 1)}
        fontFamily="var(--font-mukta), sans-serif"
        opacity="0.95"
      >
        Illustrative · not to scale
      </text>
    </svg>
  );
}
