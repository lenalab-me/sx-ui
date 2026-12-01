# sx-ui（`@sx/ui`）

持ち主（lenalab-me）のアプリの画面を同じ見た目で組むための共通部品（React 19＋Tailwind v4）と、それを使うアプリの画面ファイルを検査する道具。npm のレジストリには出さず、版ごとの tarball をアプリの `vendor/` に入れて使う。アプリでの入れ方は下の「[アプリでの使い方](#アプリでの使い方)」、版の出し方は「[版を出す](#版を出す)」に書いてある。全部品を全状態で並べた見本ページ（`gallery/`）が部品の台帳を兼ねる。

## やりたいこと → 部品

どの部品を使うか迷ったら、まずこの表を引く。使い分けの詳しい文（いつ使う・いつ使わない）は見本ページの各節の `use` が正で、ここには写さない。

| やりたいこと                                         | 部品                                                                                                                                              |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| 画面の枠（左ペイン・見出し・現在位置）               | `Shell`・`Page`・`PageTitle`・`Crumbs`                                                                                                            |
| 白い面を作る                                         | `Card`（表を縁まで入れるときは `flush`、上端にタブを置くときは `CardHead`）                                                                       |
| 状態で絞り込む・同じ画面で表示を切り替える           | `Tabs`（絞り込みは `variant="pill"`、`TabPanel` と組む）                                                                                          |
| 工程を前後に移る                                     | `Stepper`（工程以外には使わない）                                                                                                                 |
| 入力欄（ラベル・補足・エラーつき）                   | `Field`（横に並べるときは `FieldGrid`。変わる案内は `SupportText live`）                                                                          |
| 読むだけの値（直せない項目）                         | `DescriptionList`                                                                                                                                 |
| 画面の中に残す注意・結果・エラー                     | `Notice`（出た瞬間に読み上げるなら `live`）                                                                                                       |
| 操作の結果を一行だけ伝える                           | `StatusLine`（`Page` の `status`）                                                                                                                |
| 状態を示す小さな表示                                 | `Pill`・`Tag`・`SaveStatus`                                                                                                                       |
| 全体のうちどれだけか（進み具合・正答率）             | `Meter`（並べるときは画面で `ul` に入れる）                                                                                                       |
| 大事な数字を並べる（件数・時間・率）                 | `Stat`・`StatGroup`（単位が2つなら `StatUnit`）                                                                                                   |
| 1本の棒を内訳（正解・不正解など）に分ける            | `SplitMeter`（文字を出さない。意味は `Legend` で添える）                                                                                          |
| 記事・解説のような読むための長い文                   | `Prose`（中に Markdown を描いた要素を入れる。選択肢のように幅いっぱいの物と並べるときは `width="full"`）                                          |
| 試験の解答欄（選択肢から選ぶ・組み合わせ・並べ替え） | `ChoiceList`（組み合わせは `MatchList`、並べ替えは `OrderList`＋`OptionIndex`。印・案内・正誤の文は `ChoiceMark`・`AnswerHint`・`AnswerVerdict`） |
| 一覧の表（1行1件）                                   | `Table`・`THead`・`Th`・`Tr`・`RowHead`・`Td`                                                                                                     |
| 表のセルから詳細へ行くリンク・本文の中のリンク       | `TextLink`（ボタンに見せる移動は `ButtonLink`）                                                                                                   |
| 入力する表（機器設定）                               | `DenseTable`・`DenseRow`・`CellInput`・`Pick`                                                                                                     |
| 行の末尾の「…」の操作の一覧                          | `Menu`                                                                                                                                            |
| ボタンの近くに出す小さな枠                           | `Popover`                                                                                                                                         |
| 入力を求める窓                                       | `Modal`                                                                                                                                           |
| 取り消せない操作の前の確認                           | `ConfirmDialog`                                                                                                                                   |
| 入力内容を確定の前に見せる確認                       | `ConfirmDialog` の子に `DescriptionList`                                                                                                          |
| 開閉する見出し                                       | `Disclosure`                                                                                                                                      |
| 生成した Config・JSON を見せる                       | `CodeBlock`                                                                                                                                       |
| 物理構成の作図                                       | `DiagramFrame`・`DiagramDevice`・`DiagramPort`                                                                                                    |
| 論理接続図（L3 の見取り図）                          | `LadderDiagram`                                                                                                                                   |
| 空の状態の案内                                       | `EmptyState`                                                                                                                                      |
| 文字のない操作（ダウンロード・削除など）             | `IconButton`（名前が必須）                                                                                                                        |

## アプリでの使い方

- **入れ方**：版ごとの tarball（`npm run release` で作る `sx-ui-<版>.tgz`）をアプリの `vendor/` に置き、`"@sx/ui": "file:vendor/sx-ui-<版>.tgz"` で入れる。レジストリも認証も要らず、Docker のビルドでもそのまま入る。peer は `react`・`react-dom` 19 と `tailwindcss` 4（Vite なら `@tailwindcss/vite` も）。アイコン（`lucide-react`）とフォントは部品が持つので、アプリは入れない。
- **CSS**：アプリの CSS の入口を1つ作り、部品の CSS を読んで画面のファイルを走査させる（部品の CSS が走査するのは部品と見本ページだけ）。
  ```css
  @import "@sx/ui/styles.css";
  @source "./";
  ```
- **Vite**：`vite.config.mjs` に部品のプラグインを足す（`import { sxUi } from "@sx/ui/vite";`、`plugins: [tailwindcss(), sxUi()]`）。部品は TSX のソースのまま node_modules に入り、Vite の esbuild は node_modules の中の tsconfig を読まないので、プラグインが JSX を automatic runtime にし、見本ページ用に React を事前の束ねに入れる。足さないと画面が白くなる（`React is not defined`）。
- **TypeScript**：部品は TS のソースのまま配り、Vite が変換する（ビルドの手順は無い）。アプリの tsconfig は `jsx: "react-jsx"`・`moduleResolution: "bundler"`・`allowImportingTsExtensions: true`。
- **入口**：アプリが読めるのは `@sx/ui`（部品）・`@sx/ui/styles.css`（CSS）・`@sx/ui/check`（検査の道具。テストだけが読む）・`@sx/ui/audit`（画面の監査。e2e だけが読む）・`@sx/ui/vite`（Vite のプラグイン。`vite.config.mjs` だけが読む）の5つだけで、`@sx/ui/src/...` のような深い import はしない。
- **狭い画面（スマホ）**：部品は幅 `md`（768px）未満で狭い画面の形になり、`md` 以上は今のままの見た目（`max-md:` で書くか、`md:` で元の値に戻す）。画面ファイルも、配置のクラスなら `md:`・`max-md:`（と `sm:`・`lg:`・`max-sm:`・`max-lg:`）を付けて書ける（`allowedLayout` はこの接頭辞を外してから当てる）。狭い画面向けの枠は `Shell`（左ペインが上端の帯と引き出しになる）・`Page`・`PageTitle`・`CardHead`・`Table` の `stack`・`FieldGrid`（1列）・`Stepper`（縦）・`Tabs`（横にスクロール）・`DescriptionList`（1列）・`Modal`（画面の幅に収まる）。
- **検査**：`@sx/ui/check` の道具で、画面ファイルが配置のクラスしか書かず、色・読み上げ・`style` を書かないことと、アプリの CSS が部品の CSS を読むだけであることをテストする。許可リストと各パターンはこのリポジトリでだけ直す。
  - `scan`（文字列リテラルの取り出し）と `disallowedWords`（配置のクラスの許可リスト `allowedLayout` に無い語。`2xl:`・`@md:`・`*:` のような接頭辞の付いた語も見る。`className` の外の複数語のリテラルは、クラスの並びに見えるときだけ見る）。
  - `rolePattern`（`role="alert"`／`"status"`・`log` などの読み上げの role・`aria-live`・`<output>`）と `computedRolePattern`（`role` を式で渡す。画面だけに当てる）。
  - `stylePattern`（`style=`、spread やオブジェクトの `style:`、`<style>`、要素の `.style`）と `colorPattern`（`#` の色と `rgb(`・`oklch(`・`color-mix(` などの色の関数）。
  - `appCssProblems`（アプリの CSS に、`@import "@sx/ui/styles.css"` と `@source` のほかを書いていないか。`@theme` でトークンを上書きすると、部品の見た目が画面の側で変わる）と、`stripCssComments`・`lineOf`。
  - 限界：クラスの文字列を `className` の外で切れ端から組み立てる書き方（`["bg", "sx", "accent"].join("-")`）と、`className` の外の裸の1語（`"border"`。部品の引数の値と見分けられない）は字面では見分けられない。色の名前（`fill="red"`）も見ない。レビューで確かめる。
- **見本ページ**：アプリの開発サーバーで `/node_modules/@sx/ui/gallery/` を開くと、入れている版の部品が出る。
- **ロックと版の入れ替え**：アプリは検査を写さず、部品が配るスクリプトを呼ぶ。検査の本体は `node_modules` からではなく `vendor/` の tarball から取り出して流す（`node_modules/@sx/ui` は検査される側なので、そこにあるスクリプトを書き換えれば検査ごと消せてしまう）。
  - アプリは `scripts/ui-lock.sh`（部品の `bin/app-ui-lock.sh` の写し。`ui:update` が入れ替え、手では直さない）を置き、check の先頭で `sh scripts/ui-lock.sh` を流す。`package.json` の scripts は `"ui:approve": "sh scripts/ui-lock.sh approve"`・`"ui:update": "sh scripts/ui-lock.sh update"`（`ui:update` が書く）。
  - `scripts/ui-lock.sh` は、`vendor/` のハッシュが `ui.lock` と同じかを見てから、tarball の `bin/ui-lock.sh` を流す。こちらは、`scripts/ui-lock.sh` がその版の `bin/app-ui-lock.sh` と同じか、tarball がちょうど1つで `package.json` がそれを指すか、`node_modules/@sx/ui` が tarball の中身と同じか（部品の依存が入れ子に入った `node_modules/@sx/ui/node_modules` は比べない）、部品のコミットが部品のファイルだけに触っているかを見る。`node_modules/@sx/ui/bin/ui-lock.sh` を直に流すと、乗り換えの案内を出して止まる。
  - 部品のファイルは `vendor/`・`packages/`・`ui.lock`・`scripts/ui-lock.sh` と、版を指す `package.json`・`package-lock.json`。これらに触るコミットと作業コピーは、ほかのファイル（画面も、`scripts/check.sh`・テスト・`vite.config.mjs` のような検査と設定も）に触らない。見るのは origin の既定のブランチ（`origin/HEAD`。無ければ `origin/main`・`origin/master`）にまだ無いコミットと作業コピーで、どれも無ければ全コミット（最初のコミットは除く）。改名は削除と追加として見る。浅い clone（CI の `actions/checkout` の既定の depth 1）では、親が切られた境目のコミット（`git rev-parse --git-path shallow` に載るもの）が全ファイルに触ったように見えるので判定から外し、外したことを 1 行で知らせる（全部見るには `fetch-depth: 0`。境目より後のコミットは見る）。
  - 限界：同じ書き手が版を上げて `ui:approve` を流せるし、`scripts/ui-lock.sh` を呼ばないよう `scripts/check.sh` を書き換えることもできる。どちらもアプリのリポジトリの差分に残るので、部品の変更が利用者の承認を経たかはレビューで確かめる。push した後の履歴は見ない。
  - 0.4 までの版から乗り換えるとき（`scripts/ui-lock.sh` がまだ無いアプリ）は、新しい版の `ui-update.sh` を tarball から取り出して流す：`d=$(mktemp -d) && tar xzf <tgz> -C "$d" package/bin && sh "$d/package/bin/ui-update.sh" <tgz>`。`scripts/ui-lock.sh` と scripts が入るので、承認（`npm run ui:approve`）して部品のコミットにし、別のコミットで `scripts/check.sh` の先頭を `sh scripts/ui-lock.sh` に替える。
- **画面の監査**（`@sx/ui/audit`）：アプリの e2e は、全ルートで次の2つを流す。どちらもこの見本ページの全状態でも流し（`e2e/layout.spec.ts`・`e2e/contrast.spec.ts`）、監査自身が崩れた形を落とし正しい形を通すことも確かめる。
  - `layoutAudit`（`expect(await page.evaluate(layoutAudit), "はみ出し・重なり").toEqual([])`）：基準画像は「前と変わった」しか見ないので、最初に撮ったときから崩れていた画面はこちらで見つける。見るのは、表のセルから省略記号なしではみ出した文字（固定幅の表で `Td nowrap` に長い値を入れると、隣の列の下にもぐる）、省略記号も行数の制限も無く `overflow` で途中で切れた文字、文字どうし・文字とアイコンの重なり、ページの横のはみ出し、キーボードで入れない横スクロールの枠、断りなく縦にスクロールする枠（横に動かす枠〔`overflow-x-auto`〕が、高さの足りない列で縮んで中身が枠の下で切れたもの。縦に動かす枠は `overflow-y-auto` で断る）。`truncate`・行数の制限で切った文字、読み上げだけの文字、作図（`[data-diagram]`）の中のアイコン、開いたメニューや浮き枠とその下の文字の重なりは見ない。モーダルが開いていれば中だけ。スクロールしないと見えない文字は、同じスクロール枠の中の文字とは比べ、枠の外の文字（固定のヘッダー・フッター）とは見えている部分だけで比べる。
  - `contrastAudit`（`describeContrastFail`・`describeSmallText` で文にする）：描かれた色で、文字 4.5:1（大きい文字 3:1）、アイコンだけの操作と操作部品の境界 3:1、14px 未満の文字が無いこと（作図の中は除く）。無効の部品（`disabled`・無効の `fieldset` の中と、`aria-disabled` を付けた操作部品。`aria-disabled` を付けた枠の中の文字は見る）とモーダルの裏は見ない。落ちたときはトークンの名前を添える。
  - 限界：見るのは既定の状態だけ（hover・フォーカス・暗い配色は見ない）。文字の意味の重なり（同じ位置に別の値が重なる）は見るが、絵（作図の線・箱）どうしの重なりは見ない。
- **node_modules の部品は直接直さない**：直すのはこのリポジトリで、版を上げて入れ直す。`node_modules/@sx/ui` が tarball の中身と違うと `scripts/ui-lock.sh` が止まる。

## 版を出す

1. 直して `npm run check` を通し、コミットする。
2. `package.json` の `version` を上げてコミットする（0.x のあいだ、引数の名前を変える・部品を消すなど画面を直す必要がある変更は minor、それ以外は patch。画面の直し方はコミットの文に書く）。
3. `npm run release`：check を流し、`sx-ui-<版>.tgz` を作り、タグ `v<版>` を付ける。`git push --follow-tags`。
4. 雛形（app-template）の `vendor/` を、版を出すたびに入れ替える（`npm run ui:update -- <tgz のパス>` のあと、check・e2e・承認・`npm run ui:approve`。見た目が変わる版なら、基準画像の差分を見て撮り直す）。新しいアプリがいつも最新の部品から始まるようにする。デザインの知識（部品・トークン・使い分け）は雛形に貯めず、ここで育てる。
5. 既存のアプリは、必要になったときに同じ手順で取り込む。

## 開発

`npm install` のあと `npm run dev` で `/gallery/` を開く。`npm run check` が整形・テスト（台帳と書き方）・型・検査の道具のビルドを見る。

見た目を変えたら `npm run e2e` を流す。見本ページを Playwright（Chromium、locale `ja-JP`）で撮る。プロジェクトは2つで、`desktop`（1440×900。下の基準画像）と `narrow`（Pixel 7 の 412×915。基準画像は `e2e/__screenshots__/narrow/`、監査・はみ出しの検査〔`e2e/narrow.spec.ts`〕と引き出しの確かめも流す）。`desktop` は、`e2e/__screenshots__/` の基準画像と1ピクセルも違わないことを見る（先頭の画面と `?open=` の7状態と `?shell=account` に加え、22の節ごとに1枚。節の画像は、節が入る高さの窓で撮る）。落ちたら `npm run e2e -- --last-failed` で落ちた分だけ流し直す。差分は人が見て、意図した変えならそのとき `npm run e2e -- --update-snapshots` で基準画像を撮り直して承認する（画像はプラットフォームごとで、いまは `darwin`）。部品を変える・足すときは、同じコミットで基準画像を更新する。ポートは `E2E_WEB_PORT`（既定 5191）で変えられる。

重いので、予備の MacBook Air でも流せる：`offload run -f test-results -- npm run e2e`（`.offload.toml` が、Air に入れるもの〔`npm ci` と Playwright の chromium〕と持ち帰る `test-results`、空きポートを `E2E_WEB_PORT` に配ることを決める。基準画像はこの Mac のものと1ピクセルも違わない）。この Mac で別の作業コピーと並べて流すときは、`E2E_WEB_PORT=5293 npm run e2e` のように作業コピーごとに違う番号を渡す。

## CSS とトークン

`styles.css` の `@source` は部品（`src`）と見本ページ（`gallery`）だけを走査する。画面のファイルは、アプリの CSS の入口が自分で `@source` に足す（上の「アプリでの使い方」）。

## 部品の書き方

### 共通の決まり

- 見た目は `tone`・`variant`・`size`（`sm`・`md`・`lg`）のような意味の指定で受け、`style` はどの部品も受けない。`className` を受けるのは配置のためだけで、`Field`・`Card`・`Button`／`ButtonLink`・`Input`／`Select`／`Textarea`／`NumberInput`・`Checkbox` に限る。ほかの部品は受けない（表のセルの寄せ・折り返しは `Th`／`Td` の `align`・`numeric`・`nowrap`・`truncate`）。
- アイコンは名前（`IconName`）で渡す。アイコンのライブラリを import するのはこのパッケージだけで、画面は `lucide-react` を import しない。
- 色・角丸・影はトークンの名前（`bg-sx-accent`・`rounded-sx-control` など）だけで書き、`#` の色の直書きは `tokens.css` の外に置かない。文字サイズも `text-[16px]` のような任意値でなく名前つきのトークンを使う。
- 読み上げ（`role="alert"`・`"status"`）は部品が持つ。画面は `Notice` に `live`（出た瞬間に読み上げる。`error`・`warn` は alert、`info`・`ok` は status）、`SaveStatus` に `live`、選ぶたびに文が変わる案内（「あと 2 つ選んでください」）の `SupportText` に `live`（変わった文を静かに読み上げる status）を渡すだけで、role を書かない。
- 部品は値を検証しない。エラー文はサーバーの検証の結果を、呼び出し側が `error` などで渡す（検証の規則を画面に写さない）。

### 開いたら重なって出る部品

`Menu` の一覧と、`anchor` つきの `Popover`。

- HTML の popover（`popover="manual"` と `showPopover()`）で最前面の層に出し、置き方は CSS anchor positioning（押したボタンの下、`Menu` は右端・`Popover` は `align` に揃え、下に収まらなければ上）にする。表の枠（`overflow`）にもモーダル（`<dialog>`）の中にも切られない。
- モーダルの中で開いた `Menu`・`Popover` は、Esc で自分だけを閉じ（`preventDefault` で `<dialog>` の閉じる要求を止める）、モーダルは次の Esc で閉じる。
- `anchor` の無い `Popover` は、呼び出し側の `relative` の枠の中に置く。
- 置き方と最前面の出し方は `src/topLayer.ts` の1か所に持つ。

### 画面ごとの形を持つ部品の引数

見本ページの `use` が正。

- `PageTitle` の `subtitle` は h1 の右に出す画面の対象（Project名など）。
- `Card` は余白を持たない（呼び出し側が `className` で付ける）。表を縁まで入れるときは `flush`（余白は付けない）。内容を角丸で切り、`THead` の帯が角からはみ出さず、先頭の表の上の罫線と最後の行の下の罫線は Card の枠と二重にならないよう消える。
- `CardHead` は `Card` の上端の帯で、下罫線の上に下線タブ（`Tabs variant="underline"`）を置き、`note` は右寄せの案内文（`md` 未満ではタブの下に左そろえ）。
- `EmptyState` の `support` は2行目の小さい文。
- `DescriptionList` は `{ term, value }` の並びを2列で見せる（STEP1の値のように、ここでは直せない項目の表示）。
- `Field` の `inline` はラベル左・部品右の1行（機種ごとの台数の欄）。
- `Field` を横に並べるときは `FieldGrid`（`columns` は2が標準）に入れる。`Field` はラベル・補足・入力欄・エラーを grid の行（subgrid）に置くので、補足やエラーの有無が隣と違っても入力欄が行ごとにそろう。`FieldGrid` には `Field` だけを入れ、行間の余白は部品が持つ。
- `Modal` の `size` は `sm`（520px。確認）・`md`（760px。入力）・`lg`（960px。2列の入力や5つのタブを持つ申込など）。
- `ConfirmDialog` は子（`children`）を `message` の下に出す。確定の前に入力内容（借りる人・期間など）を見せるときは `DescriptionList` を入れる。ボタンの並びと Esc の答えは変わらない。
- `StatusLine` の `tone="neutral"` はアイコン無しの控えめな表示（「読み込み中…」）。
- `Meter` は名前（`label`）と値の文字（`valueText`。無ければ百分率）を必ず出し、`tone`（`accent`・`ok`・`warn`・`error`）の色は文字に添えるだけ。まだ測るものが無いときは `value` を `null` にして `valueText` に理由を書く（棒は空、`role="meter"` を持たない）。棒の幅だけは値そのものなので `style` で書く。
- `TextLink` は表のセルや本文の中のリンク。余白なし・下線・フォーカスリングで、見出しと左がそろう。全角の閉じ括弧で終わる名前でも下線が文字の右にはみ出さない。
- `Table` の `stack` は、`md` 未満で行を縦に積む（見出しの行は隠し、各 `Td` が `label`〔列の名前〕を値の前に出す）。`md` 以上は `stack` なしと同じ表。横にスクロールさせたい表（列が多い表）には付けない。`stack` の表は `md` 未満で `minWidth` を持たず、画面の幅に収まる。表として読み上げられるよう、`stack` のときだけ `table`・`rowgroup`・`row`・`columnheader`・`rowheader`・`cell` の `role` を部品が付ける（`stack` なしの表の DOM は変えない）。選んだ行（`Tr selected`）では `label` の色が `sx-body` に変わり、4.5:1 を保つ。
- `Table` の `resizable` は、Azure ポータルの一覧のように列を左から詰める。どの列も自分の幅を持ち（`<col>` に幅がなければ 16rem）、余った幅は右端の空白のセル（読み上げない `td`）になって、見出しの帯と行のハイライトは右端まで届く。見出しの右端をドラッグすると、その列の幅だけが変わる（マウスだけ。覚えない）。見出しは1行のままで、列が狭すぎれば文字がセルからはみ出し、アプリの重なりの監査（`layoutAudit`）が落とす。`md` 未満の `stack` の表では、空白のセルとつまみを出さない。
- `Shell` は `md` 未満で左ペインを隠し、代わりに上端の帯（ロゴ・製品名・メニューのボタン）を出す。ボタンは同じ項目と `account`（名前・ログアウト）を右から出る引き出し（ネイティブの `<dialog>`＋`showModal()`。Esc・背景のクリック・項目を選んだときに閉じ、開いたボタンにフォーカスを戻す）に出す。`pane={false}` のときは帯に製品名だけを出し、メニューのボタンは出さない。
- `Shell` はロゴの横のアプリの名前を `product` で、左ペインの項目を `entries`（`{ label, href, icon, current? }`）で受ける。ロゴの丸にはアプリの頭文字を `mark`（1〜2 文字）で入れられ、渡さなければネットワークのアイコン。左下の枠は、ログインのあるアプリなら `account`（`{ name, detail?, onSignOut? }`。`onSignOut` を渡すとログアウトのボタンが出る）で利用者を出し、渡さなければ「ローカル利用／ログインなし」。`pane={false}` は左ペインを出さない（試験に解答している画面のように、利用者が1つのことに集中する画面。見本は `?shell=focus`）。ルートは `h-dvh` で、`html`・`body` には何も書かない。
- 左ペインの `icon` は `NavIconName`＝`home`・`list`・`tasks`・`calendar`・`users`・`package`・`chart`・`history`・`settings`・`projects`・`play`・`book`・`shield`。足すときは `src/Shell.tsx` の `navIcons` に足し、見本ページの `navLabels` にも足す。

### 作図（物理構成）

- `DiagramFrame`（枠。React Flow はこの中に置く）・`DiagramDevice`（機器の箱）・`DiagramPort`（箱の中のポート。React Flow の `Handle` を中身として渡す）・`DiagramRouteError`（配線できない印と理由）で見た目を持ち、`@xyflow/react` はこのパッケージが読まない。
- 箱とポートの寸法は `diagramGeometry` の1か所で、アプリ側の整列の見積もりも同じ値を読む。
- 作図の中（`[data-diagram]`）の機器名・ポート番号は 14px 未満でもよい（コントラストは見る）。
- ポートを置く段（上・下・右端）は配線の向きで決まるので、呼び出し側が並べて渡す。

### 論理接続図（L3 の見取り図）

`LadderDiagram`（はしご図）で描く。

- 縦の線＝ルーティングする機器（`rails`）、横の帯＝台帳の VLAN（`bands`。`tone` は `normal`・`warn`（琥珀色＝注意の色。理由を `note` に）・`l2only`（破線））、交点の点と文字＝その機器がそこに持つ IP（`taps`）で、上の破線の楕円（`top`。WAN など対象外）と下の一覧（`footer`。静的経路など）も受ける。
- 受けるのは導いた結果だけで、画面や API の形を知らず、IP の求め方も検証もしない（サーバーが導く）。
- React Flow は使わず SVG で描き、`DiagramFrame` の `fit`（内容の高さ）の枠に入れる。
- 行の高さ・列の間隔は一定で、帯が増えれば縦に、機器が増えれば横に伸び、横は枠の中でスクロールする（キーボードでも動かせる）。
- 文字は SVG の中の `foreignObject` に置き、はみ出す分は行数で切ってブラウザの実際の字幅で収める（全文は `title` と表にある）。
- 寸法は `Ladder.tsx` の1か所、色と文字サイズ（`text-sx-ladder-*`）はトークン。
- 絵は読み上げに出さず（`role="img"`）、同じ内容の表（`sr-only`）を部品が併せて持つので、画面は別の代わりを用意しない。

### 設定の本文

生成した Config や設計データの JSON のような整形済みの長い文字列は `CodeBlock`（`label` で枠に名前を付ける。等幅・折り返しなし・あふれたら枠の中でスクロール）で見せ、画面は `<pre>` に色や枠を書かない。部品ごとの使い分けは見本ページの `use` が正。

### 機器設定の表（DenseTable）

指摘の出し方

- 機器設定の表の指摘は、欄に `invalid`（`CellInput`・`Pick`。赤枠だけ）を付け、文は行の直下に `DenseRowMessages` で出す（表の幅いっぱいで折り返す。文の頭に「欄の名前：」を付け、同じ文は1回だけ。使い分けは見本ページの `use`）。
- 指摘ではなく注意の文は、messages の組に `tone: "warn"` を付けると琥珀色の三角のアイコン（読み上げには「注意：」が付く）で出る。注意には欄の赤枠を付けず、文だけを出す。
- 指摘でも注意でもない補足（直す必要のない、読んでおくと分かりやすいこと）は `tone: "note"` で、アイコンなし・本文の淡い色で出る（指摘・注意より目立たない。欄の赤枠は付けない）。
- 入力の途中で指摘が出続けないよう、`DenseRow` と、その下の `DenseRowMessages` に同じ `group`（行の鍵。行の inputId など。LAG の組のように2行で1つの入力になるものは2行に同じ値）を渡すと、フォーカスがその `group` の中にあるあいだは、欄の赤枠（`invalid`）と指摘・注意（`tone: "note"` の補足は残る）を出さず、`group` の外に出ると出る。`group` を渡さない行は今までどおりすぐ出す。

幅

- `DenseTable` の `fit` は表を中身の幅で止めて左寄せにする。
- `Pick` の幅は一番長い選択肢に合うが、1つの列の選択の右に別の欄を並べて「選択＋右の欄」の組にするとき（アクセスリストの送信元・宛先）は `PickWithField`（右の欄を子で渡す）を使う。選択は最小11rem（1440pxの画面で表が横に溢れない幅）で、セルに空きがあれば20rem（長い名前が読める幅）まで広がり、右の欄の場所は空の行も空けておくので、どの行も選択の幅と右の欄の左端がそろう（長い名前は後ろが切れ、開いた一覧と選んだ名前のツールチップには選択肢の文言がそのまま出る）。
- 表に空きがあるときだけ広げるには、その組を入れた列の定義に `DenseColumn` の `grow` を付ける。`grow` のある列を持つ表は枠の幅いっぱいになり、余った幅はその列だけが受け取る（ほかの列は中身の幅のまま。`grow` のない表は今までどおり）。
- 入力欄の幅と桁数（`maxLength`）は `CellInput` の `kind` が決め、入る文字数は `src/form-cells.tsx` の1つの表（`cellKinds`）だけが持つ。画面は幅も桁数も書かない。

そのほかの欄

- サーバーが導いた値を入力欄と同じ形で見せるだけで直せないものは `CellInput` の `readOnly`（塗り（disabled と同じ淡い灰色）・Tabの順に入れない）。
- 並べ替え・削除のような文字のない操作は `IconButton`（`arrow-up`・`arrow-down`・`trash`）。

### 緑と赤が意味を持つ区分（許可・拒否）

アクセスリストの動作（許可・拒否）のように、緑と赤が意味を持つ区分は、色だけで伝えず文字とアイコンを添える（DADS）。

- 読むだけの表は `Tag` の `tone`：`permit`（濃い緑の塗り・白文字・チェック）と `deny`（濃い赤の塗り・白文字・禁止の印）は書いたルールの動作に、`implicit-deny`（赤の枠線だけ・赤の文字・禁止の印。塗らない）は書いていない暗黙の拒否に使い、書いたルールの拒否と見分ける。
- 入力の表で動作を選ぶ `Pick` には `tone`（`positive`＝薄い緑の地・濃い緑の文字、`negative`＝薄い赤の地・濃い赤の文字）を付ける。選択欄の文字（許可・拒否）はそのままで、地の色だけが付く。
- `invalid` は白い地に太い赤の枠で、地の色が付く `tone` と見分けがつく（同時に付けると、地の上に太い赤の枠が出る）。
- 塗りの白文字は ok・error の濃い色（`sx-ok-ink` 5.70:1・`sx-error-ink` 7.10:1）の上にだけ置き、薄い地と濃い文字の組は `sx-ok-bg`／`sx-ok-ink` 5.06:1・`sx-error-bg`／`sx-error-ink` 6.11:1。
- 色は部品がテーマのトークンから取るので、画面に色を書かない（見本ページの「状態」の節（Tag）と「表の指摘と幅」の節（Pick の tone））。

## 見本ページ

`gallery/`（`index.html`・`gallery.tsx`）は、部品を全部、tone・variant・size・disabled・invalid・必須ごとに並べたページで、`npm run dev` の `/gallery/`（アプリの開発サーバーでは `/node_modules/@sx/ui/gallery/`）で開く。アプリの `vite build` の入口はアプリの `index.html` だけなので配布物には入らない。`?open=modal`・`?open=modal-lg`（幅 960px の `lg`）・`?open=confirm`・`?open=confirm-detail`（内容つきの確認）・`?open=menu`・`?open=popover`・`?open=table-menu`（行が2件だけの表の中の Menu）を付けると、そのモーダル・確認・メニュー・浮き枠を開いた状態で表示する。`?shell=account` はログインのあるアプリの枠（左下に利用者とログアウト、ロゴに頭文字）。表は40行あり、ページ全体ではなく `main` の中だけがスクロールする。見本ページは `body` の余白だけを自分の `index.html` で消す（preflight を読まないため。アプリの `index.html` も同じにする）。画面ファイルと同じく、見本ページで使うクラスは配置のクラスだけにする。

見本ページは部品の台帳でもある。各節は `parts`（その節で見せる部品の名前）と `use`（いつ使うか・いつ使わないか。似た部品との使い分け）を持ち、`use` は節の見出しの下に表示される。台帳を別の文書に写さず、部品の一覧と使い分けはこの1か所だけにする。部品を足す・名前を変えるときは、同じ部品のコミットで見本の節に載せる（`parts` に名前を足し、`<名前` で描き、`use` を書く）。`test/catalog.test.ts`（`npm test`）が、`src/index.ts` が値として公開する部品（英大文字で始まる名前。`type` の export と `confirmTitle` のような関数は除く）の次を見る。

- どの部品も、ちょうど1つの節の `parts` に載っている（載せ忘れは「台帳に無い部品: X」）。
- `parts` の名前は、どれも index.ts が公開している（「公開していない名前: X」）。
- どの部品も、見本の中で `<名前` として描かれている（「見本で描いていない部品: X」）。

限界：`use` の内容が部品の実際の使い方と合っているかは検査しない。レビューで確かめる。

`test/parts.test.ts` は、色の直書きが `src/tokens.css` にだけあること、`role="alert"`／`"status"` が `Notice`・`StatusLine`・`Field`・`SaveStatus`・`Answer`（解答の欄の部品が結果を読み上げる隠した1行）にだけあること、`focus-visible` が `src/focus.ts` にだけあること、見本ページが配置のクラスだけを書くことを見る。検査自身が緩んで黙って通らないよう、落とすべき書き方を落とすことも確かめる。
