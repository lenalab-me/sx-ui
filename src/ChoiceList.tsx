import { useId, type ReactNode } from "react";
import {
  AnswerStatus,
  AnswerVerdict,
  answerBox,
  ChoiceMark,
  type ChoiceMarkState,
} from "./Answer";
import { useChoiceStrikes, useInExamStage } from "./ExamStage";
import { focusRing, focusRingWithin } from "./focus";
import { Icon } from "./icons";
import { Kbd } from "./Kbd";

/**
 * The choices of a question: radios, or checkboxes with `multiple` (the marks are squares). A choice
 * is a whole row to click. Once `revealed` the right ones and a chosen wrong one say so in words
 * and an icon, not color alone, and a right one left out says "正解（選んでいません）". With
 * `multiple` and `max`, once `max` are chosen the others are muted and cannot be chosen until one is
 * taken back. `name` names the group for a screen reader. The hidden line that speaks the result once
 * revealed is part of this; the screen does not repeat the verdict in a Notice. A choice's `shortcut` (the key
 * that chooses it, "1") is shown at the end of the row until the choices are revealed; the screen listens for it.
 * On an ExamStage the choices are drawn as a test centre's: a small round (or square) mark, the letter and the
 * words, with no box and no key. Once revealed there, a right choice's mark becomes a green box with a check and a
 * chosen wrong one's a red cross (✅ and ❌), the rows keep their colours, and the verdict's words under a choice
 * are left to a screen reader alone. On an ExamStage with `strikeChoices`, each choice has a 消す button (an icon
 * alone) before it until revealed (useChoiceStrikes): pressed (aria-pressed) while all its words are struck through.
 */
