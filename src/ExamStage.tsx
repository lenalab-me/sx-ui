import { createContext, useContext, type ReactNode } from "react";
import { StatusLine } from "./StatusLine";

export type ExamStageRatio = "4:3" | "16:9";

// How wide the monitor is for its height. The stage takes the whole height it is given and is this many times
// as wide, so a line of the question is as long as on that monitor; a window narrower than that gives the
// stage its whole width (max-w-full wins over the ratio, the height staying whole).
const WIDTH: Record<ExamStageRatio, string> = {
  "4:3": "aspect-[4/3]",
  "16:9": "aspect-video",
};

const InExamStage = createContext(false);

/**
 * Whether this is drawn on an ExamStage: ChoiceList then draws its choices as the test centre's do (a small
 * round mark, the letter and the words, no box), and a screen can leave out what the test centre's screen
 * does not show.
 */
export const useInExamStage = (): boolean => useContext(InExamStage);

/**
 * A question screen laid out like the monitor of a test centre, in place of `Page` (in a `Shell` whose `pane`
 * is false): a dark band at the top (the exam's name, the screen's h1, at the left; `meta` such as the time and
 * the question's number, then `menu`, at the right), a thin coloured strip, a white main of plain text with no
 * card around it (`heading`, the question's number, at its top), and a dark band at the bottom with `footer`
 * (the buttons that answer and move on) at the right end. The monitor is `ratio` wide for its height, on a dark
 * backdrop. main is id="main" with tabIndex=-1, like `Page`'s, and `status` is its role=status line. It is for
 * a desk: a phone has no monitor to rehearse for, so the screen gives a phone `Page` instead.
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
}) {
  return (
    <InExamStage.Provider value={true}>
      {/* The page's own greys, kept here so the footer's buttons can take them back (see the footer). */}
      <div className="flex min-h-0 flex-1 justify-center bg-sx-stage-backdrop [--sx-page-muted:var(--color-sx-muted)] [--sx-page-body:var(--color-sx-body)]">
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
          <div className="h-2 shrink-0 bg-sx-stage-strip" aria-hidden="true" />
          <main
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
    </InExamStage.Provider>
  );
}
