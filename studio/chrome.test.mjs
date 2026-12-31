// Run explicitly with node --test studio/chrome.test.mjs (requires local Chrome).
import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import { studio } from "./server.mjs";

test(
  "Chrome: desktop and phone, article, filters, carousel, validation and real temporary render",
  { timeout: 150000 },
  async (t) => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "studio-browser-fixture-"));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const repo = path.resolve(import.meta.dirname, "..");
    for (const dir of [
      "templates",
      ...fs
        .readdirSync(path.join(repo, "content"))
        .filter((id) => /^0(0[1-9]|10)-/.test(id))
        .map((id) => "content/" + id),
      "channels/tech/design/themes",
      "platforms",
      "assets/001-keyboard-layout",
      ...fs.readdirSync(path.join(repo, "exports")).map((id) => "exports/" + id + "/lemon8"),
    ]) {
      const source = path.join(repo, dir);
      if (fs.existsSync(source))
        fs.cpSync(source, path.join(root, dir), {
          recursive: true,
          filter: (src) => path.basename(src) !== "activity.json",
        });
    }
    // Mix numbered stories with legacy ones that have no series metadata.
    fs.mkdirSync(path.join(root, "studio"));
    fs.writeFileSync(
      path.join(root, "studio/series.json"),
      JSON.stringify([
        ["KB-001", "001-keyboard-layout"],
        ["KB-002", "004-keyboard-switch"],
        ["AI-007", "010-agent-control"],
      ]),
    );
    const server = studio(root).listen(0, "127.0.0.1");
    await once(server, "listening");
    t.after(() => server.close());
    const base = "http://127.0.0.1:" + server.address().port;
    const profile = fs.mkdtempSync(path.join(os.tmpdir(), "studio-test-"));
    const chrome = spawn(
      process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      [
        "--headless=new",
        "--disable-background-networking",
        "--no-first-run",
        "--remote-debugging-port=0",
        "--user-data-dir=" + profile,
        "about:blank",
      ],
      { stdio: "ignore" },
    );
    t.after(async () => {
      if (chrome.exitCode === null && !chrome.signalCode) {
        chrome.kill();
        await once(chrome, "exit");
      }
      fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3 });
    });
    async function wait(fn, n = 100) {
      for (let i = 0; i < n; i++) {
        if (await fn()) return;
        await delay(100);
      }
      assert.fail("Timeout: " + fn);
    }
    const portFile = path.join(profile, "DevToolsActivePort");
    await wait(() => fs.existsSync(portFile));
    const port = fs.readFileSync(portFile, "utf8").split("\n")[0];
    const pages = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json();
    const ws = new WebSocket(pages.find((p) => p.type === "page").webSocketDebuggerUrl);
    await once(ws, "open");
    t.after(() => ws.close());
    let id = 0;
    const calls = new Map();
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (calls.has(m.id)) {
        calls.get(m.id)(m);
        calls.delete(m.id);
      }
    };
    async function send(method, params = {}) {
      const reply = new Promise((resolve) => calls.set(++id, resolve));
      ws.send(JSON.stringify({ id, method, params }));
      const m = await reply;
      assert.ifError(m.error);
      return m.result;
    }
    const evaluate = async (expression) => {
      const answer = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
      assert.equal(answer.exceptionDetails, undefined, answer.exceptionDetails?.exception?.description);
      return answer.result.value;
    };
    const click = (s) => evaluate("document.querySelector(" + JSON.stringify(s) + ").click()");
    const size = (width, height) =>
      send("Emulation.setDeviceMetricsOverride", {
        width,
        height,
        mobile: width < 600,
        deviceScaleFactor: 1,
      });
    const shot = async (name) => {
      await evaluate("document.fonts.ready.then(()=>true)");
      await wait(() => evaluate("[...document.images].every(x=>x.complete && x.naturalWidth>0)"));
      assert.equal(await evaluate("document.documentElement.scrollWidth<=innerWidth"), true, name);
      if (process.env.STUDIO_SHOTS)
        fs.writeFileSync(
          path.join(process.env.STUDIO_SHOTS, name + ".png"),
          Buffer.from((await send("Page.captureScreenshot")).data, "base64"),
        );
    };
    await size(1440, 1000);
    await send("Page.navigate", { url: base });
    await wait(() => evaluate('!!document.querySelector(".title")'));
    assert.equal(await evaluate("document.documentElement.dataset.glass"), "cream");
    await shot("board");
    assert.deepEqual(
      await evaluate('Array.from(document.querySelectorAll(".title small"), s => s.textContent).slice(0,3)'),
      ["KB-002 · #004 · keyboard-switch", "KB-001 · #001 · keyboard-layout", "AI-007 · #010 · agent-control"],
    );
    for (const query of ["kb-002", "#004", "004-keyboard-switch", ""]) {
      await evaluate(`{
        const input = document.querySelector(".search input");
        input.value = "${query}";
        input.dispatchEvent(new Event("input"));
      }`);
      if (query)
        assert.deepEqual(
          await evaluate('Array.from(document.querySelectorAll(".title"), b => b.dataset.preview)'),
          ["004-keyboard-switch/lemon8"],
        );
    }
    await evaluate(`localStorage.removeItem("studio.glass.theme.v2");
      localStorage.setItem("studio.glass.theme", "crystal");
      window.beforeReload = true`);
    await send("Page.reload");
    await wait(() => evaluate('!window.beforeReload && !!document.querySelector(".title")'));
    assert.equal(await evaluate("document.documentElement.dataset.glass"), "cream");
    await click('header [data-mode="crystal"]');
    assert.equal(await evaluate("document.documentElement.dataset.glass"), "crystal");
    await evaluate("window.beforeReload = true");
    await send("Page.reload");
    await wait(() => evaluate('!window.beforeReload && !!document.querySelector(".title")'));
    await shot("light-a");
    const headingColor = 'getComputedStyle(document.querySelector("h1")).color';
    const lightInk = await evaluate(headingColor);
    assert.equal(await evaluate("document.documentElement.dataset.glass"), "crystal");
    await click('header [data-mode="cream"]');
    assert.equal(await evaluate("document.documentElement.dataset.glass"), "cream");
    assert.equal(await evaluate(headingColor), lightInk);
    await shot("light-b");
    await size(390, 844);
    await shot("light-b-phone");
    await click('header [data-mode="crystal"]');
    await shot("light-a-phone");
    for (const [suffix, name] of [
      ["#dark", "frosted"],
      ["#b", "cream"],
      ["#a", "crystal"],
    ]) {
      await send("Page.navigate", { url: base + "/" + suffix });
      await wait(() => evaluate("document.documentElement.dataset.glass").then((value) => value === name));
    }
    await size(1440, 1000);
    await click("#adjust");
    await wait(() => evaluate('document.querySelector("#glass-settings").matches(":popover-open")'));
    await click('[data-mode="clear"]');
    assert.equal(await evaluate("document.documentElement.dataset.glass"), "clear");
    await shot("clear-settings");
    await click('[data-mode="frosted"]');
    assert.equal(await evaluate(headingColor), "rgb(226, 232, 240)", "Glass Dark UI uses light text");
    assert.equal(
      await evaluate('document.querySelector(`[data-mode="frosted"]`).textContent'),
      "Glass Dark UI",
    );
    assert.equal(
      await evaluate('getComputedStyle(document.querySelector("main"),"::before").maskComposite'),
      "exclude, exclude",
    );
    await click('[data-mode="cream"]');
    assert.equal(lightInk, await evaluate(headingColor), "Light glass keeps its original dark text");
    await click('[data-mode="frosted"]');
    await evaluate(`for (const [id, value] of [["blur", 14], ["opacity", 55]]) {
      const control = document.getElementById(id);
      control.value = value;
      control.dispatchEvent(new Event("input", {bubbles:true}));
    }`);
    const glassStyle = 'getComputedStyle(document.querySelector("main"))';
    assert.match(await evaluate(glassStyle + ".backdropFilter"), /blur\(14px\)/);
    assert.match(await evaluate(glassStyle + ".backgroundColor"), /0\.55/);
    await shot("glass");
    await send("Page.reload");
    await wait(() =>
      evaluate(
        '!!document.querySelector(".title") && !document.querySelector("#glass-settings").matches(":popover-open")',
      ),
    );
    assert.equal(await evaluate('document.querySelector("#blur").value'), "14");
    assert.equal(await evaluate('document.querySelector("#opacity").value'), "55");
    await click("#adjust");
    await click("#glass-settings [type=reset]");
    assert.match(await evaluate(glassStyle + ".backdropFilter"), /blur\(26px\)/);
    assert.match(await evaluate(glassStyle + ".backgroundColor"), /0\.6\)/);
    await click("#adjust");
    await shot("dark-board");
    await size(390, 844);
    await shot("dark-phone");
    await size(1440, 1000);
    await click("#adjust");
    await click('[data-mode="clear"]');
    assert.match(await evaluate(glassStyle + ".backdropFilter"), /blur\(4px\)/);
    assert.match(await evaluate(glassStyle + ".backgroundColor"), /0\.14/);
    await evaluate(`for (const el of document.querySelectorAll("#glass-settings input")) {
      el.value = 0;
      el.dispatchEvent(new Event("input", {bubbles:true}));
    }`);
    assert.match(await evaluate(glassStyle + ".backdropFilter"), /blur\(0px\)/);
    assert.match(await evaluate(glassStyle + ".backgroundColor"), /, 0\)/);
    await click("#glass-settings [type=reset]");
    assert.equal(await evaluate('document.querySelector("#opacity").value'), "14");
    await click("#adjust");
    await click("[data-filter=archive]");
    assert.equal(await evaluate('document.querySelectorAll(".row").length'), 2);
    await click("[data-filter=all]");
    await click('[data-preview^="010"]');
    assert.equal(await evaluate('document.querySelectorAll("article img").length'), 3);
    await shot("article");
    await size(390, 844);
    await shot("article-phone");
    await click("nav [data-view=review]");
    assert.ok(await evaluate('document.body.innerText.includes("Unrecorded")'));
    assert.equal(await evaluate('document.querySelectorAll("[data-command]").length'), 0);
    await click("[data-view=board]");
    await shot("board-phone");
    await evaluate(
      'const p=document.querySelector("#platform");p.value="lemon8";p.dispatchEvent(new Event("change"))',
    );
    assert.equal(await evaluate('document.querySelectorAll(".row").length'), 3);
    await click('[data-preview^="006"]');
    await click('[data-step="1"]');
    assert.match(await evaluate('document.querySelector(".phone").alt'), /02.png/);
    await shot("cards-phone");
    for (const skin of ["field", "pop", "graphite"]) {
      await click("[data-look=" + skin + "]");
      assert.ok((await evaluate('document.querySelector(".phone iframe").src')).includes("/" + skin + "/"));
      assert.match(await evaluate('document.querySelector(".phone iframe").src'), /card=2$/);
      assert.ok(await evaluate("document.documentElement.scrollWidth <= innerWidth"));
    }
    await shot("graphite-phone");
    await click("[data-command=render]");
    await wait(() => evaluate('!!document.querySelector(".log")'), 1200);
    assert.match(
      await evaluate('document.querySelector(".proof-tools").innerText'),
      /Temporary render · Graphite/,
    );
    await click("nav [data-view=review]");
    assert.equal(await evaluate('document.querySelector("[data-command=export]").disabled'), true);
    await click("[data-command=validate]");
    await wait(() => evaluate('!!document.querySelector(".log")'), 1200);
    assert.match(await evaluate('document.querySelector("[role=status]").innerText'), /completed · exit 0/);
    await click("[data-command=reset]");
    await wait(() => evaluate('!document.body.innerText.includes("temporary render")'));
    await click("nav [data-view=preview]");
    await size(1280, 960);
    await shot("cards");
    await click("nav [data-view=review]");
    await shot("review");
    for (const name of ["validate", "render", "validate"]) {
      await click("[data-command=" + name + "]");
      await wait(() => evaluate('!!document.querySelector(".log")'), 1200);
      const message = await evaluate('document.querySelector("[role=status]").innerText');
      assert.match(
        message,
        /completed · exit 0/,
        await evaluate('document.querySelector(".log").innerText.slice(0,900)'),
      );
      console.log(message);
    }
    assert.ok(await evaluate('document.body.innerText.includes("temporary render")'));
    await click("[data-command=reset]");
    await wait(() => evaluate('!document.body.innerText.includes("temporary render")'));
    const out = path.join(root, "content/006-keyboard-profile/outputs/lemon8");
    const cardsFile = path.join(out, "cards.json");
    const original = fs.readFileSync(cardsFile);
    const illustrated = JSON.parse(original);
    illustrated.theme = "keycap-pop-v1";
    illustrated.series = "Test";
    illustrated.cards = [{
      order: 1, template: "cover", eyebrow: "Test", title: "Test", lead: "Test", signal: "Test",
      footer: "Test", labels: ["Test"], claim_refs: ["test"], asset_refs: ["test"],
    }];
    fs.writeFileSync(cardsFile, JSON.stringify(illustrated));
    await click("#refresh");
    await wait(() => evaluate('document.body.innerText.includes("Invalid exports")'));
    await click("nav [data-view=preview]");
    assert.deepEqual(await evaluate('Array.from(document.querySelectorAll(".looks button"), b => b.textContent)'), ["Original"]);
    await click("[data-look=field]");
    await wait(() => evaluate('!!document.querySelector(".phone iframe")'));
    await shot("illustrated");
    await click("[data-look=off]");
    await click("nav [data-view=review]");
    fs.writeFileSync(cardsFile, original);
    await click("#refresh");
    await wait(() => evaluate('document.body.innerText.includes("Exports · Current")'));
    fs.appendFileSync(path.join(out, "cards.json"), " ");
    await click("#refresh");
    await wait(() => evaluate('document.body.innerText.includes("Stale exports")'));
    assert.ok(await evaluate('document.querySelector("[data-command=export]").disabled'));
    fs.unlinkSync(path.join(root, "exports/006-keyboard-profile/lemon8/006-keyboard-profile-lemon8-01.png"));
    await click("#refresh");
    await wait(() => evaluate('document.body.innerText.includes("Missing exports")'));
    await click("nav [data-view=preview]");
    assert.ok(await evaluate('document.body.innerText.includes("Missing card 1")'));
    const x = path.join(root, "content/010-agent-control/outputs/x-article");
    fs.unlinkSync(path.join(x, "review.md"));
    fs.appendFileSync(path.join(x, "article-draft.md"), '\n<img id="unsafe" src="https://example.invalid/">');
    await send("Page.reload");
    await wait(() => evaluate('!window.beforeReload && !!document.querySelector(".title")'));
    await click('[data-preview^="010"]');
    await wait(() => evaluate('document.body.innerText.includes("Missing review.md")'));
    assert.ok(
      await evaluate('document.body.innerText.includes("<img id=") && !document.querySelector("#unsafe")'),
    );

    const fill = (selector, value) =>
      evaluate(`{
      const control=document.querySelector(${JSON.stringify(selector)});
      control.value=${JSON.stringify(value)};
      control.dispatchEvent(new Event("input",{bubbles:true}));
    }`);
    const visible = (selector) =>
      wait(() => evaluate("!!document.querySelector(" + JSON.stringify(selector) + ")"));
    const submitted = async () => {
      await wait(() =>
        evaluate(
          '!document.querySelector("dialog[open]") || !!document.querySelector("dialog[open] [role=alert]")?.textContent',
        ),
      );
      assert.equal(
        await evaluate('document.querySelector("dialog[open] [role=alert]")?.textContent || ""'),
        "",
      );
    };
    await click('header [data-mode="cream"]');
    await size(1440, 1000);
    await click("nav [data-view=history]");
    await visible(".record");
    assert.equal(await evaluate('document.querySelectorAll(".record").length'), 8);
    async function alignedCards() {
      await evaluate("document.fonts.ready.then(()=>true)");
      const cards = await evaluate(`Array.from(document.querySelectorAll(".record"),el=>({
        width:el.offsetWidth,height:el.offsetHeight,top:el.offsetTop,
        actions:el.lastElementChild.getBoundingClientRect().bottom
      }))`);
      assert.ok(cards.length >= 4);
      for (const [index, card] of cards.entries()) {
        assert.ok(Math.abs(card.width - cards[0].width) <= 1, JSON.stringify(cards));
        const first = cards[index - (index % 2)];
        assert.equal(card.top, first.top);
        assert.equal(card.height, first.height);
        assert.ok(Math.abs(card.actions - first.actions) < 1);
      }
    }
    await alignedCards();
    await shot("history");
    await size(390, 844);
    await shot("history-phone");
    await size(1440, 1000);
    await click("nav [data-view=calendar]");
    await visible(".days");
    await click("[data-act=plan]");
    await fill("#activity [name=owner]", "006-keyboard-profile/lemon8");
    await fill("#activity [name=at]", "2025-04-03T12:30");
    await click("#activity .primary");
    await submitted();
    await visible("[data-drag]");
    await shot("calendar");
    await size(390, 844);
    await shot("month-phone");
    await size(1440, 1000);
    await evaluate(`{
      const drag=document.querySelector("[data-drag]");
      const dataTransfer=new DataTransfer();
      drag.dispatchEvent(new DragEvent("dragstart",{bubbles:true,dataTransfer}));
      document.querySelector('[data-ref="2025-04-04"]').dispatchEvent(new DragEvent("drop",{bubbles:true,dataTransfer}))
    }`);
    await visible('[data-ref="2025-04-04"] [data-drag]');
    await click("[data-ref=week]");
    assert.equal(await evaluate('document.querySelectorAll(".date").length'), 7);
    await size(390, 844);
    await shot("calendar-phone");
    await click("[data-act=link]");
    assert.equal(await evaluate('document.querySelectorAll("#activity").length'), 1);
    await fill("#activity [name=url]", "https://www.lemon8-app.com/@sample/111111");
    await fill("#activity [name=account]", "@sample");
    await fill("#activity [name=version]", "fixture-1");
    await fill("#activity [name=at]", "2025-04-04T13:30");
    await click("#activity [name=confirmed]");
    await click("#activity .primary");
    await submitted();
    await visible(".Posted");
    assert.equal(await evaluate('document.querySelectorAll("[data-drag]").length'), 0);
    // Plans use ISO timestamps, while reminders are calculated in milliseconds.
    for (const [date, reminder] of [["2025-04-11", "Day 7"], ["2025-05-04", "Day 30"]]) {
      for (const time of ["16:00", "09:00"]) {
        await click("[data-act=plan]");
        await fill("#activity [name=at]", date + "T" + time);
        await click("#activity .primary");
        await submitted();
      }
      assert.deepEqual(
        await evaluate('Array.from(document.querySelectorAll(".entry .event"), el => el.textContent)'),
        ["09:00 · Planned", "13:30 · " + reminder, "16:00 · Planned"],
      );
    }
    await click("nav [data-view=performance]");
    await visible(".growth");
    const due = () =>
      evaluate(
        `Array.from(document.querySelectorAll('.remind [data-ref="lemon8:111111"]'),el=>el.textContent)`,
      );
    assert.deepEqual(await due(), [
      "#006 · Lemon8 · Day 7 · 2025-04-11",
      "#006 · Lemon8 · Day 30 · 2025-05-04",
    ]);
    for (const [at, count] of [
      ["2025-04-11T14:00", "0"],
      ["2025-04-12T10:00", "125"],
    ]) {
      await click('[data-act=sample][data-ref="lemon8:111111"]');
      await fill("#activity [name=at]", at);
      await fill("#activity [name=Views]", count);
      await click("#activity .primary");
      await submitted();
    }
    assert.equal(await evaluate('document.querySelectorAll(".growth circle").length'), 2);
    assert.deepEqual(await due(), ["#006 · Lemon8 · Day 30 · 2025-05-04"]);
    assert.equal(
      await evaluate('document.querySelector("#lemon-entry").elements.post.value'),
      "lemon8:111111",
    );
    assert.equal(
      await evaluate('document.querySelector("#lemon-entry").textContent.includes("#002")'),
      false,
    );
    await click("#lemon-entry button");
    await visible("#activity .counts");
    await shot("lemon-manual-phone");
    await click("#activity .primary");
    assert.match(await evaluate('document.querySelector("#activity [role=alert]").textContent'), /อย่างน้อย/);
    await fill("#activity [name=at]", "2025-04-13T12:00");
    await fill("#activity [name=Saves]", "0");
    await fill("#activity [name=Likes]", "34");
    await fill("#activity [name=Shares]", "8");
    await fill("#activity [name=Comments]", "2");
    await click("#activity .primary");
    await submitted();
    assert.match(await evaluate('document.querySelector(".planner [role=status]").textContent'), /#006/);
    const history = await (await fetch(base + "/api/activity")).json();
    assert.deepEqual(history.posts.find((p) => p.id === "lemon8:111111").samples.at(-1).values, {
      Saves: 0,
      Likes: 34,
      Shares: 8,
      Comments: 2,
    });
    await shot("performance-phone");
    await size(1440, 1000);
    await alignedCards();
    assert.ok(await evaluate('document.querySelector(".growth").offsetHeight <= 52'));
    await shot("performance");
    await click("nav [data-view=history]");
    await visible(".record");
    assert.equal(await evaluate('document.querySelectorAll(".record").length'), 9);
    await click("nav [data-view=board]");
    await click('header [data-mode="cream"]');
    await click("[data-layout=kanban]");
    assert.equal(await evaluate('document.querySelectorAll(".tile").length'), 8);
    await shot("kanban-filtered");
    await click("[data-filter=archive]");
    assert.equal(await evaluate('document.querySelectorAll(".tile").length'), 2);
    await click("[data-filter=all]");
    await click("[data-layout=table]");
    await click("#new-content");
    await fill("#create [name=title]", "ทดสอบ AI");
    await fill("#create [name=slug]", "editor-test");
    await fill("#create [name=series]", "AI");
    await click("#create button");
    await visible("#markdown");
    await fill("#markdown", "# บทความ\n\n**ตัวอย่าง** <img id=evil>");
    assert.ok(await evaluate('!!document.querySelector("#proof strong")&&!document.querySelector("#evil")'));
    await shot("editor-escape");
    await fill(
      "#markdown",
      "# บทความ AI\n\n## จุดเริ่มต้นของงาน\n\nเลือกร่างที่ต้องการแก้ แล้วตรวจ **ข้อความสำคัญ** ได้จากตัวอย่างด้านข้างทันที",
    );
    await shot("editor");
    await click("#editor .primary");
    await submitted();
    await visible("#item");
    await wait(() => evaluate('document.querySelector("#item")?.value.startsWith("011-")'));
    assert.match(
      fs.readFileSync(path.join(root, "content/011-editor-test/outputs/x-article/article-draft.md"), "utf8"),
      /บทความ/,
    );
    await click('[data-edit="feed-post.md"]');
    await visible("#markdown");
    await fill("#markdown", "Feed post test");
    await click("#editor .primary");
    await submitted();
    await visible('[data-copy="feed-post.md"]');
    await send("Emulation.setFocusEmulationEnabled", { enabled: true });
    await send("Browser.grantPermissions", {
      origin: base,
      permissions: ["clipboardReadWrite", "clipboardSanitizedWrite"],
    });
    async function copied(file) {
      await send("Runtime.evaluate", {
        expression: `document.querySelector('[data-copy="${file}"]').click()`,
        userGesture: true,
      });
      await wait(() => evaluate('document.querySelector("#copy-status").textContent.startsWith("Copied")'));
      return evaluate("navigator.clipboard.readText()");
    }
    assert.equal(await copied("feed-post.md"), "Feed post test");
    assert.match(await copied("article-draft.md"), /บทความ/);
    await click("nav [data-view=board]");
    await click('[data-preview^="004"]');
    const caption = await copied("caption.md");
    assert.match(caption, /#MechanicalKeyboard/);
    assert.doesNotMatch(caption, /Claim\/source notes|claim ledger/);
    await click('[data-edit="cards.json"]');
    await visible("[data-field=title]");
    await fill("[data-field=title]", "Revised cover");
    await click("#editor .primary");
    await submitted();
    await wait(() => evaluate('document.querySelector("#item")?.value.startsWith("012-")'));
    assert.equal(
      JSON.parse(
        fs.readFileSync(path.join(root, "content/012-keyboard-switch-revision/outputs/lemon8/cards.json")),
      ).cards[0].title,
      "Revised cover",
    );
    await size(390, 844);
    await click("nav [data-view=board]");
    await click("#new-content");
    await fill("#create [name=title]", "Keyboard sample");
    await fill("#create select", "lemon8");
    await fill("#create [name=series]", "KB");
    await click("#create button");
    await visible("[data-field=title]");
    await fill("[data-field=title]", "Cover test");
    await click("#add-card");
    await fill("[data-field=title]", "Card two");
    assert.equal(await evaluate('document.querySelector("#proof h2").textContent'), "Card two");
    await shot("card-editor-phone");
    await click("#editor .primary");
    await submitted();
    await wait(() => evaluate('document.querySelector("#item")?.value.startsWith("013-")'));
    assert.equal(await evaluate('document.querySelectorAll(".paper").length'), 2);
    await click("nav [data-view=board]");
    await click("[data-layout=kanban]");
    assert.equal(await evaluate('document.querySelectorAll(".tile").length'), 11);
    for (const [prefix, number] of [
      ["011", "AI-008"],
      ["012", "KB-003"],
      ["013", "KB-004"],
    ]) {
      assert.ok(
        await evaluate(
          `document.querySelector('.tile [data-preview^="${prefix}"] small').textContent.startsWith("${number} · #${prefix}")`,
        ),
      );
    }
    await shot("kanban-phone");
    await size(1440, 1000);
    await shot("kanban");
    await click('[data-preview^="013"]');
    await click('[data-edit="caption.md"]');
    await visible("#markdown");
    await fill(
      "#markdown",
      "# Caption\n\n## Publish copy\n\nPublic text\n\n## Claim/source notes\n\nNot for posting\n\n## Disclosure or attribution copy\n\nImage credit",
    );
    assert.equal(await evaluate('document.querySelector("#proof").textContent'), "Public textImage credit");
    await click("#editor .primary");
    await submitted();
    await visible('[data-copy="caption.md"]');
    assert.equal(await copied("caption.md"), "Public text\n\nImage credit");
    await click('[data-edit="caption.md"]');
    await visible("#markdown");
    await fill("#markdown", "Unsaved edits");
    const captionFile = path.join(root, "content/013-keyboard-sample/outputs/lemon8/caption.md");
    fs.writeFileSync(captionFile, "External edits");
    await click("#editor .primary");
    await wait(() =>
      evaluate('document.querySelector("#editor [role=alert]")?.textContent.includes("changed")'),
    );
    assert.equal(await evaluate('document.querySelector("#markdown").value'), "Unsaved edits");
    assert.equal(fs.readFileSync(captionFile, "utf8"), "External edits");
  },
);
