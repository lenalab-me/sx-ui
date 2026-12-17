import "../src/styles.css";
import { StrictMode, useRef, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  AnswerHint,
  AnswerVerdict,
  Button,
  ButtonLink,
  Card,
  CardHead,
  ChoiceList,
  ChoiceMark,
  CellInput,
  Check,
  Checkbox,
  CheckboxInput,
  CodeBlock,
  ConfirmDialog,
  Crumbs,
  DenseCell,
  DenseRow,
  DenseRowHead,
  DenseRowMessages,
  DenseTable,
  DescriptionList,
  DiagramDevice,
  DiagramFrame,
  DiagramPort,
  DiagramRouteError,
  Disclosure,
  EmptyState,
  ExamStage,
  type ExamStageRatio,
  ErrorText,
  Field,
  FieldGrid,
  Icon,
  IconButton,
  Input,
  Label,
  LadderDiagram,
  Legend,
  MatchList,
  Menu,
  Meter,
  TrendLine,
  Modal,
  Prose,
  Notice,
  NumberInput,
  OptionIndex,
  OrderList,
  Page,
  PageTitle,
  Pick,
  PickWithField,
  Pill,
  Popover,
  RowHead,
  SaveStatus,
  SectionHeader,
  Select,
  Shell,
  SplitMeter,
  Stat,
  StatGroup,
  StatUnit,
  StatusLine,
  Stepper,
  SupportText,
  Table,
  TabPanel,
  Tabs,
  Tag,
  Td,
  Textarea,
  Th,
  THead,
  TextLink,
  Tr,
  type ControlSize,
  type IconName,
  type LadderBand,
  type LadderRail,
  type NavIconName,
  type NoticeTone,
  type PillTone,
  type SaveState,
  type TabsVariant,
  type TagTone,
} from "../src";

// A page that shows every component in every state. It is not part of the app build: open it
// with the dev server at /gallery/. ?open=modal|modal-lg|confirm|confirm-detail|menu|popover|table-menu opens that
// overlay on load. Only layout classes are used here; the look comes from the components.
// It is also the catalog of the components: every Section lists the parts it shows (`parts`) and
// says when to use them and when not to (`use`). test/catalog.test.ts checks that every component
// exported from @sx/ui is in exactly one `parts` and is drawn here.

const sizes: ControlSize[] = ["sm", "md", "lg"];
const variants = ["primary", "secondary", "ghost", "danger"] as const;
const noticeTones: NoticeTone[] = ["info", "ok", "warn", "error"];
const pillTones: PillTone[] = ["ok", "warn", "neutral", "error", "accent"];
const tagTones: TagTone[] = ["fill", "accent", "outline"];
const saveStates: SaveState[] = ["saved", "unsaved", "saving", "failed"];
const tabVariants: TabsVariant[] = ["underline", "segmented", "pill"];
const tabItems = [
  { id: "sites", label: "拠点", count: 12 },
  { id: "templates", label: "テンプレート", count: 2 },
  { id: "withdrawn", label: "取り下げ", disabled: true },
];
const steps = [
  { id: "physical", label: "物理構成", hint: "配線と配置", href: "#physical" },
  {
    id: "devices",
    label: "機器設定",
    hint: "機器ごとの設定",
    href: "#devices",
  },
  {
    id: "topology",
    label: "トポロジ確認",
    hint: "接続の確認",
    href: "#topology",
  },
  { id: "review", label: "Review", hint: "生成前の確認", href: "#review" },
];
// A site with a CPE and an L3 switch, as the logical view would pass it (documentation addresses only).
const ladderRails: LadderRail[] = [
  { id: "cpe-01", label: "CPE-01", sublabel: "CPE" },
  { id: "l3-01", label: "L3-01", sublabel: "L3 スイッチ" },
];
const ladderBands: LadderBand[] = [
  { id: "v1", label: "VLAN 1 既定", tone: "l2only", taps: [] },
  {
    id: "v10",
    label: "VLAN 10 事務",
    sublabel: "192.0.2.0/26 · SSID 事務用",
    tone: "normal",
    taps: [{ railId: "cpe-01", text: ".1 VIP .2 · DHCP" }],
  },
  {
    id: "v20",
    label: "VLAN 20 来客",
    sublabel: "192.0.2.64/26 · SSID 来客用",
    tone: "normal",
    taps: [{ railId: "cpe-01", text: ".1 · DHCP" }],
  },
  {
    id: "v30",
    label: "VLAN 30 サーバ",
    sublabel: "198.51.100.0/27",
    tone: "normal",
    taps: [{ railId: "l3-01", text: ".1 VIP .2" }],
  },
  {
    id: "v40",
    label: "VLAN 40 プリンタ",
    sublabel: "198.51.100.32/27",
    tone: "normal",
    taps: [{ railId: "l3-01", text: ".1 · DHCP リレー" }],
  },
  {
    id: "v100",
    label: "VLAN 100 無線",
    sublabel: "198.51.100.64/26 · SSID 職員用",
    tone: "warn",
    note: "ゲートウェイの IP を持つ機器がない",
    taps: [],
  },
  {
    id: "v200",
    label: "VLAN 200 防犯カメラ",
    sublabel: "198.51.100.128/26",
    tone: "normal",
    taps: [{ railId: "l3-01", text: ".1" }],
  },
  {
    id: "v300",
    label: "VLAN 300 CPE-L3 間",
    sublabel: "203.0.113.0/30",
    tone: "normal",
    taps: [
      { railId: "cpe-01", text: ".1" },
      { railId: "l3-01", text: ".2" },
    ],
  },
  { id: "v900", label: "VLAN 900 管理", tone: "l2only", taps: [] },
];
const ladderFooter = [
  "CPE-01  198.51.100.0/24 → 203.0.113.2（L3-01）",
  "L3-01  0.0.0.0/0 → 203.0.113.1（CPE-01）",
];
// Many segments and three rails: the picture grows taller and wider, and the frame scrolls sideways.
const ladderManyRails: LadderRail[] = [
  ...ladderRails,
  { id: "l3-02", label: "L3-02", sublabel: "L3 スイッチ" },
];
const ladderManyBands: LadderBand[] = Array.from({ length: 20 }, (_, i) => {
  const vlan = (i + 1) * 10;
  const railId = ladderManyRails[i % 3]!.id;
  return {
    id: `m${vlan}`,
    label: `VLAN ${vlan} 見本セグメント ${i + 1}`,
    sublabel: `198.51.100.${(i % 8) * 32}/27 · SSID 見本-${i + 1}`,
    tone: i % 7 === 6 ? "warn" : i % 5 === 4 ? "l2only" : "normal",
    note: i % 7 === 6 ? "ゲートウェイの IP を持つ機器がない" : undefined,
    taps:
      i % 7 === 6 || i % 5 === 4
        ? []
        : [
            { railId, text: ".1 VIP .2 · DHCP" },
            ...(i % 4 === 0
              ? [{ railId: ladderManyRails[(i + 1) % 3]!.id, text: ".3" }]
              : []),
          ],
  };
});

const rows = Array.from({ length: 40 }, (_, i) => ({
  number: String(i + 1).padStart(3, "0"),
  name: `見本拠点 ${i + 1}`,
  kind: i % 5 === 0 ? "センター" : "通常",
  devices: (i % 4) + 1,
}));

// Every icon name; `satisfies` makes the compiler fail when an icon is added to @sx/ui and not here.
const iconNames = Object.keys({
  "arrow-down": true,
  "arrow-left": true,
  "arrow-right": true,
  "arrow-up": true,
  ban: true,
  check: true,
  "chevron-down": true,
  "circle-alert": true,
  "circle-check": true,
  download: true,
  ellipsis: true,
  eye: true,
  "eye-off": true,
  "file-cog": true,
  "file-text": true,
  highlighter: true,
  info: true,
  "layout-grid": true,
  maximize: true,
  menu: true,
  plus: true,
  refresh: true,
  strikethrough: true,
  trash: true,
  "triangle-alert": true,
  undo: true,
  x: true,
} satisfies Record<IconName, true>) as IconName[];

// Every icon the left pane offers, in the order shown; `satisfies` fails when one is added to Shell and not here.
const navLabels = {
  projects: "部品の見本",
  home: "ホーム",
  list: "一覧",
  tasks: "作業",
  calendar: "予定",
  users: "利用者",
  package: "備品",
  chart: "集計",
  history: "履歴",
  settings: "設定",
  play: "始める",
  book: "資料",
  shield: "管理",
} satisfies Record<NavIconName, string>;
const navEntries = (Object.keys(navLabels) as NavIconName[]).map((icon) => ({
  label: navLabels[icon],
  href: icon === "projects" ? "./" : `#nav-${icon}`,
  icon,
  current: icon === "projects",
}));

const opened = new URLSearchParams(location.search).get("open");
// ?shell=account: the shell of an app with login (the user's name and sign-out at the bottom left, an initial in the logo,
// and what the app is working on under the logo).
const signedIn =
  new URLSearchParams(location.search).get("shell") === "account";
// ?shell=focus: the shell without its left pane (a screen that has the user's whole attention).
const focused = new URLSearchParams(location.search).get("shell") === "focus";
// ?busy (with ?open=modal): the modal while it is sending, which Esc and "閉じる" do not close (e2e/parts.spec.ts).
const busy = new URLSearchParams(location.search).has("busy");
// ?shell=stage (&ratio=16:9): a question on the screen of a test centre (ExamStage), in place of the page.
const stage = new URLSearchParams(location.search).get("shell") === "stage";
const stageRatio: ExamStageRatio =
  new URLSearchParams(location.search).get("ratio") === "16:9" ? "16:9" : "4:3";
// &revealed: the choices once answered, a wrong one chosen, and a multiple choice with a right one, a wrong one and
// a right one left out.
const stageRevealed = new URLSearchParams(location.search).has("revealed");
// &strikes: the 消す button at the end of each choice (strikeChoices).
const stageStrikes = new URLSearchParams(location.search).has("strikes");

// The whole of ?shell=stage: a made-up question, its choices and the buttons that answer and move on.
function StageGallery() {
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <Shell product="sx-ui" homeHref="./" entries={navEntries} pane={false}>
      <ExamStage
        ratio={stageRatio}
        title="見本の試験"
        meta={
          <>
            <span>残り 2:59:58</span>
            <span>1 / 150</span>
          </>
        }
        menu={
          <Menu
            label="メニュー"
            icon="menu"
            items={[{ label: "途中で終了する" }, { label: "ホームへ戻る" }]}
          />
        }
        heading="問題 1"
        marks="q1"
        strikeChoices={stageStrikes}
        // The record of the marks, for e2e/parts.spec.ts to read; a screen would keep it with the answer.
        onMarks={(change) => {
          (window as { sxMarks?: unknown[] }).sxMarks = [
            ...((window as { sxMarks?: unknown[] }).sxMarks ?? []),
            change,
          ];
        }}
        footer={
          <>
            <Button size="md" variant="secondary">
              あとで
            </Button>
            <Button size="md" variant="primary" icon="arrow-right">
              次へ
            </Button>
          </>
        }
      >
        <p data-sx-mark-area="question">
          スイッチの2つのポートの間で、複数の VLAN
          のフレームを運ぶ設定にしたい。最も適切なポートの種類はどれか？
        </p>
        {stageRevealed ? (
          <>
            <ChoiceList
              name="解答"
              choices={singleChoices}
              selected={["C"]}
              onChange={() => {}}
              revealed
            />
            <ChoiceList
              name="複数選ぶ解答"
              choices={multipleChoices}
              selected={["A", "B"]}
              onChange={() => {}}
              revealed
              multiple
            />
          </>
        ) : (
          <ChoiceList
            name="解答"
            choices={singleChoices}
            selected={selected}
            onChange={setSelected}
          />
        )}
      </ExamStage>
    </Shell>
  );
}

// Made-up parts of an outline, for the tree of a table (RowHead's level).
const OUTLINE_SAMPLE = [
  {
    id: "D1",
    title: "D1 Architecture",
    count: 40,
    rate: 74,
    parts: [
      {
        id: "1.1",
        title: "1.1 Design principles",
        count: 24,
        rate: 81,
        points: [
          { id: "1.1.1", title: "1.1.1 Least privilege", count: 14, rate: 86 },
          { id: "1.1.2", title: "1.1.2 Defense in depth", count: 10, rate: 62 },
        ],
      },
      { id: "1.2", title: "1.2 Models", count: 16, rate: 58, points: [] },
    ],
  },
  { id: "D2", title: "D2 Operations", count: 12, rate: null, parts: [] },
];

