import {
  createContext,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { focusRing } from "./focus";
import { Icon } from "./icons";
import { StatusLine } from "./StatusLine";
import {
  canMarkText,
  useTextMarks,
  type TextMarkChange,
  type TextMarkKind,
} from "./textMarks";

export type ExamStageRatio = "4:3" | "16:9";

// How wide the monitor is. 4:3 takes the whole height it is given and is 4/3 of it wide, so a line of the question
// is as short as on that monitor; a window narrower than that gives it its whole width (max-w-full wins over the
// ratio, the height staying whole). 16:9 is the wide monitor: a desk's window is about that shape, and one a
// little wider (a menu bar takes some height) would only leave thin dark sides, so it takes the whole window.
const WIDTH: Record<ExamStageRatio, string> = {
  "4:3": "aspect-[4/3]",
  "16:9": "w-full",
};

const InExamStage = createContext(false);

/**
 * Whether this is drawn on an ExamStage: ChoiceList then draws its choices as the test centre's do (a small
 * round mark, the letter and the words, no box), and a screen can leave out what the test centre's screen
 * does not show.
 */
export const useInExamStage = (): boolean => useContext(InExamStage);

/** The choices struck through as a whole on an ExamStage with `strikeChoices`, by their ids, and the press of one. */
export type ChoiceStrikes = {
  struck: string[];
  toggle: (id: string) => void;
};

const ChoiceStrikesContext = createContext<ChoiceStrikes | null>(null);

/**
 * The choices' strikes on an ExamStage with `strikeChoices` (null elsewhere, and where the browser cannot draw a
 * mark): ChoiceList puts a 消す button (an icon) before each choice with it, and a screen can bind a key to `toggle`.
 */
export const useChoiceStrikes = (): ChoiceStrikes | null =>
  useContext(ChoiceStrikesContext);

const CHOICE_AREA = "choice:";

const MARK_TOOLS: {
  kind: TextMarkKind;
  label: string;
  icon: "highlighter" | "strikethrough";
}[] = [
  { kind: "highlight", label: "ハイライト", icon: "highlighter" },
  { kind: "strike", label: "取り消し線", icon: "strikethrough" },
];

// A tool on the strip. Pressing it must not take the reader's selection away, so the press does not move focus.
// While it is armed (marking each drag) it stays pressed: the band's dark with a white line inside.
function MarkTool({
  label,
  icon,
  swatch,
  armed,
  onPress,
}: {
  label: string;
  icon: "highlighter" | "strikethrough";
  swatch: boolean;
  armed: boolean;
  onPress: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={armed}
      onPointerDown={(e) => e.preventDefault()}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onPress}
      className={`inline-flex h-7 items-center gap-1.5 rounded-sx-tile px-2 text-sx-meta text-sx-on-solid hover:bg-sx-stage-bar/40 aria-pressed:bg-sx-stage-bar aria-pressed:inset-ring aria-pressed:inset-ring-sx-on-solid ${focusRing}`}
    >
      {swatch && (
        <span
          aria-hidden="true"
          className="size-3.5 rounded-sx-check bg-sx-mark"
        />
      )}
      <Icon name={icon} size={14} />
      {label}
    </button>
  );
}

/**
 * A question screen laid out like the monitor of a test centre, in place of `Page` (in a `Shell` whose `pane`
 * is false): a dark band at the top (the exam's name, the screen's h1, at the left; `meta` such as the time and
 * the question's number, then `menu`, at the right), a thin coloured strip, a white main of plain text with no
 * card around it (`heading`, the question's number, at its top), and a dark band at the bottom with `footer`
 * (the buttons that answer and move on) at the right end. The monitor is `ratio` wide for its height, on a dark
 * backdrop. main is id="main" with tabIndex=-1, like `Page`'s, and `status` is its role=status line. It is for
 * a desk: a phone has no monitor to rehearse for, so the screen gives a phone `Page` instead.
 *
 * With `marks` (a key that changes with the question, such as its id) the strip becomes a band of tools (a group named 問題文の印) with ハイライト
 * and 取り消し線, as the test centre's: the reader selects words in main and presses one to mark them (pressing it
 * again on marked words takes the mark off). Pressed with no words selected, a tool stays pressed (aria-pressed) and
 * marks each drag of the mouse in main as it ends, until it is pressed again, the other one is pressed, Esc, or the
 * question changes; a finger's selection still takes a press. The marks are drawn over the text (useTextMarks) and go when `marks`
 * changes; they are not saved here. `onMarks` hears each press that changed a mark (TextMarkChange: what was put on
 * or taken off, and every mark after it), so that a screen can keep a record of them: a mark is told by the named
 * area it is in (Prose's `markArea`, `choice:<id>` for a ChoiceList choice's words) and the characters in it. A
 * browser that cannot draw them gets the plain strip.
 *
 * With `strikeChoices` too, each choice of a ChoiceList has a 消す button, an icon at its left (not on the test centre's
 * screen: a learner turns it on to strike choices out at a press). It puts the 取り消し線 on all the words of the
 * choice, or takes it off when they are all struck, as selecting them and pressing 取り消し線 would: the same mark,
 * the same `onMarks`, and it does not choose the choice nor take away the one chosen.
 */
