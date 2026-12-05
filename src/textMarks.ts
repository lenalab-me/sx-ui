import { useCallback, useEffect, useRef, type RefObject } from "react";

/** The two marks a reader can put on the words of a question, as a test centre's screen offers them. */
export type TextMarkKind = "highlight" | "strike";

// The names of the CSS highlights (::highlight(sx-highlight) and ::highlight(sx-strike) in marks.css).
const NAME: Record<TextMarkKind, string> = {
  highlight: "sx-highlight",
  strike: "sx-strike",
};

/**
 * A stretch of marked words inside one named area: the nearest element with `data-sx-mark-area` (Prose's `markArea`,
 * a ChoiceList choice's words as `choice:<id>`). `start` and `end` count characters of the area's text as drawn
 * (its textContent), and `text` is the words themselves.
 */
export type TextMarkPiece = {
  area: string;
  start: number;
  end: number;
  text: string;
};

/** A mark as it stands, in one area. */
export type TextMark = TextMarkPiece & { kind: TextMarkKind };

/**
 * What one press of a tool did: put the mark on (`on`, the pieces of the mark as it now runs, joined with the marks
 * it touched) or took it off (the pieces of the marks taken off), and every mark there is after it (`marks`). Words
 * outside every named area are left out of the pieces, and a press that marks nothing reports nothing.
 */
export type TextMarkChange = {
  kind: TextMarkKind;
  on: boolean;
  pieces: TextMarkPiece[];
  marks: TextMark[];
};

const AREA = "data-sx-mark-area";

// The characters of root's text before the point (node, offset).
function offsetIn(root: Node, node: Node, offset: number): number {
  const before = document.createRange();
  before.setStart(root, 0);
  before.setEnd(node, offset);
  return before.toString().length;
}

// The pieces of range in the named areas inside root, in the order of the page. An area inside another counts as
// its own, not as part of the outer one.
function piecesOf(range: Range, root: HTMLElement): TextMarkPiece[] {
  const pieces: TextMarkPiece[] = [];
  for (const el of root.querySelectorAll<HTMLElement>(`[${AREA}]`)) {
    const area = el.getAttribute(AREA);
    if (!area || el.parentElement?.closest(`[${AREA}]`)) continue;
    const part = clipToRoot(range, el);
    if (!part) continue;
    const start = offsetIn(el, part.startContainer, part.startOffset);
    const text = part.toString();
    pieces.push({ area, start, end: start + text.length, text });
  }
  return pieces;
}

/** Whether this browser can draw a mark: the CSS Custom Highlight API, without which no mark is offered. */
export const canMarkText = (): boolean =>
  typeof CSS !== "undefined" &&
  "highlights" in CSS &&
  typeof Highlight === "function";

// -1, 0 or 1 as the point (a, aOffset) is before, at or after the point (b, bOffset).
function comparePoints(
  a: Node,
  aOffset: number,
  b: Node,
  bOffset: number,
): number {
  const at = document.createRange();
  at.setStart(a, aOffset);
  return -at.comparePoint(b, bOffset);
}

const startsBefore = (a: Range, b: Range) =>
  comparePoints(
    a.startContainer,
    a.startOffset,
    b.startContainer,
    b.startOffset,
  ) <= 0;
const endsAfter = (a: Range, b: Range) =>
  comparePoints(a.endContainer, a.endOffset, b.endContainer, b.endOffset) >= 0;
// Ranges that overlap or touch end to start: marking the words right after a mark joins the two.
const overlaps = (a: Range, b: Range) =>
  comparePoints(a.startContainer, a.startOffset, b.endContainer, b.endOffset) <=
    0 &&
  comparePoints(b.startContainer, b.startOffset, a.endContainer, a.endOffset) <=
    0;

// The first and the last text node inside root.
function edgeTexts(root: Node): [Text, Text] | null {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const first = walker.nextNode() as Text | null;
  if (!first) return null;
  let last = first;
  for (let n = walker.nextNode(); n; n = walker.nextNode()) last = n as Text;
  return [first, last];
}

/**
 * The part of `range` inside `root`, or null when it holds no words there. A selection that runs out of root is cut
 * at root's first or last word (not at root itself), so it compares with a mark there as the words it shows do.
 */