function TreeTableSample() {
  const [open, setOpen] = useState<string[]>(["D1", "1.1"]);
  const toggle = (id: string) =>
    setOpen((ids) =>
      ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id],
    );
  const row = (
    level: 1 | 2 | 3,
    item: { id: string; title: string; count: number; rate: number | null },
    opens: boolean,
  ) => (
    <Tr key={item.id}>
      <RowHead
        level={level}
        expanded={open.includes(item.id)}
        onToggle={opens ? () => toggle(item.id) : undefined}
      >
        {item.title}
      </RowHead>
      <Td numeric label="問題数">
        {item.count}
      </Td>
      <Td>
        <Meter
          label={item.rate === null ? "記録なし" : `${item.rate}%`}
          value={item.rate}
          valueText={item.rate === null ? "—" : `${item.rate}%`}
          target={70}
        />
      </Td>
    </Tr>
  );
  return (
    <Table caption="範囲ごとの正答率" stack fit>
      <colgroup>
        <col />
        <col />
        <col className="w-64" />
      </colgroup>
      <THead>
        <Th>ドメイン・小項目・点</Th>
        <Th numeric>問題数</Th>
        <Th>正答率</Th>
      </THead>
      <tbody>
        {OUTLINE_SAMPLE.flatMap((domain) => [
          row(1, domain, domain.parts.length > 0),
          ...(open.includes(domain.id)
            ? domain.parts.flatMap((part) => [
                row(2, part, part.points.length > 0),
                ...(open.includes(part.id)
                  ? part.points.map((point) => row(3, point, false))
                  : []),
              ])
            : []),
        ])}
      </tbody>
    </Table>
  );
}

// The heading is the title and the names in `parts`, so the names are written once.
function Section({
  title,
  parts,
  use,
  narrow,
  children,
}: {
  title: string;
  parts: string[];
  use: string;
  /** How the parts behave on a phone (below md). A paragraph of its own, at least 112px high. */
  narrow?: string;
  children: ReactNode;
}) {
  const heading = `${title}（${parts.join("・")}）`;
  return (
    <Card label={heading} className="flex flex-col gap-4 p-6 max-md:p-4">
      <SectionHeader title={heading} level={2} />
      <SupportText>{use}</SupportText>
      {/* min-h-28 (112px) is five lines of SupportText at 1440px: with a whole number of px added,
          the sections below stay where they were, to the pixel (their baseline images do not change). */}
      {narrow && (
        <div className="min-h-28">
          <SupportText>{narrow}</SupportText>
        </div>
      )}
      {children}
    </Card>
  );
}

// Made-up questions for the answer parts (no real exam text).
const singleChoices = [
  { id: "A", label: "アクセスポート" },
  { id: "B", label: "トランクポート", correct: true },
  { id: "C", label: "ミラーポート" },
  { id: "D", label: "ルーテッドポート" },
];
const multipleChoices = [
  { id: "A", label: "ループを防ぐ", correct: true },
  { id: "B", label: "経路を暗号化する" },
  { id: "C", label: "冗長なリンクの一方を論理的にふさぐ", correct: true },
  { id: "D", label: "IP アドレスを自動で割り当てる" },
];
const matchRows = [
  { id: "r1", label: "MAC アドレスを学習して、転送先を決める" },
  { id: "r2", label: "異なるネットワークの間でパケットを中継する" },
  { id: "r3", label: "IP アドレスを自動で割り当てる" },
];
const matchOptions = [
  { id: "A", label: "ルーター" },
  { id: "B", label: "L2 スイッチ" },
  { id: "C", label: "DHCP サーバー" },
  { id: "D", label: "ファイアウォール" },
];
const matchCorrect = ["B", "A", "C"];
const orderOptions = [
  { id: "A", label: "インターフェースを有効にする" },
  { id: "B", label: "IP アドレスを設定する" },
  { id: "C", label: "ルーティングを設定する" },
  { id: "D", label: "設定を保存する" },
  { id: "E", label: "コンソールに接続する" },
];
const orderCorrect = ["E", "A", "B", "D"];
const markStates = [
  "idle",
  "chosen",
  "correct",
  "wrong",
  "missed",
  "dim",
] as const;

// The answer parts in the states of an exam screen. The lists are live, so the keyboard and the limit
// can be tried; the revealed ones are fixed.
function AnswerSamples() {
  const [answers, setAnswers] = useState<Record<string, string[]>>({
    single: [],
    chosen: ["B"],
    multiple: ["A"],
    full: ["A", "C"],
    match: ["B", "", ""],
    order: ["", "", "B", ""],
  });
  const set = (key: string) => (value: string[]) =>
    setAnswers((prev) => ({ ...prev, [key]: value }));
  const none = () => {};
  return (
    <>
      <Section
        title="解答の選択肢"
        parts={["ChoiceMark", "AnswerVerdict", "AnswerHint", "ChoiceList"]}
        use="試験の問題の解答欄です。ChoiceList は選択肢から選ぶ問題に使い、1つ選ぶ問題はラジオ、「multiple」を付けると複数選ぶ問題のチェックボックス（印が四角）になります。複数選ぶ問題で「max」を渡すと、上限の数だけ選んだ時点で残りの選択肢が淡い面と淡い文字になって選べなくなります（選んだものを外すと選べるように戻る。文字は 4.5:1 を保つ）。そのとき AnswerHint の文は、画面が「上限の 2 つまで選びました」のように差し替えます（「count」の「選択済み」の表示はそのまま）。「revealed」にすると、正解の選択肢と選んだ不正解を色だけでなく文字とアイコンで示し（AnswerVerdict）、複数選ぶ問題で選ばなかった正解には「正解（選んでいません）」が付きます。結果を読み上げる隠した1行は ChoiceList が持つので、画面は結果を Notice で繰り返しません。ChoiceMark は選択肢・行・手順の頭の文字（番号）の丸、AnswerVerdict は答えの下の「正解／不正解」の文、AnswerHint は解答欄の上の案内で、解答後は「count」を渡しません。組み合わせ・並べ替えは次の節の MatchList・OrderList を使います。選択肢をキーボードでも選べる画面は、各選択肢の「shortcut」にキー（「1」など）を渡すと、行の右端にキーの印が出ます（解答前だけ。マウスで操作する画面だけ）。キーを受けるのは画面です。"
      >
        <div className="flex flex-wrap items-center gap-3">
          {markStates.map((state) => (
            <ChoiceMark key={state} state={state}>
              A
            </ChoiceMark>
          ))}
          {markStates.map((state) => (
            <ChoiceMark key={state} state={state} shape="square">
              A
            </ChoiceMark>
          ))}
          <ChoiceMark state="correct" keep>
            1
          </ChoiceMark>
          <ChoiceMark state="wrong" keep>
            2
          </ChoiceMark>
        </div>
        <div className="flex flex-col gap-1">
          <AnswerVerdict correct />
          <AnswerVerdict correct mine={false} />
          <AnswerVerdict correct={false} right="B. トランクポート" />
          <AnswerVerdict correct icon />
          <AnswerVerdict correct={false} right="B. L2 スイッチ" icon />
        </div>
        <div className="grid grid-cols-2 gap-x-8 gap-y-6 max-md:grid-cols-1">
          <div className="flex flex-col gap-3">
            <SupportText>1つ選ぶ（解答前）</SupportText>
            <AnswerHint>選択肢から 1 つ選んでください</AnswerHint>
            <ChoiceList
              name="解答（解答前）"
              choices={singleChoices.map((choice, i) => ({
                ...choice,
                shortcut: String(i + 1),
              }))}
              selected={answers.single!}
              onChange={set("single")}
            />
          </div>
          <div className="flex flex-col gap-3">
            <SupportText>1つ選ぶ（選んだところ）</SupportText>
            <AnswerHint>選択肢から 1 つ選んでください</AnswerHint>
            <ChoiceList
              name="解答（選んだところ）"
              choices={singleChoices}
              selected={answers.chosen!}
              onChange={set("chosen")}
            />
          </div>
          <div className="flex flex-col gap-3">
            <SupportText>複数選ぶ（途中）</SupportText>
            <AnswerHint count={{ done: answers.multiple!.length, of: 2 }}>
              2 つ選んでください
            </AnswerHint>
            <ChoiceList
              name="解答（複数・途中）"
              choices={multipleChoices}
              selected={answers.multiple!}
              onChange={set("multiple")}
              multiple
              max={2}
            />
          </div>
          <div className="flex flex-col gap-3">
            <SupportText>複数選ぶ（上限まで選んだ）</SupportText>
            <AnswerHint count={{ done: answers.full!.length, of: 2 }}>
              {answers.full!.length >= 2
                ? "上限の 2 つまで選びました"
                : "2 つ選んでください"}
            </AnswerHint>
            <ChoiceList
              name="解答（複数・上限）"
              choices={multipleChoices}
              selected={answers.full!}
              onChange={set("full")}
              multiple
              max={2}
            />
          </div>
          <div className="flex flex-col gap-3">
            <SupportText>1つ選ぶ（解答後・不正解）</SupportText>
            <AnswerHint>選択肢から 1 つ選んでください</AnswerHint>
            <ChoiceList
              name="解答（解答後）"
              choices={singleChoices}
              selected={["C"]}
              onChange={none}
              revealed
            />
          </div>
          <div className="flex flex-col gap-3">
            <SupportText>
              複数選ぶ（解答後・不正解と選ばなかった正解）
            </SupportText>
            <AnswerHint>2 つ選んでください</AnswerHint>
            <ChoiceList
              name="解答（複数・解答後）"
              choices={multipleChoices}
              selected={["A", "B"]}
              onChange={none}
              revealed
              multiple
              max={2}
            />
          </div>
        </div>
      </Section>

      <Section
        title="組み合わせと並べ替え"
        parts={["MatchList", "OrderList", "OptionIndex"]}
        narrow="狭い画面（幅 768px 未満。スマホ）では、MatchList のプルダウンと解答後の答えが、説明の下（番号の右）に回ります。OrderList は 1 列のまま、OptionIndex は選択肢の文を折り返します。画面は何も書き足しません。"
        use="MatchList は説明の行それぞれに選択肢から1つ選ぶ組み合わせ（同じ選択肢を複数の行で選べる）、OrderList は手順の行それぞれに選択肢を1つずつ選ぶ並べ替え（ほかの手順が選んだ選択肢は一覧に出ない）で、どちらも行ごとのプルダウンで答えます。「value」は行の順の配列で、未回答の行は空の文字列で残します（OrderList で 3 番目だけ選んでも 1・2 番目は空のままで、配列は詰めません）。「revealed」にするとプルダウンは選んだ答えと AnswerVerdict（正しくは …）に代わり、結果を読み上げる隠した1行も部品が持つので、画面は結果を Notice で繰り返しません。OptionIndex は並べ替えの選択肢を手順の上に一覧し、選ばれたものに「手順 ◯ に選択中」を添えます（「used」に OrderList の「value」を渡す）。選択肢から選ぶ問題には ChoiceList を使います。"
      >
        <div className="flex flex-col gap-3">
          <SupportText>組み合わせ（解答前・途中）</SupportText>
          <MatchList
            rows={matchRows}
            options={matchOptions}
            value={answers.match!}
            onChange={set("match")}
          />
        </div>
        <div className="flex flex-col gap-3">
          <SupportText>組み合わせ（解答後・2 問目が不正解）</SupportText>
          <MatchList
            rows={matchRows}
            options={matchOptions}
            value={["B", "B", "C"]}
            onChange={none}
            revealed
            correct={matchCorrect}
          />
        </div>
        <div className="flex flex-col gap-3">
          <SupportText>
            並べ替え（途中。3 番目の手順から選んだので 1・2 番目は空）
          </SupportText>
          <OptionIndex options={orderOptions} used={answers.order!} />
          <OrderList
            steps={4}
            options={orderOptions}
            value={answers.order!}
            onChange={set("order")}
          />
        </div>
        <div className="flex flex-col gap-3">
          <SupportText>並べ替え（解答後・2・3 番目が不正解）</SupportText>
          <OptionIndex options={orderOptions} used={["E", "B", "A", "D"]} />
          <OrderList
            steps={4}
            options={orderOptions}
            value={["E", "B", "A", "D"]}
            onChange={none}
            revealed
            correct={orderCorrect}
          />
        </div>
      </Section>
    </>
  );
}

