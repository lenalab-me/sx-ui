import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Ban,
  Check,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  Download,
  Ellipsis,
  Eye,
  EyeOff,
  FileCog,
  FileText,
  Highlighter,
  Info,
  LayoutGrid,
  Maximize,
  Menu as MenuLines,
  Plus,
  Trash2,
  TriangleAlert,
  RotateCw,
  Strikethrough,
  Undo2,
  X,
  type LucideIcon,
} from "lucide-react";

// Screens name an icon; only this package imports the icon library.
const icons = {
  "arrow-down": ArrowDown,
  "arrow-left": ArrowLeft,
  "arrow-right": ArrowRight,
  "arrow-up": ArrowUp,
  ban: Ban,
  check: Check,
  "chevron-down": ChevronDown,
  "circle-alert": CircleAlert,
  "circle-check": CircleCheck,
  download: Download,
  ellipsis: Ellipsis,
  eye: Eye,
  "eye-off": EyeOff,
  "file-cog": FileCog,
  "file-text": FileText,
  highlighter: Highlighter,
  info: Info,
  "layout-grid": LayoutGrid,
  maximize: Maximize,
  menu: MenuLines,
  plus: Plus,
  trash: Trash2,
  "triangle-alert": TriangleAlert,
  refresh: RotateCw,
  strikethrough: Strikethrough,
  undo: Undo2,
  x: X,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof icons;

/** A decorative icon (hidden from assistive technology). Put the meaning in nearby text or a label. */
export function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  const Glyph = icons[name];
  return <Glyph size={size} aria-hidden="true" className="shrink-0" />;
}
