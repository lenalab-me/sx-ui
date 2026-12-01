import { useCallback, useEffect, useRef, type RefObject } from "react";

/** The two marks a reader can put on the words of a question, as a test centre's screen offers them. */
export type TextMarkKind = "highlight" | "strike";

// The names of the CSS highlights (::highlight(sx-highlight) and ::highlight(sx-strike) in marks.css).
const NAME: Record<TextMarkKind, string> = {
  highlight: "sx-highlight",
  strike: "sx-strike",
};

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
 */
export function useTextMarks(
  root: RefObject<HTMLElement | null>,
  resetKey: string | undefined,
): { mark: (kind: TextMarkKind) => void } {
  const marks = useRef<Record<TextMarkKind, Range[]>>({
    highlight: [],
    strike: [],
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
      marks.current[kind] = toggleRange(
        marks.current[kind].filter((m) => alive(m, el)),
        range,
      );
      CSS.highlights.set(NAME[kind], new Highlight(...marks.current[kind]));
      selection.removeAllRanges();
    },
    [root],
  );

  return { mark };
}
