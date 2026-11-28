/**
 * A key of the keyboard that does what a button or a choice does (Button's and ChoiceList's `shortcut`). It is
 * shown only with a fine pointer (a mouse or a trackpad): a phone has no keys to press. `keys` is written as
 * aria-keyshortcuts writes it ("Q", "Shift+Enter"); the screen reader hears it from that attribute, not from here.
 */
export function Kbd({ keys }: { keys: string }) {
  return (
    <kbd
      aria-hidden="true"
      className="hidden shrink-0 items-center rounded-sx-tile border border-sx-line bg-sx-fill px-1.5 font-[inherit] text-sx-meta font-medium text-sx-muted pointer-fine:inline-flex"
    >
      {keys.replace("Shift+", "⇧ ")}
    </kbd>
  );
}