function clipToRoot(range: Range, root: Node): Range | null {
  if (range.collapsed || !range.intersectsNode(root)) return null;
  const edges = edgeTexts(root);
  if (!edges) return null;
  const clipped = range.cloneRange();
  if (!root.contains(clipped.startContainer)) clipped.setStart(edges[0], 0);
  if (!root.contains(clipped.endContainer))
    clipped.setEnd(edges[1], edges[1].length);
  return clipped.collapsed || clipped.toString().trim() === "" ? null : clipped;
}

// A mark is gone when the words it was on left the screen (a part that closed): its range is then detached or empty.
const alive = (m: Range, root: Node) =>
  !m.collapsed &&
  root.contains(m.startContainer) &&
  root.contains(m.endContainer);

/**
 * The ranges of one kind of mark after the reader marks `range`: a range already marked over the whole of it is
 * taken off (the button undoes its own mark), and otherwise the new range joins every marked range it overlaps
 * into one.
 */
function toggleRange(marked: Range[], range: Range): Range[] {
  const hits = marked.filter((m) => overlaps(m, range));
  const covering = hits.filter(
    (m) => startsBefore(m, range) && endsAfter(m, range),
  );
  if (covering.length > 0) return marked.filter((m) => !covering.includes(m));
  const joined = range.cloneRange();
  for (const m of hits) {
    if (startsBefore(m, joined))
      joined.setStart(m.startContainer, m.startOffset);
    if (endsAfter(m, joined)) joined.setEnd(m.endContainer, m.endOffset);
  }
  return [...marked.filter((m) => !hits.includes(m)), joined];
}

/**
 * Marks on the words inside `root`: `mark(kind)` puts that mark on the words the reader has selected inside root
 * (or takes it off, when they are marked already) and clears the selection. The marks are drawn over the text, not
 * written into it, so the screen's own nodes stay as they are; they go when `resetKey` changes (the next question)
 * and when the screen leaves. A browser without the CSS Custom Highlight API marks nothing (see canMarkText).
 * `onChange` hears each press that changed a mark, with where the marks are (TextMarkChange), so that a screen can
 * keep a record of them; the marks themselves stay here.
 */
export function useTextMarks(
  root: RefObject<HTMLElement | null>,
  resetKey: string | undefined,
  onChange?: (change: TextMarkChange) => void,
): { mark: (kind: TextMarkKind) => void } {
  const marks = useRef<Record<TextMarkKind, Range[]>>({
    highlight: [],
    strike: [],
  });
  const heard = useRef(onChange);
  useEffect(() => {
    heard.current = onChange;
  });

  useEffect(() => {
    if (resetKey === undefined || !canMarkText()) return;
    const clear = () => {
      marks.current = { highlight: [], strike: [] };
      for (const name of Object.values(NAME)) CSS.highlights.delete(name);
    };
    clear();
    return clear;
  }, [resetKey]);

  const mark = useCallback(
    (kind: TextMarkKind) => {
      const el = root.current;
      const selection = window.getSelection();
      if (!el || !selection || selection.rangeCount === 0 || !canMarkText())
        return;
      const range = clipToRoot(selection.getRangeAt(0), el);
      if (!range) return;
      const before = marks.current[kind].filter((m) => alive(m, el));
      const after = toggleRange(before, range);
      marks.current[kind] = after;
      CSS.highlights.set(NAME[kind], new Highlight(...after));
      selection.removeAllRanges();
      const listen = heard.current;
      if (!listen) return;
      const added = after.filter((m) => !before.includes(m));
      const on = added.length > 0;
      const changed = on ? added : before.filter((m) => !after.includes(m));
      const all: TextMark[] = (["highlight", "strike"] as const).flatMap((k) =>
        marks.current[k]
          .filter((m) => alive(m, el))
          .flatMap((m) => piecesOf(m, el).map((p) => ({ kind: k, ...p }))),
      );
      listen({
        kind,
        on,
        pieces: changed.flatMap((m) => piecesOf(m, el)),
        marks: all,
      });
    },
    [root],
  );

  return { mark };
}
