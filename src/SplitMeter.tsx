// `ink` is a darker purple, for a second series beside `accent` (a TrendLine's second line) that must
// show on a light background as well as the first.
export type SplitTone = "accent" | "muted" | "ink";

// One fill per tone, shared by the bar and its legend (and TrendLine's strokes) so they always match.
const fill: Record<SplitTone, string> = {
  accent: "bg-sx-accent",
  muted: "bg-sx-accent-muted",
  ink: "bg-sx-accent-ink",
};

export type SplitSegment = { value: number; tone: SplitTone };

/**
 * One bar split into segments stacked left to right (for example, correct and wrong answers out of the
 * questions done). No visible text: it goes under a number or in a table cell, and the numbers are
 * written there. `label` names it for screen readers, `valueText` says the value (without it, the sum of
 * the parts out of `max`). Each part's width is the one inline style (it is the value itself). Between
 * parts there is a thin gap showing what is behind the bar. With `max` 0 or nothing above 0 the bar is empty.
 */
export function SplitMeter({
  segments,
  max,
  label,
  valueText,
}: {
  segments: SplitSegment[];
  max: number;
  label: string;
  valueText?: string;
}) {
  const shown = max > 0 ? segments.filter((p) => p.value > 0) : [];
  const total = shown.reduce((sum, p) => sum + p.value, 0);
  if (shown.length === 0) {
    return (
      <div
        role="img"
        aria-label={`${label}：${valueText ?? "なし"}`}
        className="h-3 rounded-full bg-sx-fill"
      />
    );
  }
  const pct = (v: number) => Math.max(0, Math.min(100, (v / max) * 100));
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(total, max)}
      aria-valuetext={valueText ?? `${total} / ${max}`}
      className="flex h-3 gap-0.5 overflow-hidden rounded-full"
    >
      {shown.map((p, i) => (
        <div
          key={i}
          className={`h-full min-w-0.5 shrink ${fill[p.tone]}`}
          style={{ flexBasis: `${pct(p.value)}%` }}
        />
      ))}
      {total < max && <div className="h-full min-w-0 flex-1 bg-sx-fill" />}
    </div>
  );
}

/**
 * A small legend: a color sample and a name side by side, one item per tone of a SplitMeter. The
 * names carry the meaning; the samples are only decoration.
 */
export function Legend({
  items,
}: {
  items: { label: string; tone: SplitTone }[];
}) {
  return (
    <ul className="flex list-none flex-wrap items-center gap-x-4 gap-y-1 p-0 text-sx-meta text-sx-muted">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={`size-2.5 shrink-0 rounded-full ${fill[item.tone]}`}
          />
          {item.label}
        </li>
      ))}
    </ul>
  );
}
