import type { SplitTone } from "./SplitMeter";

// The tones of a Legend, so that a line and its sample in the legend always match.
export type TrendTone = SplitTone;

const stroke: Record<TrendTone, string> = {
  accent: "stroke-sx-accent",
  muted: "stroke-sx-accent-muted",
  ink: "stroke-sx-accent-ink",
};

export type TrendSeries = {
  /** What the line is, for the words read out (for example "一周目"). */
  label: string;
  /** A value for each point of time, left to right; null where there is none yet (the line breaks there). */
  values: (number | null)[];
  tone: TrendTone;
};

// The paths of the values: a run of two or more values is one stroke and a null breaks it; a value with
// none beside it is a dot (a stroke of no length, drawn thicker with round caps).
const pathsOf = (values: (number | null)[], y: (value: number) => number) => {
  let line = "";
  let dots = "";
  values.forEach((value, i) => {
    if (value === null) return;
    const before = i > 0 && values[i - 1] !== null;
    const after = i + 1 < values.length && values[i + 1] !== null;
    if (!before && !after) dots += `M${i} ${y(value)}L${i} ${y(value)}`;
    else line += `${before ? "L" : "M"}${i} ${y(value)}`;
  });
  return { line, dots };
};

/**
 * A small line chart of values over time (a sparkline): the name at the left, the value in words at the
 * right, the lines under them, as a Meter is laid out. Each series is a line from the first point of time
 * to the last; a null leaves a gap (nothing to draw yet). The top is `max`; the bottom is a round ten
 * below the least value drawn and `target` (at most 0), so that a rate that moves between 60% and 80%
 * does not look flat. `target` draws a dashed line across at that value (a pass mark). There is no axis
 * or number inside the chart: the words (`valueText`) carry the values, and the series' meaning goes in
 * a Legend beside the charts (the same tones). The chart is one image for screen readers, read as the
 * label, the value and each series' last value.
 *
 * `min` fixes the bottom instead, for charts set side by side that are to be compared by height: give
 * each the same `min` and `max` (a value below `min` still lowers that chart's bottom; a value above
 * `max` is drawn at the top).
 */
export function TrendLine({
  label,
  valueText,
  series,
  max = 100,
  min,
  target,
}: {
  label: string;
  /** The value in words (for example "72%・二周目 80%"). */
  valueText: string;
  series: TrendSeries[];
  max?: number;
  /** The bottom shared by charts that are compared (by default, a round ten below the least value drawn). */
  min?: number;
  target?: number;
}) {
  const points = Math.max(1, ...series.map((s) => s.values.length));
  const drawn = [
    ...series.flatMap((s) => s.values.filter((v): v is number => v !== null)),
    ...(target === undefined ? [] : [target]),
  ];
  const lowest =
    drawn.length === 0
      ? 0
      : Math.max(0, Math.floor(Math.min(...drawn) / 10) * 10 - 10);
  const least = min === undefined ? lowest : Math.min(min, lowest);
  const span = Math.max(1, max - least);
  const y = (value: number) =>
    100 - Math.max(0, Math.min(100, ((value - least) / span) * 100));
  // The points of time run from 0 to points - 1; one point of time stands in the middle.
  const width = Math.max(1, points - 1);
  const left = points === 1 ? -0.5 : -0.02 * width;
  const right = points === 1 ? 0.5 : width * 1.02;
  const last = series.map((s) => {
    const value = [...s.values].reverse().find((v) => v !== null);
    return `${s.label} ${value === undefined ? "なし" : value}`;
  });
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3 text-sx-meta">
        <span className="min-w-0 text-sx-body">{label}</span>
        <span className="shrink-0 font-medium text-sx-strong tabular-nums">
          {valueText}
        </span>
      </div>
      <svg
        role="img"
        aria-label={`${label}：${valueText}（最後の値 ${last.join("・")}）`}
        viewBox={`${left} -6 ${right - left} 112`}
        preserveAspectRatio="none"
        className="h-12 w-full rounded-sx-control bg-sx-subtle"
      >
        {target !== undefined && (
          <line
            x1={left}
            x2={right}
            y1={y(target)}
            y2={y(target)}
            vectorEffect="non-scaling-stroke"
            strokeDasharray="4 3"
            strokeWidth={1}
            className="stroke-sx-muted"
          />
        )}
        {series.map((s) => {
          const { line, dots } = pathsOf(s.values, y);
          return (
            <g
              key={s.label}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={stroke[s.tone]}
            >
              {line && (
                <path
                  d={line}
                  vectorEffect="non-scaling-stroke"
                  strokeWidth={2}
                />
              )}
              {dots && (
                <path
                  d={dots}
                  vectorEffect="non-scaling-stroke"
                  strokeWidth={5}
                />
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