export function ChoiceList({
  name,
  choices,
  selected,
  onChange,
  revealed = false,
  multiple = false,
  max = Infinity,
}: {
  name: string;
  choices: {
    id: string;
    label: ReactNode;
    correct?: boolean;
    shortcut?: string;
  }[];
  selected: string[];
  onChange: (ids: string[]) => void;
  revealed?: boolean;
  multiple?: boolean;
  max?: number;
}) {
  const group = useId();
  const plain = useInExamStage();
  const strikes = useChoiceStrikes();
  const full = multiple && !revealed && selected.length >= max;
  const toggle = (id: string) => {
    if (!multiple) return onChange([id]);
    if (selected.includes(id))
      return onChange(selected.filter((s) => s !== id));
    if (selected.length < max) onChange([...selected, id]);
  };
  const allRight = choices.every(
    (c) => selected.includes(c.id) === Boolean(c.correct),
  );
  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-2.5 border-0 p-0">
      <legend className="sr-only">{name}</legend>
      <AnswerStatus
        text={
          !revealed
            ? ""
            : allRight
              ? "正解です"
              : `不正解です。正解は ${choices
                  .filter((c) => c.correct)
                  .map((c) => c.id)
                  .join("・")} です`
        }
      />
      {choices.map((c) => {
        const chosen = selected.includes(c.id);
        const dim = full && !chosen;
        const state: ChoiceMarkState = !revealed
          ? chosen
            ? "chosen"
            : dim
              ? "dim"
              : "idle"
          : c.correct
            ? chosen
              ? "correct"
              : "missed"
            : chosen
              ? "wrong"
              : "idle";
        const box = {
          idle: `border-sx-line bg-sx-surface ${revealed ? "" : "cursor-pointer hover:bg-sx-subtle"}`,
          chosen:
            "cursor-pointer border-sx-accent bg-sx-accent-soft ring-1 ring-sx-accent",
          correct: answerBox.correct,
          wrong: answerBox.wrong,
          missed: "border-dashed border-sx-ok-ink bg-sx-surface",
          // A muted surface and muted text, not opacity: sx-muted on sx-fill is 4.5:1.
          dim: "cursor-not-allowed border-sx-line bg-sx-fill text-sx-muted",
        }[state];
        const plainBox = {
          idle: revealed ? "" : "cursor-pointer hover:bg-sx-subtle",
          chosen: "cursor-pointer",
          correct: "bg-sx-ok-bg",
          wrong: "bg-sx-error-bg",
          missed: "",
          dim: "cursor-not-allowed text-sx-muted",
        }[state];
        const verdict = (
          <>
            {(state === "correct" || state === "missed") && (
              <AnswerVerdict correct mine={chosen} />
            )}
            {state === "wrong" && <AnswerVerdict correct={false} />}
          </>
        );
        if (plain) {
          // Once revealed, a right choice's mark is a green box with a check (whether chosen or not) and a chosen wrong
          // one's a red cross, as ✅ and ❌; the others keep their round (or square) mark. The verdict's words are
          // not drawn under the choice, as the test centre's screen has none, but a screen reader still hears them.
          const right = state === "correct" || state === "missed";
          const mark = right ? (
            <span
              aria-hidden="true"
              className="mt-1 flex size-4 shrink-0 items-center justify-center rounded-sx-check bg-sx-ok-ink text-sx-on-solid [&_svg]:stroke-3"
            >
              <Icon name="check" size={12} />
            </span>
          ) : state === "wrong" ? (
            <span
              aria-hidden="true"
              className="mt-1 flex size-4 shrink-0 items-center justify-center text-sx-error-ink [&_svg]:stroke-3"
            >
              <Icon name="x" size={16} />
            </span>
          ) : (
            <span
              aria-hidden="true"
              className={`mt-1 flex size-4 shrink-0 items-center justify-center border border-sx-control bg-sx-surface text-sx-strong ${multiple ? "rounded-sx-check" : "rounded-full"}`}
            >
              {chosen &&
                (multiple ? (
                  <Icon name="check" size={12} />
                ) : (
                  <span className="size-2 rounded-full bg-sx-strong" />
                ))}
            </span>
          );
          const row = (
            <label
              key={c.id}
              className={`flex items-start gap-3 rounded-sx-tile px-2 py-1.5 ${focusRingWithin} ${plainBox} ${strikes && !revealed ? "min-w-0 flex-1" : ""}`}
              // Dragging over a choice's words to mark them (ExamStage's tools) is not choosing it (Safari clicks the
              // label when the drag ends on it). A key or assistive technology (detail 0), or the input itself, still
              // chooses, and so does a click while words elsewhere stay selected.
              onClick={(e) => {
                if (e.detail === 0 || e.target === e.currentTarget.control)
                  return;
                const selection = window.getSelection();
                if (
                  selection &&
                  !selection.isCollapsed &&
                  selection.rangeCount > 0 &&
                  selection.getRangeAt(0).intersectsNode(e.currentTarget)
                )
                  e.preventDefault();
              }}
            >
              <input
                type={multiple ? "checkbox" : "radio"}
                name={group}
                className="sr-only"
                checked={chosen}
                disabled={revealed || dim}
                onChange={() => toggle(c.id)}
                aria-keyshortcuts={revealed ? undefined : c.shortcut}
              />
              {mark}
              <span aria-hidden="true" className="w-5 shrink-0 font-semibold">
                {`${c.id}.`}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                {/* The words alone are the choice's area for ExamStage's marks (its record counts their characters),
                    so the id spoken before them stands beside it, out of the flow as sr-only is. */}
                <span className="sr-only">{c.id}：</span>
                <span data-sx-mark-area={`choice:${c.id}`}>{c.label}</span>
                {revealed && (right || state === "wrong") && (
                  <span className="sr-only">{verdict}</span>
                )}
              </span>
            </label>
          );
          if (!strikes || revealed) return row;
          const struck = strikes.struck.includes(c.id);
          // The button goes before the row, near the words, and shows its icon alone (words beside every choice
          // would be read as part of it); its name is spoken. It is centred on the first line of the words: a box
          // a line high (h-lh) as far down as the row's own padding (py-1.5).
          return (
            <div key={c.id} className="flex items-start">
              <span className="mt-1.5 flex h-lh shrink-0 items-center">
                <button
                  type="button"
                  aria-pressed={struck}
                  aria-label={`${c.id} を消す`}
                  title="消す"
                  onClick={() => strikes.toggle(c.id)}
                  className={`inline-flex size-7 shrink-0 items-center justify-center rounded-sx-tile text-sx-muted hover:bg-sx-subtle hover:text-sx-strong aria-pressed:bg-sx-fill aria-pressed:text-sx-strong ${focusRing}`}
                >
                  <Icon name="strikethrough" size={14} />
                </button>
              </span>
              {row}
            </div>
          );
        }
        return (
          <label
            key={c.id}
            className={`flex items-start gap-3 rounded-sx-control border px-4 py-3.5 ${focusRingWithin} ${box}`}
          >
            <input
              type={multiple ? "checkbox" : "radio"}
              name={group}
              className="sr-only"
              checked={chosen}
              disabled={revealed || dim}
              onChange={() => toggle(c.id)}
              aria-keyshortcuts={revealed ? undefined : c.shortcut}
            />
            <ChoiceMark state={state} shape={multiple ? "square" : "circle"}>
              {c.id}
            </ChoiceMark>
            <span className="flex min-w-0 flex-1 flex-col gap-1 pt-0.5">
              {/* The mark (aria-hidden) shows the id that the result line speaks ("正解は B です"), so the name has it too. */}
              <span>
                <span className="sr-only">{c.id}：</span>
                {c.label}
              </span>
              {verdict}
            </span>
            {c.shortcut && !revealed && <Kbd keys={c.shortcut} />}
          </label>
        );
      })}
    </fieldset>
  );
}
