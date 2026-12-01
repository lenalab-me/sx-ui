import type { ReactNode } from "react";

export type StatVariant = "tile" | "plain";

const box: Record<StatVariant, string> = {
  tile: "rounded-sx-tile border border-sx-line bg-sx-subtle p-4",
  plain: "",
};
const valueSize: Record<StatVariant, string> = {
  tile: "text-sx-title",
  plain: "text-sx-heading",
};

/**
 * One figure: a small name, the value large (a number), its unit small after it, and under the value a
 * small `note` and `children` (for example a SplitMeter). `tile` is a pale box with a 28px value, `plain`
 * has no box and a 20px value. A value with two units in it (48時間12分) is passed as a ReactNode with
 * StatUnit around each unit, and `unit` is left out. Line them up with StatGroup.
 */
export function Stat({
  label,
  value,
  unit,
  note,
  children,
  variant = "tile",
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  note?: ReactNode;
  children?: ReactNode;
  variant?: StatVariant;
}) {
  return (
    <div className={`flex min-w-0 flex-col gap-1 ${box[variant]}`}>
      <span className="text-sx-meta text-sx-muted">{label}</span>
      <span
        className={`leading-tight font-semibold text-sx-strong tabular-nums ${valueSize[variant]}`}
      >
        {value}
        {unit && <StatUnit>{unit}</StatUnit>}
      </span>
      {note && <span className="text-sx-meta text-sx-muted">{note}</span>}
      {children && <div className="mt-1">{children}</div>}
    </div>
  );
}

/** A unit inside a Stat's value, small after the number: `<>48<StatUnit>時間</StatUnit>12<StatUnit>分</StatUnit></>`. */
export function StatUnit({ children }: { children: string }) {
  return (
    <span className="mx-1 text-sx-meta font-normal text-sx-muted last:mr-0">
      {children}
    </span>
  );
}

const cols: Record<2 | 3 | 4, string> = {
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
};

/** Stats in a grid of equal columns; one column below md. */
export function StatGroup({
  columns = 3,
  children,
}: {
  columns?: 2 | 3 | 4;
  children: ReactNode;
}) {
  return (
    <div className={`grid gap-4 max-md:grid-cols-1 ${cols[columns]}`}>
      {children}
    </div>
  );
}