function Gallery() {
  const [variantTab, setVariantTab] = useState<Record<string, string>>({});
  const [name, setName] = useState("見本拠点");
  const [vlan, setVlan] = useState("4096");
  const [routers, setRouters] = useState("1");
  const [kind, setKind] = useState("a");
  const [checked, setChecked] = useState(true);
  const [open, setOpen] = useState(false);
  const [modal, setModal] = useState(opened === "modal");
  const [modalLg, setModalLg] = useState(opened === "modal-lg");
  const [confirm, setConfirm] = useState(opened === "confirm");
  const [confirmDetail, setConfirmDetail] = useState(
    opened === "confirm-detail",
  );
  const [popover, setPopover] = useState(opened === "popover");
  const [status, setStatus] = useState<string | null>(
    "見本拠点 1 の補足を保存しました。",
  );
  const anchor = useRef<HTMLButtonElement>(null);

  return (
    <Shell
      product="sx-ui"
      homeHref="./"
      entries={navEntries}
      pane={!focused}
      mark={signedIn ? "S" : undefined}
      context={
        signedIn
          ? {
              prefix: "対象",
              label: "MIHON-01",
              title: "見本拠点の更新工事（2026年度）",
              href: "#context",
            }
          : undefined
      }
      account={
        signedIn
          ? // A long address, as an app signed in through an IdP shows it: wraps before the @.
            {
              name: "taro.mihon.long@example.co.jp",
              detail: "管理者",
              onSignOut: () => {},
            }
          : undefined
      }
    >
      <Page
        crumbs={[{ label: "Project", href: "/" }, { label: "部品の見本" }]}
        meta={<SaveStatus state="saved" live />}
        status={status}
        footer={
          <>
            <ButtonLink href="#previous" size="md" icon="arrow-left">
              拠点一覧へ戻る
            </ButtonLink>
            <ButtonLink
              href="#next"
              size="md"
              variant="primary"
              icon="arrow-right"
            >
              次へ：機器設定
            </ButtonLink>
          </>
        }
      >
        <PageTitle title="部品の見本" subtitle="全部品を全状態で並べたページ">
          <Button
            variant="primary"
            size="lg"
            icon="plus"
            onClick={() => setModal(true)}
          >
            モーダルを開く
          </Button>
        </PageTitle>

        <Section
          title="画面の枠組み"
          narrow="狭い画面（幅 768px 未満。スマホ）では、左ペインが隠れて上端の帯（ロゴ・製品名・メニューのボタン）に変わり、ボタンを押すと同じ項目と「account」（名前・ログアウト）が右から出る引き出しに並びます（Esc・背景のクリック・項目の選択で閉じます。「pane」を「false」にした画面は、帯に製品名だけを出してメニューのボタンは出しません）。CardHead の「note」は、狭い画面ではタブの下に左そろえで出ます。Page・PageTitle も余白を詰め、操作を折り返します。画面は何も書き足さず、部品が切り替わります。"
          parts={["Shell", "Page", "PageTitle", "Card", "CardHead", "Crumbs"]}
          use="Shell は左ペインとページの枠で、画面は Page を1つ入れます。左ペインの項目（「entries」）は名前（「icon」）でアイコンを選びます（home・list・tasks・calendar・users・package・chart・history・settings・projects・play・book・shield。この見本の左ペインに全部並んでいます）。ログインのあるアプリは「account」で左下に利用者の名前とログアウトを出し、「mark」でロゴに頭文字を入れます（?shell=account）。アプリ全体が何を対象にしているか（勉強中の試験・開いている案件）は「context」でロゴの下に 1 行で出します（短い「label」〔コード〕と前に添える「prefix」、全体の名前は「title」でツールチップと読み上げに。押すとそれを切り替える画面〔「href」〕へ行き、その画面では「current」。左ペインを畳むと label だけを小さく出し、スマホでは引き出しの上に出ます。?shell=account）。見出しの行は PageTitle（何の画面かを添えるときは「subtitle」。この見本の見出しの右）、白い面は Card、現在位置は Crumbs（Page に渡した経路から描かれる）です。Card の上端にタブを置くときは CardHead に下線のタブ（Tabs の「underline」）を入れ、その面が何を並べるかの案内は「note」で右に添えます。タブのない Card には使いません。Page の「footer」は、本文の下端に固定される帯（本文がスクロールしても動かない。この見本の画面の下端）で、工程や画面を前後に移るボタンを置きます（前へ・戻るは左端、次へは右端）。保存や削除のような操作は置かず、本文の中か Modal の下端の帯に置きます。"
        >
          <Crumbs
            items={[
              { label: "Project", href: "/" },
              { label: "見本拠点" },
              { label: "機器設定" },
            ]}
          />
          {/* A link that ends with fullwidth closing punctuation: the underline stops at the ink */}
          <Crumbs
            items={[
              { label: "Project", href: "/" },
              { label: "ノートPC（軽量）", href: "#laptop" },
              { label: "貸し出し" },
            ]}
          />
          <Card label="CardHead（案内あり）">
            <CardHead note="STEP1：拠点を追加して申し込みます。2件登録済み。">
              <Tabs
                items={tabItems}
                value="sites"
                onChange={() => {}}
                label="カードの上端のタブ（案内あり）"
                idPrefix="cardhead-note"
              />
            </CardHead>
            <p className="px-7 py-4">カードの中身です。</p>
          </Card>
          <Card label="CardHead（案内が長い）">
            <CardHead note="案内が長いときは、最大幅（640px）で折り返します。STEP1の申込で拠点を追加すると、ここに並びます。機器の台数は申込でだけ変わります。">
              <Tabs
                items={tabItems}
                value="templates"
                onChange={() => {}}
                label="カードの上端のタブ（案内が長い）"
                idPrefix="cardhead-long"
              />
            </CardHead>
            <p className="px-7 py-4">カードの中身です。</p>
          </Card>
          <Card label="CardHead（案内なし）">
            <CardHead>
              <Tabs
                items={tabItems}
                value="sites"
                onChange={() => {}}
                label="カードの上端のタブ（案内なし）"
                idPrefix="cardhead-plain"
              />
            </CardHead>
            <p className="px-7 py-4">カードの中身です。</p>
          </Card>
        </Section>

        <Section
          title="お知らせ"
          parts={["Notice", "StatusLine"]}
          use="Notice は、画面の中に残す注意・結果・エラーの帯です。操作や読み込みの失敗のように出た瞬間に読み上げるものは「live」を付けます（「error」「warn」は割り込んで、「info」「ok」は控えめに読み上げる）。操作の結果を一行だけ伝えるときは StatusLine（Page に文を渡すと上端に描かれる）を使い、残しておく説明には使いません。StatusLine の「neutral」は、結果ではない「読み込み中…」のような一言用で、アイコンも色も付けません。"
        >
          <StatusLine text="見本拠点 2 の機器設定を保存しました。" />
          <StatusLine text="読み込み中…" tone="neutral" />
          {noticeTones.map((tone) => (
            <Notice
              key={tone}
              tone={tone}
              title={`${tone} のお知らせ`}
              actions={<Button size="sm">操作</Button>}
            >
              本文の例です。保存や反映の結果をここに書きます。
            </Notice>
          ))}
          <Notice tone="info" title="本文も操作もないお知らせ" />
          <Notice
            tone="error"
            title="出た瞬間に読み上げるお知らせ（live）"
            live
          />
          <Button
            size="sm"
            className="self-start"
            onClick={() => setStatus(null)}
          >
            状態の行を消す
          </Button>
        </Section>

        <Section
          title="ボタン"
          parts={["Button", "ButtonLink", "IconButton", "Icon"]}
          use="Button は操作、ButtonLink は見た目がボタンの移動、IconButton は文字のない操作で、名前の指定が必須です。Icon は飾りで、意味は近くの文字で伝えます。キーボードでも押せるボタンは「shortcut」にキーを渡すと（「Q」「Shift+Enter」。aria-keyshortcuts の書き方）、末尾にキーの印（Kbd）が出ます。印はマウスで操作する画面だけに出て、スマホには出ません。キーを受けるのは画面です。"
        >
          {variants.map((variant) => (
            <div key={variant} className="flex flex-wrap items-center gap-3">
              {sizes.map((size) => (
                <Button key={size} variant={variant} size={size} icon="plus">
                  {variant} {size}
                </Button>
              ))}
              <Button variant={variant} disabled>
                {variant} 無効
              </Button>
              <ButtonLink variant={variant} href="#link">
                {variant} リンク
              </ButtonLink>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-3">
            {sizes.map((size) => (
              <IconButton
                key={size}
                label={`ダウンロード ${size}`}
                icon="download"
                size={size}
              />
            ))}
            <IconButton label="無効のアイコン" icon="eye" disabled />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg" shortcut="Q">
              バッチリ！
            </Button>
            <Button size="lg" shortcut="W" disabled>
              自信なし
            </Button>
            <Button size="lg" shortcut="Shift+Enter">
              卒業して次へ
            </Button>
            <Button
              variant="primary"
              size="lg"
              icon="arrow-right"
              shortcut="Enter"
            >
              次の問題へ
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {iconNames.map((icon) => (
              <span key={icon} className="flex items-center gap-2">
                <Icon name={icon} />
                {icon}
              </span>
            ))}
          </div>
        </Section>

        <Section
          title="入力"
          parts={[
            "Field",
            "FieldGrid",
            "Label",
            "SupportText",
            "ErrorText",
            "Input",
            "NumberInput",
            "Select",
            "Textarea",
            "Checkbox",
            "CheckboxInput",
          ]}
          use="ラベル・補足・エラーと入力欄を組む Field が基本で、Label・SupportText・ErrorText は Field の中身です。機器の台数のような短い値は「inline」で、ラベルを左・入力欄を右の1行に並べます（長い値や選択肢の多いものには使いません）。Field を横に並べるときは FieldGrid（「columns」は2が標準）に入れます。補足やエラーの有無が隣と違っても、ラベル・入力欄が行ごとにそろいます（Field を grid で並べると、補足のある Field の入力欄だけが下にずれます）。FieldGrid には Field だけを入れ、行間の余白は部品が持ちます。表の中には使わず、表のセルには機器設定の表の部品を使います。"
        >
          <FieldGrid>
            <Field label="拠点名" support="20文字以内で入力します。" required>
              {(f) => (
                <Input
                  id={f.id}
                  aria-describedby={f.describedBy}
                  invalid={f.invalid}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              )}
            </Field>
            <Field label="拠点名（エラー）" error="拠点名は必須です。" required>
              {(f) => (
                <Input
                  id={f.id}
                  aria-describedby={f.describedBy}
                  invalid={f.invalid}
                  defaultValue=""
                />
              )}
            </Field>
            <Field label="拠点名（無効）">
              {(f) => (
                <Input id={f.id} defaultValue="変更できません" disabled />
              )}
            </Field>
            <Field label="VLAN ID" support="1 から 4094 の数値です。">
              {(f) => (
                <NumberInput
                  id={f.id}
                  aria-describedby={f.describedBy}
                  value={vlan}
                  onChange={(e) => setVlan(e.target.value)}
                />
              )}
            </Field>
            <Field label="種別">
              {(f) => (
                <Select
                  id={f.id}
                  value={kind}
                  onChange={(e) => setKind(e.target.value)}
                >
                  <option value="a">通常拠点</option>
                  <option value="b">センター拠点</option>
                </Select>
              )}
            </Field>
            <Field label="種別（エラー）" error="種別を選んでください。">
              {(f) => (
                <Select id={f.id} invalid defaultValue="">
                  <option value="">選択してください</option>
                  <option value="a">通常拠点</option>
                </Select>
              )}
            </Field>
            <Field label="補足" support="STEP1 の値を表示します。">
              {(f) => (
                <Textarea
                  id={f.id}
                  aria-describedby={f.describedBy}
                  defaultValue=""
                />
              )}
            </Field>
          </FieldGrid>
          <div className="flex flex-col gap-3">
            {sizes.map((size) => (
              <Input
                key={size}
                size={size}
                aria-label={`入力欄 ${size}`}
                defaultValue={`size ${size}`}
              />
            ))}
          </div>
          <FieldGrid>
            <Field label="ルーターの台数" inline>
              {(f) => (
                <NumberInput
                  id={f.id}
                  size="md"
                  value={routers}
                  onChange={(e) => setRouters(e.target.value)}
                />
              )}
            </Field>
            <Field label="スイッチの台数（無効）" inline>
              {(f) => <NumberInput id={f.id} size="md" value="2" disabled />}
            </Field>
            <Field
              label="APの台数（補足つき）"
              support="0 から 8 台です。"
              inline
            >
              {(f) => (
                <NumberInput
                  id={f.id}
                  aria-describedby={f.describedBy}
                  size="md"
                  defaultValue="1"
                />
              )}
            </Field>
            <Field
              label="ファイアウォールの台数（エラー）"
              error="0 または 1 を入れてください。"
              required
              inline
            >
              {(f) => (
                <NumberInput
                  id={f.id}
                  aria-describedby={f.describedBy}
                  invalid={f.invalid}
                  size="md"
                  defaultValue="3"
                />
              )}
            </Field>
          </FieldGrid>
          <div className="flex flex-col gap-3">
            <Checkbox
              label="チェックの例（操作できる）"
              support="説明文を添える例です。"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
            />
            <Checkbox label="チェックなし" defaultChecked={false} />
            <Checkbox label="無効（チェックあり）" checked disabled readOnly />
            <Checkbox
              label="無効（チェックなし）"
              checked={false}
              disabled
              readOnly
            />
            <div className="flex items-center gap-3">
              <CheckboxInput size="sm" aria-label="小さいチェック" />
              <CheckboxInput size="md" aria-label="通常のチェック" />
            </div>
            {/* A box of whole pixels: the sections below move by whole pixels only, and their
                baseline images stay as they are. */}
            <div className="h-40">
              <div className="grid max-w-96 grid-cols-2 gap-3">
                <Checkbox label="2 列に並べた長いラベル：network-automation-with-python-and-ansible" />
                <Checkbox label="隣のチェック" />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label required>Field を使わない単独のラベル</Label>
              <SupportText live>単独の補足文です。</SupportText>
              <ErrorText>単独のエラー文です。</ErrorText>
            </div>
          </div>
        </Section>

        <Section
          title="状態"
          parts={["Pill", "Tag", "SaveStatus", "EmptyState"]}
          use="Pill は状態、Tag は拠点番号・種別などの付属情報（アクセスリストの動作の許可・拒否は、この節の「許可と拒否」の例のとおり「permit」「deny」「implicit-deny」の Tag）、SaveStatus は保存の状態を示します。Pill の文字は必須（文字列）で、状態は色だけでなく文字でも読めるようにします（アイコンや数だけの Pill は作らない）。Pill と SaveStatus の根には状態を表す「data-state」が付きます（どの状態にも文字があることを、検査が属性で探せるようにするため）。EmptyState は一覧や表が空のときに置く部品で、理由や次の手順は「support」（小さい2行目）に書きます。Notice の代わりにはしません。"
        >
          {(["md", "sm"] as const).map((size) => (
            <div key={size} className="flex flex-wrap items-center gap-3">
              {pillTones.map((tone) => (
                <Pill key={tone} tone={tone} size={size}>
                  {`${tone} ${size}`}
                </Pill>
              ))}
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-3">
            {tagTones.map((tone) => (
              <Tag key={tone} tone={tone}>
                {tone}
              </Tag>
            ))}
          </div>
          {/* A box of whole pixels, as the long checkbox label's in 入力. */}
          <div className="h-24">
            <div className="flex max-w-80 flex-wrap items-center gap-3">
              <Tag>
                幅より長いタグ：network-automation-with-python-and-ansible
              </Tag>
              <Tag tone="outline">短いタグ</Tag>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {saveStates.map((state) => (
              <SaveStatus key={state} state={state} />
            ))}
          </div>
          <SectionHeader title="許可と拒否（Tag の「tone」）" level={3} />
          <SupportText>
            アクセスリストの動作（許可・拒否）のように、緑と赤が意味を持つ区分は、色だけで伝えず、文字とアイコンを必ず添えます。読むだけの表では
            Tag
            の「tone」を使います。「permit」は濃い緑の塗り・白文字・チェック、「deny」は濃い赤の塗り・白文字・禁止の印で、書いたルールの動作に使います。「implicit-deny」は赤の枠線だけ（塗らない）・赤の文字・禁止の印で、書いていない暗黙の拒否を、書いたルールの拒否と見分けます。文字（許可・拒否）は必ず残します。色はテーマの
            ok・error のトークンから取り、画面に色を書きません。
          </SupportText>
          <div className="flex flex-wrap items-center gap-3">
            <Tag tone="permit">許可</Tag>
            <Tag tone="deny">拒否</Tag>
            <Tag tone="implicit-deny">上記以外：拒否（暗黙）</Tag>
          </div>
          <EmptyState
            icon="file-text"
            action={<Button size="sm">拠点を追加</Button>}
          >
            まだ拠点がありません。STEP1 で拠点を申し込むとここに出ます。
          </EmptyState>
          <EmptyState
            icon="file-text"
            support="STEP1 で申し込んだ拠点は、連携後にここに出ます。"
          >
            連携前の Project のため、拠点は追加できません。
          </EmptyState>
        </Section>

        <Section
          title="読むだけの値"
          parts={["DescriptionList"]}
          use="編集しない値（STEP1 から取り込んだ拠点の情報など）を、項目名と値の組で2列に並べます。入力欄の代わりにはならず、編集できる値には Field を使います。"
        >
          <DescriptionList
            items={[
              { term: "拠点番号", value: "001" },
              { term: "拠点名", value: "見本拠点 1" },
              { term: "種別", value: "センター" },
              { term: "エリア", value: "東日本" },
              { term: "機器", value: <Tag tone="outline">ルーター 1 台</Tag> },
              {
                term: "申込の補足",
                value:
                  "長い値は折り返します。見本拠点 1 の回線は、見本の事業者の見本のサービスを使います。",
              },
            ]}
          />
        </Section>

        <Section
          title="タブと工程"
          parts={["Tabs", "TabPanel", "Stepper"]}
          use="Tabs は同じ画面の中で表示を切り替え、Stepper は拠点の画面の工程の移動に使います。ページの移動に Tabs は使わず、工程以外に Stepper は使いません。"
        >
          {tabVariants.map((variant) => {
            const current = variantTab[variant] ?? "sites";
            return (
              <div key={variant} className="flex flex-col gap-3">
                <Tabs
                  items={tabItems}
                  value={current}
                  onChange={(id) =>
                    setVariantTab((t) => ({ ...t, [variant]: id }))
                  }
                  label={`タブ（${variant}）`}
                  idPrefix={`tabs-${variant}`}
                  variant={variant}
                />
                <TabPanel
                  idPrefix={`tabs-${variant}`}
                  id="sites"
                  value={current}
                >
                  <p>拠点のパネルです（{variant}）。</p>
                </TabPanel>
                <TabPanel
                  idPrefix={`tabs-${variant}`}
                  id="templates"
                  value={current}
                >
                  <p>テンプレートのパネルです（{variant}）。</p>
                </TabPanel>
              </div>
            );
          })}
          <Stepper steps={steps} current="devices" />
        </Section>

        <Section
          title="開閉"
          parts={["Disclosure"]}
          use="見出しのボタンで中身を開閉します。呼び出し側が開閉を持つことも、部品に任せることもできます。常に見せたい内容には使いません。"
        >
          <Disclosure title="閉じた状態">中身です。</Disclosure>
          <Disclosure title="開いた状態" defaultOpen>
            中身です。
          </Disclosure>
          <Disclosure
            title="呼び出し側が開閉を持つ"
            open={open}
            onOpenChange={setOpen}
            highlighted
            after={<Tag tone="accent">選択中</Tag>}
          >
            強調した枠の例です。
          </Disclosure>
          {/* A box of whole pixels: the sections below move by whole pixels only, and their baseline
              images stay as they are. */}
          <div className="h-36">
            <Disclosure
              title="見出しの横に、何行にもなるもの"
              after={
                <div className="flex max-w-48 min-w-0 flex-wrap justify-end gap-1.5">
                  {[
                    "拠点 001",
                    "拠点 002",
                    "拠点 003",
                    "拠点 004",
                    "拠点 005",
                    "拠点 006",
                  ].map((name) => (
                    <Tag key={name}>{name}</Tag>
                  ))}
                </div>
              }
            >
              見出しの横に置いたタグが何行にもなっても、枠に触れません。
            </Disclosure>
          </div>
        </Section>

        <Section
          title="機器設定の表"
          parts={[
            "DenseTable",
            "DenseRow",
            "DenseRowHead",
            "DenseCell",
            "CellInput",
            "Pick",
            "PickWithField",
            "Check",
            "SectionHeader",
          ]}
          use="機器設定の入力用の表で、行は40px、横にスクロールします。列が多く横にあふれる表で、1列目が行の名前（ポート名など）のときは「stickyFirstColumn」で1列目を左端に固定します（列が少ない表や、1列目が名前でない表には付けません）。読むだけの一覧には使わず、一覧の表（Table）を使います。SectionHeader は表の節の見出しと「追加」ボタンです。指摘の出し方（invalid と DenseRowMessages）と、中身の幅で左寄せにする「fit」は次の節にあります。"
        >
          <SectionHeader
            title="VLAN"
            level={3}
            add={{ label: "VLANを追加", count: 2, max: 8, onClick: () => {} }}
          />
          <DenseTable
            label="VLAN の入力例"
            minWidth={640}
            columns={[
              { id: "name", header: "名前" },
              { id: "vlan", header: "VLAN ID" },
              { id: "type", header: "種別" },
              { id: "on", header: "有効" },
            ]}
          >
            <DenseRow>
              <DenseRowHead>業務</DenseRowHead>
              <DenseCell>
                <CellInput
                  label="VLAN ID（正常）"
                  kind="vlan"
                  value="100"
                  onChange={() => {}}
                />
              </DenseCell>
              <DenseCell>
                <Pick
                  label="種別（例）"
                  value="a"
                  onChange={() => {}}
                  options={[
                    ["a", "通常"],
                    ["b", "管理"],
                  ]}
                />
              </DenseCell>
              <DenseCell>
                <Check label="有効（例）" value onChange={() => {}} />
              </DenseCell>
            </DenseRow>
            <DenseRow subtle>
              <DenseRowHead>ゲスト</DenseRowHead>
              <DenseCell>
                <CellInput
                  label="VLAN ID（エラー）"
                  kind="vlan"
                  value="5000"
                  invalid
                  describedBy="gallery-vlan-messages"
                  onChange={() => {}}
                />
              </DenseCell>
              <DenseCell tone="body" nowrap>
                未設定
              </DenseCell>
              <DenseCell>
                <Check
                  label="有効（無効の例）"
                  value={false}
                  disabled
                  onChange={() => {}}
                />
              </DenseCell>
            </DenseRow>
            <DenseRowMessages
              subtle
              id="gallery-vlan-messages"
              messages={[{ field: "VLAN ID", message: "指定可能：1-4094" }]}
            />
          </DenseTable>
          <SectionHeader title="LAN（1列目を固定）" level={3} />
          <DenseTable
            label="1列目を固定した表の例"
            minWidth={1200}
            stickyFirstColumn
            columns={[
              { id: "port", header: "ポート" },
              { id: "ip", header: "IPアドレス" },
              { id: "mask", header: "ネットワーク" },
              { id: "vlan", header: "VLAN ID" },
              { id: "kind", header: "種別" },
              { id: "dhcp", header: "DHCP" },
              { id: "note", header: "備考" },
            ]}
          >
            {["LAN1", "LAN2", "LAN3"].map((port, i) => (
              <DenseRow key={port} subtle={i === 1}>
                <DenseRowHead>{port}</DenseRowHead>
                <DenseCell>
                  <CellInput
                    label={`${port} のIPアドレス`}
                    kind="ip"
                    value={`192.0.2.${i + 1}`}
                    onChange={() => {}}
                  />
                </DenseCell>
                <DenseCell>
                  <CellInput
                    label={`${port} のネットワーク`}
                    kind="network"
                    value="192.0.2.0/24"
                    onChange={() => {}}
                  />
                </DenseCell>
                <DenseCell>
                  <CellInput
                    label={`${port} のVLAN ID`}
                    kind="vlan"
                    value={String(100 + i)}
                    onChange={() => {}}
                  />
                </DenseCell>
                <DenseCell tone="body" nowrap>
                  通常
                </DenseCell>
                <DenseCell>
                  <Check
                    label={`${port} のDHCP`}
                    value={i === 0}
                    onChange={() => {}}
                  />
                </DenseCell>
                <DenseCell />
              </DenseRow>
            ))}
          </DenseTable>
        </Section>

        <Section
          title="表の指摘と幅"
          parts={["DenseRowMessages"]}
          use="機器設定の表で、入力欄に対するサーバーの指摘を出します。欄には CellInput・Pick の「invalid」で赤枠だけを付け、文は行の直下の DenseRowMessages に、表の幅いっぱいで折り返して出します。文の頭には欄の名前を「名前：文」の形で付けるので、messages には「field」（欄の名前）と「message」（文）の組を渡します（欄に結び付かない行の指摘は文字列のまま渡します）。同じ文は1回だけ出し、指摘が無ければ何も描きません。指摘ではなく注意（直さなくても保存・確認は進められるもの）は、messages の組に「tone」の「warn」を付けます。琥珀色の三角のアイコンで出し（読み上げには「注意：」が付く）、赤い丸の指摘と形でも見分けられます。注意には欄の赤枠（invalid）を付けず、文だけを出します。指摘でも注意でもない補足（読んでおくと分かりやすいが、直す必要のないこと。例：直接書いた範囲がどこに当たるか）は、「tone」の「note」を付けます。アイコンはなく、本文の淡い色と本文の太さで出るので、指摘と注意より目立ちません。補足は欄の赤枠を付けず、読み上げにも「注意：」を付けません。文が一覧を途中で切っているとき（「ほか2件を含む」）は、messages の組の「title」に全件の文を渡すと、その行のツールチップに出ます。指摘・注意・補足が並ぶときは、この順に並べます。入力の途中で指摘が出続けないよう、DenseRow と、その下の DenseRowMessages に同じ「group」（行の鍵。行の「inputId」など。LAG の組のように2行で1つの入力になるものは、2行に同じ値）を渡すと、フォーカスがその「group」の中にあるあいだは、欄の赤枠（invalid）と指摘・注意（補足は残ります）を出さず、フォーカスが「group」の外に出ると出ます（次の例。同じ「group」の行の間をフォーカスが移るあいだは出しません）。「group」を渡さない行は、これまでどおりすぐ出します。直前の行の下罫線は消えて、2行がひとつに見えます。表の「fit」は、表を中身の幅で止めて左に寄せ、見出しとセルを左寄せにします（既定は画面の幅いっぱいで中央寄せ）。動作（許可・拒否）を選ぶ Pick には、地の色を付ける「tone」があります（この節の最後の例）。選択（Pick）の幅は、既定では一番長い選択肢に合います。1つの列の選択を、右に別の欄を並べて「選択＋右の欄」の組にするとき（アクセスリストの送信元・宛先。右は直接入力のアドレスの入力欄、台帳の VLAN を選んだときはそのサブネット）は、Pick ではなく PickWithField を使い、右の欄を子として渡します。選択の幅は最小 11rem（選択と右の欄（18文字ぶん）の組を2つ並べても、1440px の画面で表が横にあふれない幅。短い文言（「20 来客無線」など）が収まる）で、セルに空きがあれば 20rem（「100 L3-CPE間の接続用」が読める幅）まで広がり、どの行も同じ幅・右の欄の左端も同じになります（右の欄が空の行（すべて・未指定）も、その場所を空けておきます）。長い名前は後ろが切れ、開いた一覧と、選んだ名前のツールチップには選択肢の文言がそのまま出ます。表に空きがあるときだけ広げたいので、組を入れた列の定義に「grow」を付けます。「grow」のある列を持つ表は枠の幅いっぱいになり、余った幅はその列だけが受け取ります（ほかの列は中身の幅のまま）。「grow」のない表は今までどおりです。サーバーが導いた値を入力欄と同じ形で見せるだけで直せないものは、CellInput の「readOnly」（淡い塗り・Tab の順に入らない）にします。並べ替え・削除のような文字のない操作は IconButton（arrow-up・arrow-down・trash）です。入力欄の幅は「kind」で決まり、入る文字数（text は名前の半角20文字、ip は15文字、interface・network は18文字、vlan は4桁、vrid は3桁）を1か所の表で持つので、画面は幅を指定しません。"
        >
          <SectionHeader
            title="指摘のある表（fit・赤枠だけ＋行の下の文）"
            level={3}
          />
          <DenseTable
            fit
            label="指摘のある表の例"
            columns={[
              { id: "name", header: "名前" },
              { id: "ip", header: "IPアドレス" },
              { id: "network", header: "ネットワーク" },
              { id: "vlan", header: "VLAN ID" },
              { id: "type", header: "種別" },
              { id: "note", header: "備考" },
            ]}
          >
            <DenseRow>
              <DenseRowHead>LAN1</DenseRowHead>
              <DenseCell>
                <CellInput
                  label="LAN1 のIPアドレス"
                  kind="ip"
                  value="192.0.2.1"
                  onChange={() => {}}
                />
              </DenseCell>
              <DenseCell>
                <CellInput
                  label="LAN1 のネットワーク"
                  kind="network"
                  value="192.0.2.0/24"
                  onChange={() => {}}
                />
              </DenseCell>
              <DenseCell>
                <CellInput
                  label="LAN1 のVLAN ID"
                  kind="vlan"
                  value="100"
                  onChange={() => {}}
                />
              </DenseCell>
              <DenseCell>
                <Pick
                  label="LAN1 の種別"
                  value="a"
                  onChange={() => {}}
                  options={[
                    ["a", "通常"],
                    ["b", "管理"],
                  ]}
                />
              </DenseCell>
              <DenseCell>
                <CellInput
                  label="LAN1 の備考"
                  value="本社側"
                  onChange={() => {}}
                />
              </DenseCell>
            </DenseRow>
            <DenseRow>
              <DenseRowHead>LAN2</DenseRowHead>
              <DenseCell>
                <CellInput
                  label="LAN2 のIPアドレス"
                  kind="ip"
                  value="192.0.2.300"
                  invalid
                  describedBy="gallery-lan2-messages"
                  onChange={() => {}}
                />
              </DenseCell>
              <DenseCell>
                <CellInput
                  label="LAN2 のネットワーク"
                  kind="network"
                  value="192.0.2.5/24"
                  invalid
                  describedBy="gallery-lan2-messages"
                  onChange={() => {}}
                />
              </DenseCell>
              <DenseCell>
                <CellInput
                  label="LAN2 のVLAN ID"
                  kind="vlan"
                  value="100"
                  invalid
                  describedBy="gallery-lan2-messages"
                  onChange={() => {}}
                />
              </DenseCell>
              <DenseCell>
                <Pick
                  label="LAN2 の種別"
                  value=""
                  invalid
                  describedBy="gallery-lan2-messages"
                  onChange={() => {}}
                  options={[
                    ["a", "通常"],
                    ["b", "管理"],
                  ]}
                />
              </DenseCell>
              <DenseCell>
                <CellInput label="LAN2 の備考" value="" onChange={() => {}} />
              </DenseCell>
            </DenseRow>
            <DenseRowMessages
              id="gallery-lan2-messages"
              messages={[
                { field: "IPアドレス", message: "形式を確認" },
                {
                  field: "ネットワーク",
                  message:
                    "ホストビットが立っています。ネットワークアドレス（192.0.2.0/24）で入力してください。",
                },
                { field: "IPアドレス", message: "形式を確認" },
                {
                  field: "VLAN ID",
                  message: "同じ拠点の LAN1 と重複しています",
                },
                { field: "種別", message: "選んでください" },
                "この行は LAN1 と同じネットワークを使っているため、どちらかを変更してください。同じ拠点の2つの LAN に同じネットワークは置けません。",
                {
                  field: "備考",
                  message: "前の行と同じ内容です。消してかまいません",
                  tone: "warn",
                },
                {
                  field: "ネットワーク 198.51.100.0/24",
                  message: "ほかの拠点「見本支店」のVLAN 10（業務）",
                  tone: "note",
                },
                {
                  field: "ネットワーク 192.168.0.0/16",
                  message:
                    "VLAN 10（業務）・VLAN 20（来客無線）・VLAN 30（サーバ）・VLAN 40・VLAN 50ほか2件を含む",
                  tone: "note",
                  title:
                    "VLAN 10（業務）・VLAN 20（来客無線）・VLAN 30（サーバ）・VLAN 40・VLAN 50・VLAN 60・VLAN 70を含む",
                },
              ]}
            />
            <DenseRow subtle>
              <DenseRowHead>LAN3</DenseRowHead>
              <DenseCell>
                <CellInput
                  label="LAN3 のIPアドレス"
                  kind="ip"
                  value="198.51.100.1"
                  onChange={() => {}}
                />
              </DenseCell>
              <DenseCell>
                <CellInput
                  label="LAN3 のネットワーク"
                  kind="network"
                  value="198.51.100.0/24"
                  onChange={() => {}}
                />
              </DenseCell>
              <DenseCell>
                <CellInput
                  label="LAN3 のVLAN ID"
                  kind="vlan"
                  value="4095"
                  invalid
                  describedBy="gallery-lan3-messages"
                  onChange={() => {}}
                />
              </DenseCell>
              <DenseCell tone="body" nowrap>
                通常
              </DenseCell>
              <DenseCell />
            </DenseRow>
            <DenseRowMessages
              subtle
              id="gallery-lan3-messages"
              messages={[{ field: "VLAN ID", message: "指定可能：1-4094" }]}
            />
          </DenseTable>

          <SectionHeader
            title="入力中の行は指摘を出さない（group）"
            level={3}
          />
          <DenseTable
            fit
            label="入力中の行の例"
            columns={[
              { id: "name", header: "名前" },
              { id: "vlan", header: "VLAN ID" },
            ]}
          >
            <DenseRow group="gallery-group-1">
              <DenseRowHead>行1</DenseRowHead>
              <DenseCell>
                <CellInput
                  label="行1 の名前"
                  value="行の中にフォーカスがあるあいだ、この行の赤枠と指摘・注意は出ません"
                  onChange={() => {}}
                />
              </DenseCell>
              <DenseCell>
                <CellInput
                  label="行1 のVLAN ID"
                  kind="vlan"
                  value="4095"
                  invalid
                  describedBy="gallery-group-1-messages"
                  onChange={() => {}}
                />
              </DenseCell>
            </DenseRow>
            <DenseRowMessages
              id="gallery-group-1-messages"
              group="gallery-group-1"
              messages={[
                { field: "VLAN ID", message: "指定可能：1-4094" },
                {
                  field: "名前",
                  message: "前の行と同じ内容です",
                  tone: "warn",
                },
                {
                  field: "VLAN ID",
                  message: "補足は入力中も出ます",
                  tone: "note",
                },
              ]}
            />
            <DenseRow group="gallery-group-2">
              <DenseRowHead>行2</DenseRowHead>
              <DenseCell>
                <CellInput label="行2 の名前" value="" onChange={() => {}} />
              </DenseCell>
              <DenseCell>
                <CellInput
                  label="行2 のVLAN ID"
                  kind="vlan"
                  value=""
                  invalid
                  describedBy="gallery-group-2-messages"
                  onChange={() => {}}
                />
              </DenseCell>
            </DenseRow>
            <DenseRowMessages
              id="gallery-group-2-messages"
              group="gallery-group-2"
              messages={[
                { field: "VLAN ID", message: "VLAN IDを入力してください" },
              ]}
            />
          </DenseTable>

          <SectionHeader title="入力の種類と幅（fit）" level={3} />
          <DenseTable
            fit
            label="入力の種類と幅の例"
            columns={[
              { id: "kind", header: "種類（kind）" },
              { id: "input", header: "入る最大の値" },
            ]}
          >
            <DenseRow>
              <DenseRowHead>名前（text・20文字）</DenseRowHead>
              <DenseCell>
                <CellInput
                  label="名前の例"
                  value="見本拠点（東京）第二ビル"
                  onChange={() => {}}
                />
              </DenseCell>
            </DenseRow>
            <DenseRow>
              <DenseRowHead>IPアドレス（ip・15文字）</DenseRowHead>
              <DenseCell>
                <CellInput
                  label="IPアドレスの例"
                  kind="ip"
                  value="255.255.255.255"
                  onChange={() => {}}
                />
              </DenseCell>
            </DenseRow>
            <DenseRow>
              <DenseRowHead>
                IP／プレフィックス長（interface・18文字）
              </DenseRowHead>
              <DenseCell>
                <CellInput
                  label="IP／プレフィックス長の例"
                  kind="interface"
                  value="255.255.255.255/32"
                  onChange={() => {}}
                />
              </DenseCell>
            </DenseRow>
            <DenseRow>
              <DenseRowHead>ネットワーク（network・18文字）</DenseRowHead>
              <DenseCell>
                <CellInput
                  label="ネットワークの例"
                  kind="network"
                  value="255.255.255.255/32"
                  onChange={() => {}}
                />
              </DenseCell>
            </DenseRow>
            <DenseRow>
              <DenseRowHead>VLAN ID（vlan・4桁）</DenseRowHead>
              <DenseCell>
                <CellInput
                  label="VLAN ID の例"
                  kind="vlan"
                  value="4094"
                  onChange={() => {}}
                />
              </DenseCell>
            </DenseRow>
            <DenseRow>
              <DenseRowHead>VRID（vrid・3桁）</DenseRowHead>
              <DenseCell>
                <CellInput
                  label="VRID の例"
                  kind="vrid"
                  value="255"
                  onChange={() => {}}
                />
              </DenseCell>
            </DenseRow>
          </DenseTable>

          <SectionHeader
            title="選択と右の欄を並べる（PickWithField・余った幅は選択が受け取る）"
            level={3}
          />
          <DenseTable
            fit
            label="選択と右の欄を並べる例"
            columns={[
              { id: "from", header: "送信元", grow: true },
              { id: "to", header: "宛先", grow: true },
              { id: "ops", header: "操作" },
            ]}
          >
            {[
              ["20 来客無線", "192.168.20.0/24", "支店 10 業務"],
              ["直接入力", "192.168.40.0/24", "any"],
              ["any", "", "直接入力"],
            ].map(([from, fromAddress, to], i) => (
              <DenseRow key={i}>
                {[
                  ["送信元", from, fromAddress],
                  ["宛先", to, i === 0 ? "192.168.110.0/24" : ""],
                ].map(([side, value, address]) => (
                  <DenseCell key={side} align="left">
                    <PickWithField
                      label={`例${i + 1} ${side}`}
                      value={value}
                      allowEmpty={false}
                      options={[
                        ["any", "any"],
                        ["20 来客無線", "20 来客無線"],
                        ["支店 10 業務", "支店 10 業務"],
                        ["100 L3-CPE間の接続用", "100 L3-CPE間の接続用"],
                        ["直接入力", "直接入力"],
                      ]}
                      onChange={() => {}}
                    >
                      {value === "直接入力" ? (
                        <CellInput
                          label={`例${i + 1} ${side}のアドレス`}
                          kind="network"
                          value={address}
                          onChange={() => {}}
                        />
                      ) : (
                        address && (
                          <CellInput
                            label={`例${i + 1} ${side}のサブネット`}
                            kind="network"
                            value={address}
                            readOnly
                            onChange={() => {}}
                          />
                        )
                      )}
                    </PickWithField>
                  </DenseCell>
                ))}
                <DenseCell>
                  <div className="flex">
                    <IconButton
                      label={`例${i + 1} を上へ`}
                      icon="arrow-up"
                      disabled={i === 0}
                    />
                    <IconButton
                      label={`例${i + 1} を下へ`}
                      icon="arrow-down"
                      disabled={i === 2}
                    />
                    <IconButton label={`例${i + 1} を削除`} icon="trash" />
                  </div>
                </DenseCell>
              </DenseRow>
            ))}
          </DenseTable>

          <SectionHeader
            title="動作の選択に地の色を付ける（Pick の「tone」）"
            level={3}
          />
          <SupportText>
            動作（許可・拒否）を選ぶ Pick
            には「tone」を付けます。「positive」は薄い緑の地・濃い緑の文字、「negative」は薄い赤の地・濃い赤の文字で、選んだ文字（許可・拒否）はそのままです。指摘の「invalid」は白い地に太い赤の枠で、地の色が付く
            tone
            とは別の見た目です（同時に付けると、地の色の上に太い赤の枠が出ます）。
          </SupportText>
          <DenseTable
            fit
            label="動作の選択の例"
            columns={[
              { id: "no", header: "No." },
              { id: "tone", header: "tone" },
              { id: "action", header: "動作" },
            ]}
          >
            {(
              [
                ["1", "positive", "permit", "positive", false],
                ["2", "negative", "deny", "negative", false],
                ["3", "なし（「tone」を付けない）", "permit", undefined, false],
                ["4", "「negative」と「invalid」", "deny", "negative", true],
              ] as const
            ).map(([no, label, value, tone, invalid]) => (
              <DenseRow key={no}>
                <DenseRowHead>{no}</DenseRowHead>
                <DenseCell align="left">{label}</DenseCell>
                <DenseCell>
                  <Pick
                    label={`動作の例${no}`}
                    value={value}
                    allowEmpty={false}
                    tone={tone}
                    invalid={invalid}
                    onChange={() => {}}
                    options={[
                      ["permit", "許可"],
                      ["deny", "拒否"],
                    ]}
                  />
                </DenseCell>
              </DenseRow>
            ))}
          </DenseTable>
        </Section>

        <Section
          title="設定の本文"
          parts={["CodeBlock"]}
          use="生成した Config や設計データの JSON のような、整形済みの長い文字列をそのまま見せます。等幅・折り返しなしで、横にあふれるときは枠の中をスクロールします（キーボードでも枠にフォーカスして動かせる）。「label」は枠の名前（読み上げ）で必須です。短い値や、読むだけの項目の組には DescriptionList を使い、編集する値には使いません。"
        >
          <CodeBlock label="設計データの例">
            {`{
  "site": "001",
  "model": "RT-A100",
  "deviceCount": 1,
  "note": "一行が長いときは折り返さず、枠の中を横にスクロールします。見本拠点 1 の補足を、ここでは長く書いておきます。"
}`}
          </CodeBlock>
        </Section>

        <Section
          title="物理構成の作図"
          parts={[
            "DiagramFrame",
            "DiagramDevice",
            "DiagramPort",
            "DiagramRouteError",
          ]}
          use="物理構成の作図の見た目です。DiagramFrame が作図の枠（React Flow はこの中に置く）、DiagramDevice が機器の箱、DiagramPort が箱の中のポート（使用中は塗り、光は破線。React Flow の Handle は DiagramPort の中身として渡す）、DiagramRouteError は配線できないときの印と理由（svg の中に描く）です。ポートを上段・下段・右端の列のどれに置くかは配線の向きで決まるので、呼び出し側が並べて渡します。この部品は @xyflow/react を読み込まず、箱の寸法は「diagramGeometry」（整列の見積もりも同じ値を読む）にあります。作図以外の画面には使いません（機器の一覧や接続の表は Table を使う）。この見本は React Flow を使わず、箱を並べただけです。"
        >
          <DiagramFrame describedBy="diagram-help">
            <div className="flex items-start gap-16 p-10">
              <DiagramDevice
                name="見本ルーター 1"
                model="RT-A100"
                selected
                columns={6}
                upper={[
                  <DiagramPort
                    key="1"
                    label="1"
                    used
                    title="ポート 1 · 銅線"
                  />,
                  <DiagramPort key="2" label="2" title="ポート 2 · 銅線" />,
                  <DiagramPort key="3" label="3" title="ポート 3 · 銅線" />,
                ]}
                lower={[
                  <DiagramPort key="4" label="4" title="ポート 4 · 銅線" />,
                  <DiagramPort key="5" label="5" title="ポート 5 · 銅線" />,
                  <DiagramPort key="6" label="6" fiber title="ポート 6 · 光" />,
                ]}
              />
              <DiagramDevice
                name="見本スイッチ 1"
                model="SW-B24"
                columns={4}
                upper={[
                  <DiagramPort
                    key="1"
                    label="1"
                    used
                    fiber
                    title="ポート 1 · 光"
                  />,
                  <DiagramPort key="2" label="2" title="ポート 2 · 銅線" />,
                  <DiagramPort key="3" label="3" title="ポート 3 · 銅線" />,
                  <DiagramPort key="4" label="4" title="ポート 4 · 銅線" />,
                ]}
                column={[
                  <DiagramPort key="s1" label="S1" title="スロット 1" />,
                  <DiagramPort key="s2" label="S2" title="スロット 2" />,
                ]}
              />
            </div>
            <svg
              aria-hidden="true"
              width="320"
              height="64"
              className="absolute top-40 left-10"
            >
              <DiagramRouteError
                x={16}
                y={40}
                message="配線の経路が見つかりません"
              />
            </svg>
          </DiagramFrame>
          <SupportText>
            <span id="diagram-help">
              機器の箱を並べた見本です（左は選択中、下の印は配線できないとき）。
            </span>
          </SupportText>
        </Section>

        <Section
          title="論理接続図"
          parts={["LadderDiagram"]}
          use="拠点のルーティングする機器（縦の線）と、台帳の VLAN（横の帯）の交点に、その機器が持つ IP を点と文字で描くはしご図です。どの機器がどのセグメントに IP を持つかを一目で見るときに使います。受け取るのは導いた結果（「rails」「bands」「taps」）だけで、IP の求め方や食い違いの判定は呼び出し側（サーバー）が行い、この部品は検証しません。帯の「tone」は、「normal」が通常、「warn」が注意させたい帯（琥珀色。理由を「note」に書く）、「l2only」がサブネットのない L2 だけの帯（破線）です。「top」は上の破線の楕円（WAN など対象外のもの。最初の縦の線につなぐ）、「footer」は下の一覧（静的経路など。見出しは「footerLabel」）です。行の高さと縦の線の間隔は一定で、帯が増えれば縦に、機器が増えれば横に伸び、横は枠の中でスクロールします。絵は読み上げに出さず、同じ内容の表（読み上げ専用）を部品が併せて持ちます。React Flow は使いません。物理構成の配線の作図には Diagram の部品を、機器や接続の一覧には Table を使います。"
        >
          <LadderDiagram
            label="論理接続図の例"
            rails={ladderRails}
            bands={ladderBands}
            top={{ label: "WAN（対象外）" }}
            footer={ladderFooter}
            footerLabel="静的経路"
          />
          <SupportText>
            帯が多く縦の線が3本の例です（20本の帯。枠の中を横にスクロールできます）。
          </SupportText>
          <LadderDiagram
            label="帯の多い論理接続図の例"
            rails={ladderManyRails}
            bands={ladderManyBands}
            top={{ label: "WAN（対象外）" }}
          />
        </Section>

        <Section
          title="メニューと浮き枠"
          parts={["Menu", "Popover"]}
          use="Menu は行の末尾の「…」から出す操作の一覧、Popover はボタンの近くに出す小さな枠です。画面を止めて答えを求めるときは、ダイアログを使います。どちらも最前面に出るので、表やモーダルの枠で切れません。"
        >
          <div className="flex flex-wrap items-start gap-6">
            <div className="relative">
              <Button ref={anchor} onClick={() => setPopover((v) => !v)}>
                浮き枠を開く
              </Button>
              {popover && (
                <Popover
                  label="浮き枠の例"
                  anchor={anchor}
                  onClose={() => setPopover(false)}
                >
                  <Field label="メモ">
                    {(f) => <Input id={f.id} size="sm" defaultValue="" />}
                  </Field>
                </Popover>
              )}
            </div>
            {/* The menu opens to the left of its button, as it does at the end of a table row */}
            <div className="ml-auto">
              <Menu
                label="行の操作"
                defaultOpen={opened === "menu"}
                items={[
                  { label: "申込" },
                  { label: "補足" },
                  { label: "物理構成を開く", href: "#physical" },
                  { label: "使えない項目", disabled: true },
                  { label: "削除", danger: true },
                ]}
              />
            </div>
          </div>
          {/* Two rows only: the menu below is taller than the table, and is still not cut off */}
          <Table caption="行が2件だけの表の例" minWidth={480}>
            <colgroup>
              <col className="w-32" />
              <col />
              <col className="w-20" />
            </colgroup>
            <THead>
              <Th>拠点番号</Th>
              <Th>拠点名</Th>
              <Th>
                <span className="sr-only">その他の操作</span>
              </Th>
            </THead>
            <tbody>
              {rows.slice(0, 2).map((r, i) => (
                <Tr key={r.number}>
                  <RowHead nowrap>{r.number}</RowHead>
                  <Td truncate>{r.name}</Td>
                  <Td align="right">
                    <Menu
                      label={`${r.name}のその他の操作`}
                      defaultOpen={opened === "table-menu" && i === 1}
                      items={[
                        { label: "申込" },
                        { label: "補足" },
                        { label: "テンプレートにする" },
                        { label: "削除", danger: true },
                      ]}
                    />
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </Section>

        <Section
          title="ダイアログ"
          parts={["Modal", "ConfirmDialog"]}
          use="Modal は背後の操作を止めて入力を求める窓で、閉じても何も送りません。幅は「sm」（確認）・「md」（入力）・「lg」（2列の入力やタブのある窓）から選びます。ConfirmDialog は取り消せない操作の前の確認に使い、入力を求めるときは Modal を使います。確定の前に入力した内容（借りる人・期間など）を見せるときは、ConfirmDialog の子に DescriptionList を入れます（message の下に出る。ボタンの並びと Esc の答えは変わらない）。Modal と DescriptionList で組み直さず、確認のボタンは ConfirmDialog に任せます。"
        >
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={() => setModal(true)}>モーダルを開く</Button>
            <Button onClick={() => setModalLg(true)}>
              大きいモーダルを開く
            </Button>
            <Button onClick={() => setConfirm(true)}>確認を開く</Button>
            <Button onClick={() => setConfirmDetail(true)}>
              内容つきの確認を開く
            </Button>
          </div>
        </Section>

        <Section
          title="一覧の表"
          narrow="狭い画面（幅 768px 未満。スマホ）では、列の少ない表に「stack」を付けると、行が縦に積まれて横にスクロールしなくなります（見出しの行は読み上げ専用になり、各行のセルが下へ並ぶ）。各 Td の「label」に列の名前を書くと値の前に出ます（RowHead には書かない。行の見出しなので、積んだ行の先頭にそのまま出る）。選んだ行（Tr の「selected」）でも、列の名前は読める濃さのまま出ます。「stack」の表は、「table・row・columnheader・rowheader・cell」の「role」を部品が付けます。幅 768px 以上は「stack」なしと同じ表で、読み上げも変わりません。列が多くて横にスクロールさせたい表（この節の上の表）には「stack」を付けません。上の表は「resizable」付きで、Azure ポータルの一覧のように列を左から詰め、見出しの右端をドラッグすると列の幅が変わります（幅を書いていない列は 16rem。余った幅は右端の空白になり、見出しの帯と行のハイライトは右端まで届きます）。下の表は「fit」付きで、各列が中身の幅（見出しと一番長いセルの幅）になって左から詰まり、余った幅は同じく右端の空白になります。列の幅は書かず、幅を決めたい列だけ colgroup に書きます。中身が枠より広いときは枠の幅に収め、長い語はセルの中で折り返します。"
          parts={["Table", "THead", "Th", "Tr", "RowHead", "Td", "TextLink"]}
          use="1行1件の一覧用の表で、行は56pxです。入力する表には使わず、機器設定の表（DenseTable）を使います。名前のセルから詳細へ行くリンクは TextLink（下線つき・余白なしで、見出しと左がそろう。ButtonLink の「ghost」で代用しない。本文の中のリンクにも使う）で、ボタンに見せる移動は ButtonLink です。表を Card に入れるときは、Card に「flush」を付けます（余白は付けない）。内容が角丸に沿って切られ、THead の帯が角からはみ出さず、枠線が二重になりません。Card に余白を付けて表を入れると、帯が角丸の内側で浮いて見えます。見出しや操作を表の上に置くときは、CardHead か、Card の中の別の行に置きます。"
        >
          <Table caption="見本拠点の一覧" minWidth={720} resizable>
            <colgroup>
              <col className="w-32" />
              <col />
              <col className="w-32" />
              <col className="w-28" />
            </colgroup>
            <THead>
              <Th>拠点番号</Th>
              <Th>拠点名</Th>
              <Th>種別</Th>
              <Th numeric>機器数</Th>
            </THead>
            <tbody>
              {rows.map((r, i) => (
                <Tr key={r.number} selected={i === 2}>
                  <RowHead nowrap>{r.number}</RowHead>
                  <Td truncate>
                    <TextLink href={`#site-${r.number}`}>{r.name}</TextLink>
                  </Td>
                  <Td nowrap>{r.kind}</Td>
                  <Td numeric>{r.devices}</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
          <SectionHeader title="Card に入れた表" level={3} />
          <Card label="Card に入れた表の例" flush>
            <Table caption="Card に入れた表" minWidth={480} stack>
              <colgroup>
                <col className="w-32" />
                <col />
                <col className="w-28" />
              </colgroup>
              <THead>
                <Th>拠点番号</Th>
                <Th>拠点名</Th>
                <Th numeric>機器数</Th>
              </THead>
              <tbody>
                {rows.slice(0, 3).map((r, i) => (
                  <Tr key={r.number} selected={i === 1}>
                    <RowHead nowrap>{r.number}</RowHead>
                    <Td truncate label="拠点名">
                      <TextLink href={`#card-${r.number}`}>
                        {r.number === "001"
                          ? "ノートPC（軽量）"
                          : r.number === "003"
                            ? "見本拠点 3（名前が長く、1 行に入らないときは末尾を「…」で切る例）"
                            : r.name}
                      </TextLink>
                    </Td>
                    <Td numeric label="機器数">
                      {r.devices}
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          </Card>
          {/* A box of whole pixels, as the one below: the sections below move by whole pixels only. */}
          <div className="flex h-96 flex-col gap-3 md:h-56">
            <SectionHeader title="中身で列の幅を決める表（fit）" level={3} />
            <Card label="中身で列の幅を決める表の例" flush>
              <Table caption="中身で列の幅を決める表" stack fit>
                <THead>
                  <Th>拠点番号</Th>
                  <Th>拠点名</Th>
                  <Th>種別</Th>
                  <Th numeric>機器数</Th>
                </THead>
                <tbody>
                  {rows.slice(0, 2).map((r) => (
                    <Tr key={r.number}>
                      <RowHead nowrap>{r.number}</RowHead>
                      <Td nowrap label="拠点名">
                        <TextLink href={`#fit-${r.number}`}>{r.name}</TextLink>
                      </Td>
                      <Td nowrap label="種別">
                        {r.kind}
                      </Td>
                      <Td numeric label="機器数">
                        {r.devices}
                      </Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </Card>
          </div>
          {/* A box of whole pixels, as the one above. */}
          <div className="flex h-128 flex-col gap-3 md:h-64">
            <SectionHeader
              title="余りを1つの列が受け取る表（fit と Th の grow）"
              level={3}
            />
            <SupportText>
              表を枠の幅いっぱいに広げるときは、余りを受け取る列の Th
              に「grow」を付けます（機器設定の表の列の「grow」と同じ意味）。ほかの列は中身の幅のままで、右端の空白は出ません。
            </SupportText>
            <Card label="余りを1つの列が受け取る表の例" flush>
              <Table caption="余りを1つの列が受け取る表" stack fit>
                <THead>
                  <Th>拠点番号</Th>
                  <Th grow>拠点名</Th>
                  <Th>種別</Th>
                  <Th numeric>機器数</Th>
                </THead>
                <tbody>
                  {rows.slice(0, 2).map((r) => (
                    <Tr key={r.number}>
                      <RowHead nowrap>{r.number}</RowHead>
                      <Td nowrap label="拠点名">
                        <TextLink href={`#grow-${r.number}`}>{r.name}</TextLink>
                      </Td>
                      <Td nowrap label="種別">
                        {r.kind}
                      </Td>
                      <Td numeric label="機器数">
                        {r.devices}
                      </Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </Card>
          </div>
          {/* A box of whole pixels: the sections below move by whole pixels only, and their baseline
              images stay as they are. */}
          <div className="flex h-60 flex-col gap-3">
            <SectionHeader title="途中で切れない長い語" level={3} />
            <Card label="長い語を折り返す表の例" flush>
              <Table caption="長い語を折り返す表" minWidth={480} stack>
                <colgroup>
                  <col className="w-48" />
                  <col />
                </colgroup>
                <THead>
                  <Th>用語</Th>
                  <Th>説明</Th>
                </THead>
                <tbody>
                  <Tr>
                    <RowHead>NetworkAutomationWithPythonAndAnsible</RowHead>
                    <Td label="説明">
                      nowrap も truncate
                      も付けないセルは、空白のない長い語も列の幅で折り返します。
                    </Td>
                  </Tr>
                </tbody>
              </Table>
            </Card>
          </div>
        </Section>

        <Section
          title="進み具合"
          parts={["Meter"]}
          use="全体のうちどれだけか（進み具合・正答率）を棒で見せます。名前は左、値は右に文字で必ず書き（「86 / 3941問」のように数で書くときは「valueText」）、棒の色（「tone」）は文字に添えるだけです。まだ測るものが無いとき（未回答）は「value」を「null」にして、理由を「valueText」に書きます（棒は空のまま）。分野ごとの正答率のように並べるときは、画面で「ul」に入れて縦に並べます。操作の結果や状態の一言には使わず、Pill・StatusLine を使います。"
        >
          <div className="grid grid-cols-2 gap-x-8 gap-y-5">
            <Meter
              label="解いた問題"
              value={86}
              max={3941}
              valueText="86 / 3941問"
            />
            <Meter label="正答率" value={48} tone="warn" />
            <Meter label="合格の目安" value={82} tone="ok" />
            <Meter label="残り時間" value={12} tone="error" />
          </div>
          <ul className="flex list-none flex-col gap-4 p-0">
            <li>
              <Meter
                label="D1_Architecture"
                value={33}
                valueText="33%（1 / 3問）"
                tone="warn"
              />
            </li>
            <li>
              <Meter
                label="D2_Virtualization"
                value={null}
                valueText="未回答"
              />
            </li>
            <li>
              <Meter
                label="D5_Security"
                value={100}
                valueText="100%（1 / 1問）"
                tone="ok"
              />
            </li>
            <li>
              <Meter
                label="D6_Network（破線は合格の目安 70%）"
                value={64}
                valueText="64%（16 / 25問）"
                tone="warn"
                target={70}
              />
            </li>
          </ul>
        </Section>

        <Section
          title="推移"
          parts={["TrendLine"]}
          use="値が日を追ってどう動いたか（累積の正答率など）を、小さな線で見せます。Meter と同じく、名前は左、今の値は右に文字で書き、線は文字に添えるだけです。線（「series」）はいくつでも重ねられ、まだ値の無い日は「null」で線が切れます。「target」は合格の目安のような値に破線を横に引きます。並べて高さを比べるときは、全部に同じ「min」（下端）と「max」（上端）を渡します。線の意味は Legend（同じ「accent」「ink」「muted」）で添えます。分野ごとに並べるときは、画面の格子に入れます。範囲の木のように行に段がある表は、RowHead の「level」で字下げし、「expanded」「onToggle」で下の行を開け閉めします（閉じた行の下は画面が描きません）。"
          narrow="狭い画面でも線は枠の幅いっぱいに伸び、高さは変わりません。木の表は、ほかの表と同じく行ごとの塊になり、字下げはそのまま残ります。"
        >
          <div className="grid grid-cols-2 gap-x-8 gap-y-5 max-md:grid-cols-1">
            <TrendLine
              label="D1 Architecture"
              valueText="74%・二周目 80%"
              target={70}
              min={50}
              max={90}
              series={[
                {
                  label: "一周目",
                  tone: "accent",
                  values: [null, null, 60, 64, 70, 72, 74],
                },
                {
                  label: "二周目",
                  tone: "ink",
                  values: [null, null, null, null, null, 78, 80],
                },
              ]}
            />
            <TrendLine
              label="D2 Operations"
              valueText="まだ数えるほど解いていません"
              target={70}
              min={50}
              max={90}
              series={[
                {
                  label: "一周目",
                  tone: "accent",
                  values: [null, null, null, null, null, null, 55],
                },
              ]}
            />
          </div>
          <Legend
            items={[
              { label: "一周目", tone: "accent" },
              { label: "二周目", tone: "ink" },
            ]}
          />
          <TreeTableSample />
        </Section>

        <Section
          title="本文"
          parts={["Prose"]}
          use="記事や解説のような、読むための長い文を組みます。画面は Markdown を描いた要素（または消毒した HTML）を中に入れるだけで、見出し・段落・箇条書き・コード・引用・リンク・表の見た目は部品が持ちます。1行の長さは読みやすい幅（最大720px）に抑えます。設定の本文のような整形済みの長い文字列は CodeBlock、1行の補足は SupportText を使います。"
        >
          <Prose>
            <h2>タイポスクワッティング</h2>
            <p>
              利用者が打ち間違えた<strong>ドメイン名</strong>
              の通信を受け取るために、似た名前を先に登録しておく手口です。たとえば
              <code>googel.com</code> や <a href="#prose">google.edu</a>{" "}
              のような名前が使われます。
            </p>
            <ul>
              <li>綴りの間違い（googel.com）</li>
              <li>打ち間違い（gooogle.com）</li>
              <li>トップレベルドメインの違い（google.edu）</li>
            </ul>
            <blockquote>
              予測できる変形を押さえておくと、正規の通信の一部を横取りできます。
            </blockquote>
            <h3>対策</h3>
            <table>
              <thead>
                <tr>
                  <th>手口</th>
                  <th>対策</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>打ち間違い</td>
                  <td>似たドメインを先に登録する</td>
                </tr>
                <tr>
                  <td>クリックジャッキング</td>
                  <td>フレームでの表示を禁じる</td>
                </tr>
              </tbody>
            </table>
          </Prose>
          {/* h-32 (128px) holds up to four lines at any width: with a whole number of px added, the sections
              below stay where they were, to the pixel (their baseline images do not change). */}
          <div className="h-32">
            <Prose width="full">
              <p>
                幅の指定（width）を「幅いっぱい」にした本文：親の幅いっぱいに広がります。問題文のように、同じ枠で選択肢のような幅いっぱいの物と並べるときに使います。
              </p>
            </Prose>
          </div>
        </Section>

        <AnswerSamples />

        <Section
          title="試験会場の画面"
          parts={["ExamStage"]}
          use="試験会場のモニターに似せた問題の画面で、Page の代わりに「pane」を「false」にした Shell に入れます。上の濃い帯の左に試験の名前（画面の見出し）、右に「meta」（残り時間・問題の番号）と「menu」（Menu の「icon」を「menu」にした ☰。中断などの操作）、その下に細い色の帯、白い本文（カードの枠なし。上に「heading」で問題の番号）、下の濃い帯の右端に「footer」（答える・次へのボタン）が並びます。「ratio」はモニターの比率（4:3・16:9）です。4:3 は高さいっぱいを使い、幅は高さの 4/3 まで（1 行が 4:3 のモニターと同じ長さ。窓がそれより狭ければ幅いっぱい、モニターの外は暗い面）。16:9 は窓いっぱいです（机の窓はほぼ 16:9 で、少し横長でも細い帯が残るだけなので）。中の ChoiceList は、会場の画面と同じく小さな丸（複数選ぶ問題は四角）・記号・文だけの行になり、枠とキーの印を出しません。解答後は、正解の選択肢の印が緑の四角のチェック、選んだ不正解の印が赤のバツになり、行の色（正解は緑・不正解は赤）はそのまま、行の下の「正解（あなたの解答）」などの文は読み上げだけに残します（?shell=stage&revealed で見られます）。画面は useInExamStage で、会場の画面にない物（分野の札など）を外せます。「marks」に問題ごとに変わる値（問題の ID など）を渡すと、細い帯が会場と同じ道具の帯になり、本文の文字をドラッグで選んで「ハイライト」「取り消し線」を押すと印が付きます（同じ所でもう一度押すと外れる。選択肢の文字をなぞっても、その選択肢は選ばれない）。「strikeChoices」も渡すと、選択肢の行の左に取り消し線のアイコン（読み上げは「A を消す」）が付き、押すとその選択肢の文の全体に取り消し線が付きます（もう一度押すと外れる。選んだ選択肢は変わらない。印と onMarks は、文を選んで「取り消し線」を押したときと同じ。会場の画面には無い、学習者が自分で付ける補助です。?shell=stage&strikes で見られます）。文字を選ばずに道具を押すと、その道具が押されたまま（濃い地に白い線）になり、マウスで文字をドラッグして離すたびにその印が付きます（印の付き方は押したときと同じ）。もう一度押す・もう片方を押す・Esc・問題が変わると元に戻ります。指（iPad など）で選んだ文字は、今までどおり選んでから道具を押します。印は文字の上に重ねて描くだけで保存せず、「marks」が変わると消えます。全体は ?shell=stage（16:9 は &ratio=16:9）で見られます。"
          narrow="狭い画面（幅 768px 未満。スマホ）には練習するモニターがないので、使いません。画面はスマホでは Page を出します。"
        >
          <TextLink href="?shell=stage">試験会場の画面（4:3）を開く</TextLink>
          <TextLink href="?shell=stage&ratio=16:9">
            試験会場の画面（16:9）を開く
          </TextLink>
        </Section>

        <Section
          title="数字と内訳"
          parts={["Stat", "StatGroup", "StatUnit", "SplitMeter", "Legend"]}
          use="学習の記録のような、大事な数字を並べて見せます。Stat は名前（小さい）・値（大きい数字）・単位・補足（「note」）を持ち、値の下に SplitMeter などを置けます。「variant」は、画面の要の数字を箱に入れて並べる「tile」と、箱の中や表の上で控えめに並べる「plain」です。並べるときは StatGroup（「columns」は 2〜4。狭い画面では1列）に入れます。単位が2つある値（48時間12分）は「value」に StatUnit を挟んで渡し、「unit」は書きません。SplitMeter は1本の棒を区間に分けて積み（正解と不正解など）、文字は出さないので、数字の下や表のセルに置き、区間の意味は Legend で添えます。名前（「label」）は読み上げのためで必須です。全体のうちどれだけかを1つだけ見せるときは Meter を使います。数字の横の状態は Tag の「ok」「warn」「error」です。"
        >
          <StatGroup columns={3}>
            <Stat label="解いた問題" value="1,284" unit="問" note="今週 +96問">
              <SplitMeter
                segments={[
                  { value: 924, tone: "accent" },
                  { value: 360, tone: "muted" },
                ]}
                max={1284}
                label="解いた問題の内訳"
                valueText="正解 924問・不正解 360問"
              />
            </Stat>
            <Stat
              label="学習時間"
              value={
                <>
                  48
                  <StatUnit>時間</StatUnit>
                  12
                  <StatUnit>分</StatUnit>
                </>
              }
              note="1日平均 1時間36分"
            />
            <Stat
              label="正答率"
              value="72"
              unit="%"
              note={<Tag tone="ok">合格圏</Tag>}
            />
          </StatGroup>
          <Legend
            items={[
              { label: "正解", tone: "accent" },
              { label: "不正解", tone: "muted" },
            ]}
          />
          <StatGroup columns={4}>
            <Stat variant="plain" label="今日" value="32" unit="問" />
            <Stat variant="plain" label="今週" value="96" unit="問" />
            <Stat
              variant="plain"
              label="直近の模試"
              value="64"
              unit="%"
              note={<Tag tone="warn">あと少し</Tag>}
            />
            <Stat
              variant="plain"
              label="苦手な分野"
              value="3"
              unit="分野"
              note={<Tag tone="error">要復習</Tag>}
            />
          </StatGroup>
          <div className="grid grid-cols-2 gap-x-8 gap-y-3">
            <SplitMeter
              segments={[
                { value: 30, tone: "accent" },
                { value: 10, tone: "muted" },
              ]}
              max={60}
              label="D1_Architecture の内訳"
              valueText="正解 30問・不正解 10問・未回答 20問"
            />
            <SplitMeter
              segments={[{ value: 0, tone: "accent" }]}
              max={0}
              label="D2_Virtualization の内訳"
              valueText="まだ問題がありません"
            />
          </div>
        </Section>

        {modal && (
          <Modal
            title="拠点を追加"
            description="STEP1 の申込として送ります。"
            busy={busy}
            onClose={() => setModal(false)}
            footer={
              <>
                <Button onClick={() => setModal(false)}>閉じる</Button>
                <Button variant="primary" onClick={() => setModal(false)}>
                  申し込む
                </Button>
              </>
            }
          >
            <Field label="拠点名" required>
              {(f) => <Input id={f.id} defaultValue="" />}
            </Field>
            <Notice tone="warn" title="閉じても入力は消えません">
              閉じる操作では何も送りません。
            </Notice>
          </Modal>
        )}
        {modalLg && (
          <Modal
            size="lg"
            title="拠点を追加（lg）"
            description="2列に並べた入力の例です。"
            onClose={() => setModalLg(false)}
            footer={
              <>
                <Button onClick={() => setModalLg(false)}>閉じる</Button>
                <Button variant="primary" onClick={() => setModalLg(false)}>
                  申し込む
                </Button>
              </>
            }
          >
            <FieldGrid>
              <Field label="拠点番号" required>
                {(f) => <Input id={f.id} defaultValue="" />}
              </Field>
              <Field label="拠点名" required>
                {(f) => <Input id={f.id} defaultValue="" />}
              </Field>
              <Field label="種別">
                {(f) => (
                  <Select id={f.id} defaultValue="a">
                    <option value="a">通常拠点</option>
                    <option value="b">センター拠点</option>
                  </Select>
                )}
              </Field>
              {/* A menu opened inside a modal: Esc closes only the menu, the next Esc closes the modal */}
              <Field label="エリア">
                {(f) => (
                  <div className="flex items-center gap-2">
                    <Input id={f.id} defaultValue="" />
                    <Menu
                      label="エリアの操作"
                      items={[
                        { label: "前の拠点からコピー" },
                        { label: "入力を消す" },
                      ]}
                    />
                  </div>
                )}
              </Field>
              <Field label="ルーターの台数" inline>
                {(f) => <NumberInput id={f.id} size="md" defaultValue="1" />}
              </Field>
              <Field label="スイッチの台数" inline>
                {(f) => <NumberInput id={f.id} size="md" defaultValue="2" />}
              </Field>
            </FieldGrid>
          </Modal>
        )}
        {confirm && (
          <ConfirmDialog
            q={{
              title: "接続を削除する前の確認",
              message: "削除すると元に戻せません。",
              confirm: "接続を削除する",
              third: "このまま進む",
              danger: true,
            }}
            onAnswer={() => setConfirm(false)}
          />
        )}
        {confirmDetail && (
          <ConfirmDialog
            q={{
              title: "貸し出し前の確認",
              message: "次の内容で貸し出します。",
              confirm: "貸し出す",
            }}
            onAnswer={() => setConfirmDetail(false)}
          >
            <DescriptionList
              items={[
                { term: "借りる人", value: "見本 太郎" },
                { term: "備品", value: "ノートPC（軽量）" },
                { term: "期間", value: "10月19日 〜 10月26日" },
                { term: "受け渡し", value: "総務の窓口" },
              ]}
            />
          </ConfirmDialog>
        )}
      </Page>
    </Shell>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>{stage ? <StageGallery /> : <Gallery />}</StrictMode>,
);
