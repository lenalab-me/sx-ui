import { expect, test } from "@playwright/test";

// How the parts behave with the keyboard and a screen reader, on the gallery: what the baseline
// images cannot show (where the focus goes, what a reader hears, what the browser does on its own).
test.describe("部品の振る舞い", () => {
  test.skip(
    ({ viewport }) => viewport!.width < 768,
    "操作は広い画面で確かめる",
  );

  test("送信中（busy）のモーダルは、Esc を続けて押しても閉じない", async ({
    page,
  }) => {
    await page.goto("/gallery/?open=modal&busy");
    const dialog = page.getByRole("dialog", { name: "拠点を追加" });
    await expect(dialog).toBeVisible();
    // The browser stops honoring preventDefault on cancel after a few presses with nothing between.
    for (let i = 0; i < 5; i++) await page.keyboard.press("Escape");
    await expect(dialog).toBeVisible();
    expect(
      await page
        .locator("dialog")
        .evaluate((d) => (d as HTMLDialogElement).open),
    ).toBe(true);
  });

  test("送信中でないモーダルは、Esc で閉じる", async ({ page }) => {
    await page.goto("/gallery/?open=modal");
    const dialog = page.getByRole("dialog", { name: "拠点を追加" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("resizable の表は列を左から詰め（幅のない列は 16rem）、見出しの右端をドラッグするとその列だけ幅が変わる", async ({
    page,
  }) => {
    await page.goto("/gallery/");
    const table = page.getByRole("table", { name: "見本拠点の一覧" });
    const header = (name: string) =>
      table.getByRole("columnheader", { name, exact: true });
    const width = async (name: string) =>
      (await header(name).boundingBox())!.width;
    // 拠点名 has no width of its own: 16rem, not the rest of the table.
    expect(await width("拠点名")).toBe(256);
    const kind = await width("種別");
    const handle = header("拠点名").locator("[data-resize-handle]");
    await handle.scrollIntoViewIfNeeded();
    const box = (await handle.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 80, box.y + box.height / 2, {
      steps: 4,
    });
    await page.mouse.up();
    expect(await width("拠点名")).toBe(336);
    expect(await width("種別")).toBe(kind);
    // The handle and the space on the right are not read.
    await expect(header("拠点名")).toHaveAccessibleName("拠点名");
    expect(await table.getByRole("columnheader").count()).toBe(4);
  });

  test("fit の表で grow の列は余った幅を受け取り、右端の空白は 0 になる。ほかの列は中身の幅のまま", async ({
    page,
  }) => {
    await page.goto("/gallery/");
    const plain = page.getByRole("table", { name: "中身で列の幅を決める表" });
    const grown = page.getByRole("table", {
      name: "余りを1つの列が受け取る表",
    });
    const width = async (table: typeof plain, name: string): Promise<number> =>
      (await table
        .getByRole("columnheader", { name, exact: true })
        .boundingBox())!.width;
    const filler = (table: typeof plain) =>
      table.locator("thead td[data-filler]");
    const frame = async (table: typeof plain) =>
      table.evaluate((t) => t.parentElement!.clientWidth);
    // Without grow the room left over is the empty cell on the right.
    expect((await filler(plain).boundingBox())!.width).toBeGreaterThan(100);
    // With grow the empty cell has none, and the table fills its frame.
    expect((await filler(grown).boundingBox())!.width).toBe(0);
    expect((await grown.boundingBox())!.width).toBe(await frame(grown));
    // The other columns stay as wide as their content, as in the table without grow.
    for (const name of ["拠点番号", "種別", "機器数"])
      expect(await width(grown, name)).toBe(await width(plain, name));
    expect(await width(grown, "拠点名")).toBeGreaterThan(
      (await width(plain, "拠点名")) + 100,
    );
  });

  test("入力中の行（group）は、赤枠と指摘を見せないが、読み上げには残す", async ({
    page,
  }) => {
    await page.goto("/gallery/");
    const input = page.getByRole("textbox", { name: "行1 のVLAN ID" });
    const message = page.locator("#gallery-group-1-messages");
    await input.focus();
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).not.toHaveAttribute("data-invalid");
    await expect(input).toHaveAccessibleDescription(
      /VLAN ID：指定可能：1-4094/,
    );
    // Kept for readers only (sr-only), not drawn.
    await expect(message.getByText("VLAN ID：指定可能：1-4094")).toHaveClass(
      /sr-only/,
    );
    await expect(
      message.getByText("VLAN ID：補足は入力中も出ます"),
    ).not.toHaveClass(/sr-only/);
    await page.locator("main").click({ position: { x: 4, y: 4 } });
    await expect(input).toHaveAttribute("data-invalid", "true");
    await expect(
      message.getByText("VLAN ID：指定可能：1-4094"),
    ).not.toHaveClass(/sr-only/);
  });

  test("入力中の行が消えて、フォーカスが行き場を失っても、指摘が戻る", async ({
    page,
  }) => {
    await page.goto("/gallery/");
    const name = page.getByRole("textbox", { name: "行1 の名前" });
    const message = page.locator("#gallery-group-1-messages");
    await name.focus();
    await expect(message.getByText("VLAN ID：指定可能：1-4094")).toHaveClass(
      /sr-only/,
    );
    // The focused element goes away and the table hears no blur: when React deletes the row, the
    // focusout comes during its commit, while React's own events are switched off. Here the focusout
    // is kept from React's root instead.
    await name.evaluate((el) => {
      const stop = (e: Event) => e.stopPropagation();
      window.addEventListener("focusout", stop, true);
      el.remove();
      window.removeEventListener("focusout", stop, true);
    });
    expect(await page.evaluate(() => document.activeElement?.tagName)).toBe(
      "BODY",
    );
    await page.locator("main").click({ position: { x: 4, y: 4 } });
    await expect(
      message.getByText("VLAN ID：指定可能：1-4094"),
    ).not.toHaveClass(/sr-only/);
  });

  test("タブの aria-controls は、どれも実在するパネルを指す", async ({
    page,
  }) => {
    await page.goto("/gallery/");
    await expect(page.getByRole("tab").first()).toBeVisible();
    const dangling = await page.evaluate(() =>
      [...document.querySelectorAll("[role=tab][aria-controls]")]
        .map((t) => t.getAttribute("aria-controls")!)
        .filter((id) => !document.getElementById(id)),
    );
    expect(dangling).toEqual([]);
    expect(
      await page
        .locator("[role=tab][aria-selected=true][aria-controls]")
        .count(),
    ).toBeGreaterThan(0);
  });

  test("浮き枠は、Tab で枠の外へ出ると閉じる", async ({ page }) => {
    await page.goto("/gallery/");
    const opener = page.getByRole("button", { name: "浮き枠を開く" });
    await opener.click();
    const box = page.getByRole("dialog", { name: "浮き枠の例" });
    await expect(box).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(box.getByRole("textbox", { name: "メモ" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(box).toBeHidden();
    await expect(opener).not.toBeFocused();
  });

  test("解答後の選択肢の名前は、結果の読み上げが言う記号を含む", async ({
    page,
  }) => {
    await page.goto("/gallery/");
    const group = page.getByRole("group", {
      name: "解答（解答後）",
      exact: true,
    });
    const said = await group.getByRole("status").textContent();
    const right = said!.match(/正解は (\S+) です/)![1]!;
    await expect(
      group.getByRole("radio", { name: new RegExp(`^${right}：`) }),
    ).toHaveCount(1);
  });

  test("SupportText は、live を付けたものだけ status として読み上げる", async ({
    page,
  }) => {
    await page.goto("/gallery/");
    const live = page
      .getByRole("status")
      .filter({ hasText: "単独の補足文です。" });
    await expect(live).toHaveCount(1);
    await expect(live).toHaveJSProperty("tagName", "P");
    // The other supporting lines (the section captions) stay silent.
    await expect(
      page.getByRole("status").filter({ hasText: "1つ選ぶ（解答前）" }),
    ).toHaveCount(0);
  });

  test("試験会場の画面で、選んだ文字にハイライトと取り消し線を付け、同じ所でもう一度押すと外れる。選択肢の文字をなぞっても、その選択肢は選ばれない", async ({
    page,
  }) => {
    await page.goto("/gallery/?shell=stage");
    const marked = (name: string) =>
      page.evaluate((n) => CSS.highlights.get(n)?.size ?? 0, name);
    const drag = async (text: string) => {
      const box = (await page.getByText(text).boundingBox())!;
      await page.mouse.move(box.x + 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width - 2, box.y + box.height / 2, {
        steps: 8,
      });
      await page.mouse.up();
    };
    const tools = page.getByRole("group", { name: "問題文の印" });
    await drag("トランクポート");
    await expect(
      page.getByRole("radio", { name: /トランクポート/ }),
    ).not.toBeChecked();
    await tools.getByRole("button", { name: "ハイライト" }).click();
    expect(await marked("sx-highlight")).toBe(1);
    expect(await page.evaluate(() => window.getSelection()?.isCollapsed)).toBe(
      true,
    );
    await drag("トランクポート");
    await tools.getByRole("button", { name: "取り消し線" }).click();
    expect(await marked("sx-strike")).toBe(1);
    await drag("トランクポート");
    await tools.getByRole("button", { name: "ハイライト" }).click();
    expect(await marked("sx-highlight")).toBe(0);
    expect(await marked("sx-strike")).toBe(1);
    // A plain click still chooses.
    await page.getByText("トランクポート").click();
    await expect(
      page.getByRole("radio", { name: /トランクポート/ }),
    ).toBeChecked();
  });

  test("試験会場の画面で、文字を選ばずに道具を押すと押されたままになり、ドラッグを離すたびにその印が付く。もう片方・Esc で抜ける", async ({
    page,
  }) => {
    await page.goto("/gallery/?shell=stage");
    const marked = (name: string) =>
      page.evaluate((n) => CSS.highlights.get(n)?.size ?? 0, name);
    const collapsed = () =>
      page.evaluate(() => window.getSelection()?.isCollapsed);
    const drag = async (text: string) => {
      const box = (await page.getByText(text).boundingBox())!;
      await page.mouse.move(box.x + 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width - 2, box.y + box.height / 2, {
        steps: 8,
      });
      await page.mouse.up();
    };
    const tools = page.getByRole("group", { name: "問題文の印" });
    const highlight = tools.getByRole("button", { name: "ハイライト" });
    const strike = tools.getByRole("button", { name: "取り消し線" });
    const changes = () =>
      page.evaluate(() => (window as { sxMarks?: unknown[] }).sxMarks ?? []);

    await expect(highlight).toHaveAttribute("aria-pressed", "false");
    await highlight.click();
    await expect(highlight).toHaveAttribute("aria-pressed", "true");
    await drag("トランクポート");
    await expect.poll(() => marked("sx-highlight")).toBe(1);
    expect(await collapsed()).toBe(true);
    // Dragging over a choice's words marks them and does not choose it.
    await expect(
      page.getByRole("radio", { name: /トランクポート/ }),
    ).not.toBeChecked();
    expect(await changes()).toEqual([
      {
        kind: "highlight",
        on: true,
        pieces: [
          { area: "choice:B", start: 0, end: 7, text: "トランクポート" },
        ],
        marks: [
          {
            kind: "highlight",
            area: "choice:B",
            start: 0,
            end: 7,
            text: "トランクポート",
          },
        ],
      },
    ]);
    // The same words again take the mark off, as a press does.
    await drag("トランクポート");
    await expect.poll(() => marked("sx-highlight")).toBe(0);
    await expect(highlight).toHaveAttribute("aria-pressed", "true");

    // The other tool takes over.
    await strike.click();
    await expect(highlight).toHaveAttribute("aria-pressed", "false");
    await expect(strike).toHaveAttribute("aria-pressed", "true");
    await drag("トランクポート");
    await expect.poll(() => marked("sx-strike")).toBe(1);

    // Esc leaves it: a drag then only selects, and a press marks the selection as before without arming.
    await page.keyboard.press("Escape");
    await expect(strike).toHaveAttribute("aria-pressed", "false");
    await drag("ミラーポート");
    await page.waitForTimeout(100);
    expect(await marked("sx-highlight")).toBe(0);
    expect(await collapsed()).toBe(false);
    await highlight.click();
    expect(await marked("sx-highlight")).toBe(1);
    await expect(highlight).toHaveAttribute("aria-pressed", "false");

    // Pressed again, it leaves too; a plain click on a choice still chooses it while armed.
    await strike.click();
    await page.getByText("トランクポート").click();
    await expect(
      page.getByRole("radio", { name: /トランクポート/ }),
    ).toBeChecked();
    expect(await marked("sx-strike")).toBe(1);
    await strike.click();
    await expect(strike).toHaveAttribute("aria-pressed", "false");
  });

  test("試験会場の画面で strikeChoices の「消す」を押すと、選んだ選択肢を変えずにその選択肢の文の全体に取り消し線が付き、もう一度で外れる。onMarks は取り消し線のボタンと同じ", async ({
    page,
  }) => {
    await page.goto("/gallery/?shell=stage");
    // Off by default: no 消す. On, it stands before the choice's words.
    await expect(page.getByRole("button", { name: /を消す$/ })).toHaveCount(0);

    await page.goto("/gallery/?shell=stage&strikes");
    const marked = () =>
      page.evaluate(() => CSS.highlights.get("sx-strike")?.size ?? 0);
    const changes = () =>
      page.evaluate(() => (window as { sxMarks?: unknown[] }).sxMarks ?? []);
    const strikeB = page.getByRole("button", { name: "B を消す" });
    const chosen = page.getByRole("radio", { name: /アクセスポート/ });
    // An icon alone, at the left of the choice's words, centred on their line.
    await expect(strikeB).toHaveText("");
    const button = (await strikeB.boundingBox())!;
    const words = (await page
      .getByText("トランクポート", { exact: true })
      .boundingBox())!;
    expect(button.x).toBeLessThan(words.x);
    expect(
      Math.abs(button.y + button.height / 2 - (words.y + words.height / 2)),
    ).toBeLessThan(1);

    await page.getByText("アクセスポート").click();
    await expect(chosen).toBeChecked();
    await expect(strikeB).toHaveAttribute("aria-pressed", "false");
    await strikeB.click();
    await expect(strikeB).toHaveAttribute("aria-pressed", "true");
    expect(await marked()).toBe(1);
    // The choice made stays, and the one struck is not chosen.
    await expect(chosen).toBeChecked();
    await expect(
      page.getByRole("radio", { name: /トランクポート/ }),
    ).not.toBeChecked();
    // Pressed again, the line goes.
    await strikeB.click();
    await expect(strikeB).toHaveAttribute("aria-pressed", "false");
    expect(await marked()).toBe(0);

    const struck = {
      kind: "strike",
      area: "choice:B",
      start: 0,
      end: 7,
      text: "トランクポート",
    };
    expect(await changes()).toEqual([
      {
        kind: "strike",
        on: true,
        pieces: [
          { area: "choice:B", start: 0, end: 7, text: "トランクポート" },
        ],
        marks: [struck],
      },
      {
        kind: "strike",
        on: false,
        pieces: [
          { area: "choice:B", start: 0, end: 7, text: "トランクポート" },
        ],
        marks: [],
      },
    ]);

    // A strike dragged over all the words presses 消す too, and 消す then takes it off.
    const tools = page.getByRole("group", { name: "問題文の印" });
    await page.evaluate(() => {
      const el = document.querySelector('[data-sx-mark-area="choice:B"]')!;
      const range = document.createRange();
      range.selectNodeContents(el);
      const selection = window.getSelection()!;
      selection.removeAllRanges();
      selection.addRange(range);
    });
    await tools.getByRole("button", { name: "取り消し線" }).click();
    await expect(strikeB).toHaveAttribute("aria-pressed", "true");
    await strikeB.click();
    expect(await marked()).toBe(0);
  });

  test("試験会場の画面の印は、押すたびに onMarks へ、付けた・外した所（区域の名前と文字の位置）とそのあとの印の全部を渡す", async ({
    page,
  }) => {
    await page.goto("/gallery/?shell=stage");
    const tools = page.getByRole("group", { name: "問題文の印" });
    // Select characters [from, to) of the first text in the element that holds `text`.
    const select = (text: string, from: number, to: number) =>
      page.evaluate(
        ([t, a, b]) => {
          const el = [...document.querySelectorAll("main *")].find(
            (e) => e.children.length === 0 && e.textContent?.includes(t),
          )!;
          const node = [...el.childNodes].find((n) => n.nodeType === 3)!;
          const offset = node.textContent!.indexOf(t);
          window
            .getSelection()!
            .setBaseAndExtent(node, offset + a, node, offset + b);
        },
        [text, from, to] as const,
      );
    const changes = () =>
      page.evaluate(() => (window as { sxMarks?: unknown[] }).sxMarks ?? []);

    await select("スイッチ", 0, 4);
    await tools.getByRole("button", { name: "ハイライト" }).click();
    await select("トランクポート", 0, 4);
    await tools.getByRole("button", { name: "取り消し線" }).click();
    await select("トランクポート", 2, 7);
    await tools.getByRole("button", { name: "取り消し線" }).click();
    await select("トランクポート", 0, 7);
    await tools.getByRole("button", { name: "取り消し線" }).click();

    const highlight = {
      kind: "highlight",
      area: "question",
      start: 0,
      end: 4,
      text: "スイッチ",
    };
    expect(await changes()).toEqual([
      {
        kind: "highlight",
        on: true,
        pieces: [{ area: "question", start: 0, end: 4, text: "スイッチ" }],
        marks: [highlight],
      },
      {
        kind: "strike",
        on: true,
        pieces: [{ area: "choice:B", start: 0, end: 4, text: "トランク" }],
        marks: [
          highlight,
          {
            kind: "strike",
            area: "choice:B",
            start: 0,
            end: 4,
            text: "トランク",
          },
        ],
      },
      // Marking words that touch a mark joins the two.
      {
        kind: "strike",
        on: true,
        pieces: [
          { area: "choice:B", start: 0, end: 7, text: "トランクポート" },
        ],
        marks: [
          highlight,
          {
            kind: "strike",
            area: "choice:B",
            start: 0,
            end: 7,
            text: "トランクポート",
          },
        ],
      },
      // Pressing it again on marked words takes the mark off.
      {
        kind: "strike",
        on: false,
        pieces: [
          { area: "choice:B", start: 0, end: 7, text: "トランクポート" },
        ],
        marks: [highlight],
      },
    ]);
  });

  test("論理接続図の読み上げ用の表は、上の楕円（WAN）も言う", async ({
    page,
  }) => {
    await page.goto("/gallery/");
    await expect(
      page.getByRole("table", { name: /^論理接続図の例/ }),
    ).toHaveAccessibleName(/WAN（対象外）/);
  });
});