export function ExamStage({
  ratio,
  title,
  meta,
  menu,
  heading,
  status = null,
  children,
  footer,
  marks,
  onMarks,
  strikeChoices = false,
}: {
  ratio: ExamStageRatio;
  title: ReactNode;
  meta?: ReactNode;
  /** A Menu with icon="menu": the band's light grey reads on its dark. */
  menu?: ReactNode;
  heading?: ReactNode;
  status?: string | null;
  children: ReactNode;
  footer?: ReactNode;
  marks?: string;
  onMarks?: (change: TextMarkChange) => void;
  strikeChoices?: boolean;
}) {
  const main = useRef<HTMLElement>(null);
  const { press, armed, markArea, covered } = useTextMarks(
    main,
    marks,
    onMarks,
  );
  const [tools] = useState(canMarkText);
  const strikes: ChoiceStrikes | null =
    marks !== undefined && tools && strikeChoices
      ? {
          struck: covered.strike.flatMap((area) =>
            area.startsWith(CHOICE_AREA)
              ? [area.slice(CHOICE_AREA.length)]
              : [],
          ),
          toggle: (id) => markArea("strike", `${CHOICE_AREA}${id}`),
        }
      : null;
  return (
    <InExamStage.Provider value={true}>
      <ChoiceStrikesContext.Provider value={strikes}>
        {/* The page's own greys are kept here so the footer's buttons can take them back (see the footer).
          data-exam-stage: the Shell drops its frame (the margin, the line and the round corners) around a stage,
          so the monitor is square to the window's edges as the test centre's is. */}
        <div
          data-exam-stage
          className="flex min-h-0 flex-1 justify-center bg-sx-stage-backdrop [--sx-page-muted:var(--color-sx-muted)] [--sx-page-body:var(--color-sx-body)]"
        >
          <div
            className={`flex h-full min-h-0 max-w-full flex-col overflow-hidden bg-sx-surface ${WIDTH[ratio]}`}
            data-ratio={ratio}
          >
            <header className="flex min-h-11 shrink-0 items-center gap-4 bg-sx-stage-bar px-3 py-1 text-sx-meta text-sx-on-solid">
              <h1 className="min-w-0 truncate font-medium">{title}</h1>
              <div className="ml-auto flex items-center gap-3 tabular-nums">
                {meta}
                {/* The menu's button is sx-muted: the band's light grey here. Its list (sx-strong on white) is not. */}
                {menu && (
                  <div className="flex [--color-sx-muted:var(--color-sx-stage-muted)]">
                    {menu}
                  </div>
                )}
              </div>
            </header>
            {marks !== undefined && tools ? (
              <div
                role="group"
                aria-label="問題文の印"
                className="relative z-10 flex shrink-0 items-center gap-1 bg-sx-stage-strip px-2 py-0.5"
              >
                {MARK_TOOLS.map((t) => (
                  <MarkTool
                    key={t.kind}
                    label={t.label}
                    icon={t.icon}
                    swatch={t.kind === "highlight"}
                    armed={armed === t.kind}
                    onPress={() => press(t.kind)}
                  />
                ))}
              </div>
            ) : (
              <div
                className="h-2 shrink-0 bg-sx-stage-strip"
                aria-hidden="true"
              />
            )}
            <main
              ref={main}
              id="main"
              tabIndex={-1}
              className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4 outline-none"
            >
              <StatusLine text={status} />
              {heading && (
                <h2 className="text-sx-lead font-semibold">{heading}</h2>
              )}
              {children}
            </main>
            {footer && (
              // A hint beside the buttons (SupportText) reads in the band's light grey, not the page's dark one.
              // A button keeps the page's greys: it draws its own light face, and a disabled one's words are
              // sx-muted on it, which the band's light grey would wash out.
              <footer className="flex shrink-0 items-center justify-end gap-3 bg-sx-stage-bar px-3 py-2 [--color-sx-muted:var(--color-sx-stage-muted)] [--color-sx-body:var(--color-sx-stage-muted)] [&_button]:[--color-sx-muted:var(--sx-page-muted)] [&_button]:[--color-sx-body:var(--sx-page-body)]">
                {footer}
              </footer>
            )}
          </div>
        </div>
      </ChoiceStrikesContext.Provider>
    </InExamStage.Provider>
  );
}
