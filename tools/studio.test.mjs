import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { once } from "node:events";
import { execFileSync } from "node:child_process";
import { catalog, inspect } from "../studio/catalog.mjs";
import { studio } from "../studio/server.mjs";
const repo = path.resolve(import.meta.dirname, "..");
const id = "006-keyboard-profile";
const out = "content/" + id + "/outputs/lemon8/";
const exp = "exports/" + id + "/lemon8/";
function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "studio-fixture-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const dir of ["content/" + id, "exports/" + id, "platforms", "channels/tech/design/themes"]) {
    fs.cpSync(path.join(repo, dir), path.join(root, dir), {
      recursive: true,
      filter: (src) => path.basename(src) !== "activity.json",
    });
  }
  return root;
}
async function api(t, root) {
  const server = studio(root).listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const origin = "http://127.0.0.1:" + server.address().port;
  const get = (url) => fetch(origin + url);
  const post = (cmd, version, extra = {}, item = id) =>
    fetch(origin + "/api/" + cmd + "/" + item, {
      method: "POST",
      headers: { origin, "x-studio": "1", "if-match": version, ...extra },
    });
  return { get, post, origin };
}
test("board separates archive and recorded approval from verification and rights", (t) => {
  const rows = catalog(repo);
  assert.deepEqual(
    rows.filter((x) => x.state === "archived").map((x) => x.id),
    ["003-mcp", "002-ai-agent"],
  );
  const published = rows.find((x) => x.id === "010-agent-control");
  assert.equal(published.state, "published");
  assert.equal(published.core, "published");
  assert.equal(published.pending, 10);
  assert.equal(published.checks.rights_checked, "Unrecorded");
  assert.equal(published.status, "not-recorded");

  // Keep the previous pre-publication case independent of the live publication record.
  const root = fixture(t);
  const dir = "content/010-agent-control";
  fs.cpSync(path.join(repo, dir), path.join(root, dir), { recursive: true });
  const file = path.join(root, dir, "outputs/x-article/package.yaml");
  const draft = fs
    .readFileSync(file, "utf8")
    .replace(/^state: published$/m, "state: ready-to-publish")
    .replace(/^  (published_at|url): .+$/gm, "  $1: null");
  fs.writeFileSync(file, draft);
  const x = inspect(root, "010-agent-control", "x-article").row;
  assert.equal(x.state, "ready-to-publish");
  assert.equal(x.checks.human_editorial_approval, "Passed");
  assert.equal(x.checks.rights_checked, "Unrecorded");
  assert.equal(x.status, "not-recorded");
  assert.equal(x.canExport, false);
  assert.equal(x.images.length, 3);
  assert.ok(rows.find((x) => x.id.startsWith("001")).warnings.length);
});
test("missing review, stale model, missing PNG and invalid JSON block export", (t) => {
  const root = fixture(t);
  const item = () => inspect(root, id, "lemon8").row;
  assert.equal(item().canExport, true);
  fs.unlinkSync(path.join(root, out, "review.md"));
  assert.ok(item().issues.includes("Missing review.md"));
  assert.equal(item().canExport, false);
  fs.appendFileSync(path.join(root, out, "cards.json"), " ");
  assert.equal(item().exports, "Stale");
  fs.unlinkSync(path.join(root, exp, item().images[1]));
  assert.equal(item().exports, "Missing");
  assert.equal(item().images[1], null);
  fs.writeFileSync(path.join(root, out, "cards.json"), "{");
  assert.equal(item().invalid, true);
  assert.ok(!item().validatable);
});
test("unsafe card data paths, links and non-package files are not served", async (t) => {
  const root = fixture(t);
  const { get, post } = await api(t, root);
  const item = () => inspect(root, id, "lemon8").row;
  const file = path.join(root, exp, item().images[0]);
  fs.unlinkSync(file);
  fs.symlinkSync(path.join(root, "platforms/lemon8.yaml"), file);
  assert.equal(item().invalid, true);
  assert.equal((await get("/image/" + id + "/lemon8/" + path.basename(file))).status, 404);
  for (const route of [
    "/package.json",
    "/.git/config",
    "/image/" + id + "/lemon8/%2e%2e%2fpackage.yaml",
    "/image/" + id + "/lemon8/random.png",
  ])
    assert.equal((await get(route)).status, 404);
  fs.appendFileSync(path.join(root, out, "package.yaml"), "\nrender_data: ../../../../outside.json\n");
  assert.match(item().issues[0], /Unsupported package path/);
  assert.equal((await post("validate", "bad", {}, "006-bad%2F..")).status, 403);
});
test("origin, command, archive and changed snapshot guards", async (t) => {
  const root = fixture(t);
  const { post } = await api(t, root);
  const item = () => inspect(root, id, "lemon8").row;
  const v = item().version;
  for (const headers of [
    { origin: "http://other.invalid" },
    { "x-studio": "0" },
    { "sec-fetch-site": "cross-site" },
  ])
    assert.equal((await post("validate", v, headers)).status, 403);
  assert.equal((await post("publish", v)).status, 403);
  fs.appendFileSync(path.join(root, out, "caption.md"), "\n");
  assert.equal((await post("export", v)).status, 409);
  const pkg = path.join(root, out, "package.yaml");
  fs.writeFileSync(pkg, fs.readFileSync(pkg, "utf8").replace("ready-to-publish", "archived"));
  for (const cmd of ["render", "validate", "export"])
    assert.equal((await post(cmd, item().version)).status, 409);
});
test("ZIP requires genuine npm validation and does not change files or approvals", async (t) => {
  const root = fixture(t);
  const { post } = await api(t, root);
  const item = () => inspect(root, id, "lemon8").row;
  const v = item().version;
  const zip = await post("export", v);
  assert.equal(zip.status, 200);
  const dest = path.join(root, "test.zip");
  fs.writeFileSync(dest, Buffer.from(await zip.arrayBuffer()));
  const entries = execFileSync("/usr/bin/unzip", ["-Z1", dest], { encoding: "utf8" }).trim().split("\n");
  assert.deepEqual(entries, [...item().images, "render-manifest.json", "caption.md", "package.yaml"]);
  assert.equal(item().version, v);
  const pkg = path.join(root, out, "package.yaml");
  fs.writeFileSync(
    pkg,
    fs.readFileSync(pkg, "utf8").replace("rights_checked: true", "rights_checked: false"),
  );
  const blocked = item();
  assert.equal(blocked.canExport, false);
  assert.equal((await post("export", blocked.version)).status, 403);
  const failed = await (await post("validate", blocked.version)).json();
  assert.equal(failed.exit, 1);
  assert.match(failed.log, /rights_checked/);
  assert.equal(item().version, blocked.version);
});
test("invalid manifest is flagged and can be regenerated", (t) => {
  const root = fixture(t);
  fs.writeFileSync(path.join(root, exp, "render-manifest.json"), "{");
  const row = inspect(root, id, "lemon8").row;
  assert.equal(row.exports, "Invalid");
  assert.equal(row.renderable, true);
  assert.equal(row.canExport, false);
});

async function draftFixture(t) {
  const root = fixture(t);
  fs.cpSync(path.join(repo, "templates"), path.join(root, "templates"), { recursive: true });
  const { get } = await api(t, root);
  const origin = new URL((await get("/")).url).origin;
  const write = (data, headers = {}) =>
    fetch(origin + "/api/draft", {
      method: "POST",
      headers: { origin, "content-type": "application/json", "x-studio": "1", ...headers },
      body: JSON.stringify(data),
    });
  const open = async (item) => (await get("/api/draft/" + item.id + "/" + item.platform)).json();
  return { root, write, open, get };
}
const newX = { action: "create", title: "ทดสอบ AI", slug: "test-ai", platform: "x-article" };

const inventory = [
  "001-keyboard-layout",
  "002-ai-agent",
  "003-mcp",
  "004-keyboard-switch",
  "005-agent-autoloop",
  "006-keyboard-profile",
  "007-agent-mistakes-checks",
  "008-ai-skill",
  "009-workflow-vs-agent",
  "010-agent-control",
  "011-first-skill",
  "012-mcp-now",
  "013-context",
  "014-multi-ai",
  "015-agent-vs-agentic",
  "016-dev-roles-2027",
  "017-weekly-ai-2026-12-28",
  "018-keycap-fit",
];

test("Studio numbers the 18 stories by series across archives and platforms, preserving IDs", async (t) => {
  const { root, get, write, open } = await draftFixture(t);
  fs.mkdirSync(path.join(root, "studio"));
  fs.copyFileSync(path.join(repo, "studio/series.json"), path.join(root, "studio/series.json"));
  for (const name of inventory) fs.mkdirSync(path.join(root, "content", name), { recursive: true });
  fs.mkdirSync(path.join(root, "content/003-mcp/outputs/lemon8"), { recursive: true });
  fs.mkdirSync(path.join(root, "content/003-mcp/outputs/x-article"));
  const rows = await (await get("/api/items")).json();
  assert.equal(rows.length, 19);
  const labels = new Map(rows.map((r) => [r.id, r.seriesId]));
  assert.deepEqual(
    inventory.map((name) => labels.get(name)),
    [
      "KB-001",
      "AI-001",
      "AI-002",
      "KB-002",
      "AI-003",
      "KB-003",
      "AI-004",
      "AI-005",
      "AI-006",
      "AI-007",
      "AI-008",
      "AI-009",
      "AI-010",
      "AI-011",
      "AI-012",
      "AI-013",
      "AI-014",
      "KB-004",
    ],
  );
  assert.equal(rows.filter((r) => r.seriesId === "AI-002").length, 2);
  assert.equal(new Set(labels.values()).size, 18);
  assert.equal(rows.find((r) => r.id === id).canExport, true);
  assert.equal((await write({ ...newX, series: "KB-003" })).status, 400);
  const first = await (await write({ ...newX, platform: "lemon8", series: "AI" })).json();
  assert.equal(first.id, "019-test-ai");
  const second = await (await write({ ...newX, slug: "kb", series: "KB" })).json();
  assert.equal(second.id, "020-kb");
  const original = { id, platform: "lemon8" };
  const { docs, revision } = await open(original);
  const copy = await (
    await write({
      ...original,
      action: "copy",
      slug: "profile-copy",
      title: "Copy",
      revision,
      file: "caption.md",
      text: "Copy",
      cards: JSON.parse(docs["cards.json"]).cards.map(() => ({})),
    })
  ).json();
  const after = catalog(root);
  assert.deepEqual(
    [first, second, copy].map((x) => after.find((r) => r.id === x.id).seriesId),
    ["AI-015", "KB-005", "KB-006"],
  );
  assert.equal((await open(original)).revision, revision);
});

test("A partial catalog reserves missing numbers and rejects conflicting series metadata", async (t) => {
  const { root, write } = await draftFixture(t);
  fs.mkdirSync(path.join(root, "studio"));
  const map = path.join(root, "studio/series.json");
  fs.writeFileSync(
    map,
    JSON.stringify([
      ["AI-014", "017-weekly"],
      ["KB-004", "018-keycap-fit"],
    ]),
  );
  const created = await (await write({ ...newX, series: "KB" })).json();
  assert.equal(created.id, "019-test-ai");
  const rows = catalog(root);
  assert.equal(rows.find((r) => r.id === created.id).seriesId, "KB-005");
  assert.equal(rows.find((r) => r.id === id).seriesId, undefined);
  for (const conflict of [
    [["KB-005", id]],
    [
      ["AI-001", id],
      ["KB-001", id],
    ],
    [
      ["KB-001", id],
      ["KB-001", "007-two"],
    ],
    [["KB-001", "6-other"]],
    [["KB-000", id]],
    [["AI-01", id]],
    [["OTHER-001", id]],
  ]) {
    fs.writeFileSync(map, JSON.stringify(conflict));
    assert.equal((await write({ ...newX, slug: "blocked", series: "AI" })).status, 409);
    assert.ok(catalog(root).every((r) => r.seriesError && !r.seriesId));
  }
});

test("New content is unique and unapproved, and stale draft saves fail closed", async (t) => {
  const { root, write, open } = await draftFixture(t);
  const created = await (await write(newX)).json();
  assert.deepEqual(created, { id: "007-test-ai", platform: "x-article" });
  assert.equal((await write(newX)).status, 409);
  const row = inspect(root, created.id, created.platform).row;
  assert.equal(row.title, newX.title);
  assert.equal(row.checks.human_editorial_approval, "Pending");
  assert.equal(row.state, "draft");
  assert.equal(row.status, "pending-human-review");
  assert.equal(row.canExport, false);
  const { revision } = await open(created);
  const update = { ...created, action: "save", revision, file: "article-draft.md", text: "บทความ" };
  assert.equal((await write(update)).status, 200);
  assert.equal((await write({ ...update, text: "stale" })).status, 409);
  assert.equal((await open(created)).docs[update.file], "บทความ");
  const current = await open(created);
  const pkg = path.join(root, "content", created.id, "outputs/x-article/package.yaml");
  fs.appendFileSync(pkg, "\n# external edit\n");
  assert.equal((await write({ ...update, revision: current.revision })).status, 409);
});
test("Draft endpoint rejects invalid origin, path and metadata writes, including linked targets", async (t) => {
  const { write, open, root } = await draftFixture(t);
  for (const headers of [
    { origin: "https://invalid.example" },
    { "x-studio": "0" },
    { "sec-fetch-site": "cross-site" },
  ])
    assert.equal((await write(newX, headers)).status, 403);
  for (const extra of [
    { slug: "../../test" },
    { title: "title\nstate: published" },
    { platform: "../core" },
    { title: "" },
  ])
    assert.equal((await write({ ...newX, ...extra })).status, 400);
  const created = await (await write(newX)).json();
  const { revision } = await open(created);
  const update = { ...created, action: "save", revision, text: "replace" };
  for (const file of ["package.yaml", "review.md", "../../core/verification.md", "cards.json"])
    assert.equal((await write({ ...update, file })).status, 400);
  const base = path.join(root, "content", created.id, "outputs/x-article");
  const target = path.join(base, "feed-post.md");
  const pkg = path.join(base, "package.yaml");
  const before = fs.readFileSync(pkg);
  fs.unlinkSync(target);
  fs.symlinkSync(pkg, target);
  const blocked = await write({ ...update, file: "feed-post.md" });
  assert.ok(!blocked.ok);
  assert.deepEqual(fs.readFileSync(pkg), before);
});
test("Approved originals are protected and copies start with fresh checks", async (t) => {
  const { write, open, get, root } = await draftFixture(t);
  const original = { id, platform: "lemon8" };
  const { revision, docs, editable } = await open(original);
  assert.equal(editable, false);
  const edit = { ...original, file: "caption.md", revision, action: "save", text: "changed" };
  assert.equal((await write(edit)).status, 403);
  const copy = await write({
    ...edit,
    action: "copy",
    slug: "new-profile",
    title: "Revision",
    cards: JSON.parse(docs["cards.json"]).cards.map(() => ({})),
  });
  assert.equal(copy.status, 200);
  const created = await copy.json();
  const draft = await open(created);
  assert.equal(draft.editable, true);
  assert.equal(draft.docs["caption.md"], "changed");
  assert.equal((await open(original)).revision, revision);
  const model = JSON.parse(draft.docs["cards.json"]);
  assert.equal(model.content_id, created.id);
  assert.deepEqual(model.cards[0].asset_refs, []);
  const pkg = path.join(root, out, "package.yaml");
  fs.writeFileSync(pkg, fs.readFileSync(pkg, "utf8").replace("ready-to-publish", "archived"));
  assert.equal((await get("/api/draft/" + id + "/lemon8")).status, 403);
  assert.equal((await write(edit)).status, 403);
});
test("Card writes allow just text and keep pending gates and render metadata intact", async (t) => {
  const { write, open, root } = await draftFixture(t);
  const item = await (await write({ ...newX, platform: "lemon8", slug: "compact" })).json();
  const { revision } = await open(item);
  const edit = { ...item, revision, action: "save", file: "cards.json" };
  for (const card of [
    { order: 9 },
    { assets: ["../outside"] },
    { claim_refs: ["fake"] },
    { title: "<script>" },
  ])
    assert.equal((await write({ ...edit, cards: [card] })).status, 400);
  assert.equal(
    (await write({ ...edit, cards: [{ title: "New title" }, { title: "Second card" }] })).status,
    200,
  );
  const row = inspect(root, item.id, item.platform).row;
  assert.equal(row.canExport, false);
  assert.equal(row.draftCards[1].order, 2);
  assert.equal(row.draftCards[0].title, "New title");
  assert.equal(row.checks.human_editorial_approval, "Pending");
});

test("publication history, repeated posts, samples and rescheduling are local and revision checked", async (t) => {
  const root = fixture(t);
  const owner = id + "/lemon8";
  const file = path.join(root, out, "package.yaml");
  const original = fs.readFileSync(file, "utf8");
  const archive = "002-ai-agent";
  fs.cpSync(path.join(repo, "content", archive), path.join(root, "content", archive), { recursive: true });
  const { get, origin } = await api(t, root);
  const load = async () => (await get("/api/activity")).json();
  let data = await load();
  assert.equal(data.posts.length, 1);
  const send = async (body, status = 200, source = origin) => {
    const response = await fetch(origin + "/api/activity", {
      method: "POST",
      headers: { "content-type": "application/json", origin: source, "x-studio": "1" },
      body: JSON.stringify({ owner, revision: data.revision, ...body }),
    });
    const result = await response.json();
    assert.equal(response.status, status, result.log);
    if (status === 200) data = result;
  };
  const plan = { type: "plan", at: "2024-03-01T15:00:00Z" };
  await send(plan, 403, "https://example.org");
  await send({ ...plan, owner: "../test" }, 403);
  await send({ ...plan, owner: archive + "/lemon8" }, 403);
  await send({ ...plan, at: "bad" }, 400);
  const old = data.revision;
  await send(plan);
  await send({ ...plan, revision: old }, 409);
  const planId = data.plans[0].id;
  await send({ ...plan, plan: planId, at: "2024-03-02T15:00:00Z" });
  assert.equal(data.plans.length, 1);
  assert.equal(data.plans[0].at, "2024-03-02T15:00:00Z");
  const post = {
    type: "post",
    url: "https://www.lemon8-app.com/@test/123",
    account: "@test",
    version: "v1",
    at: "2024-03-03T12:00:00Z",
    confirmed: true,
  };
  await send({ ...post, confirmed: false }, 400);
  await send({ ...post, url: "javascript:alert(1)" }, 400);
  await send({ ...post, url: "https://x.com/test/status/123" }, 400);
  await send({ ...post, plan: planId });
  assert.equal(data.plans.length, 0);
  await send({ ...post, url: post.url + "?region=th" }, 409);
  await send({ ...post, url: post.url + "4" });
  assert.equal(data.posts.length, 3);
  const sample = { type: "sample", post: "lemon8:123", at: "2024-03-10T12:00:00Z", values: { Views: 0 } };
  await send({ ...sample, values: { Views: -1 } }, 400);
  await send({ ...sample, values: {} }, 400);
  await send({ ...sample, at: plan.at }, 400);
  await send(sample);
  await send(sample, 409);
  await send({ ...sample, values: { Likes: 1 }, at: "2024-04-12T12:00:00Z" });
  const posts = (await load()).posts;
  assert.deepEqual(
    posts.find((p) => p.id === sample.post).samples.map((s) => s.values),
    [{ Views: 0 }, { Likes: 1 }],
  );
  assert.equal(posts.find((p) => p.id === "lemon8:1234").samples.length, 0);
  assert.equal(fs.readFileSync(file, "utf8"), original);
  await send(plan);
  await send({ type: "cancel", at: plan.at, plan: data.plans[0].id });
  assert.equal(data.plans.length, 0);
  fs.appendFileSync(file, "\n");
  await send(plan, 409);
  const ledger = path.join(root, out, "activity.json");
  fs.unlinkSync(ledger);
  fs.symlinkSync(file, ledger);
  await send(plan, 500);
  assert.equal(fs.readFileSync(file, "utf8"), original + "\n");
});

test("recording a publication protects previously editable drafts", async (t) => {
  const root = fixture(t);
  const { openDraft, writeDraft } = await import("../studio/drafts.mjs");
  const { activity } = await import("../studio/activity.mjs");
  fs.cpSync(path.join(repo, "templates"), path.join(root, "templates"), { recursive: true });
  const platform = "x-article";
  const created = writeDraft(root, {
    action: "create",
    title: "Activity sample",
    slug: "activity",
    platform,
  });
  const before = openDraft(root, created.id, platform);
  assert.ok(before.editable);
  activity(root, {
    revision: activity(root).revision,
    owner: created.id + "/" + platform,
    type: "post",
    at: "2024-03-10T12:00:00Z",
    url: "https://x.com/sample/status/123",
    version: "v1",
    account: "@sample",
    confirmed: true,
  });
  assert.equal(openDraft(root, created.id, platform).editable, false);
  assert.throws(
    () =>
      writeDraft(root, {
        action: "save",
        id: created.id,
        platform,
        file: "article-draft.md",
        text: "edited",
        revision: before.revision,
      }),
    /changed/,
  );
});

test("a later YAML publication matching Studio history keeps the same post and its snapshots", async (t) => {
  const root = fixture(t);
  const { activity } = await import("../studio/activity.mjs");
  const owner = id + "/lemon8";
  const at = "2024-01-01T00:00:00Z";
  const url = "https://www.lemon8-app.com/@sample/456";
  const save = (event) => activity(root, { owner, revision: activity(root).revision, ...event });
  save({ type: "post", confirmed: true, at, url, account: "@sample", version: "v1" });
  save({ type: "sample", at, post: "lemon8:456", values: { Views: 4 } });
  const file = path.join(root, out, "package.yaml");
  fs.writeFileSync(
    file,
    fs
      .readFileSync(file, "utf8")
      .replace('target_account: ""', 'target_account: "@sample"')
      .replace("published_at: null", 'published_at: "' + at + '"')
      .replace("url: null", 'url: "' + url + '"'),
  );
  const book = activity(root);
  assert.equal(book.posts.length, 1);
  assert.equal(book.posts[0].samples[0].values.Views, 4);
});

test("Card themes use versioned sandbox previews without changing the package", async (t) => {
  const root = fixture(t);
  const { get, post } = await api(t, root);
  const row = () => inspect(root, id, "lemon8").row;
  const { version } = row();
  const proof = (theme, n = 1, v = version) => get("/proof/" + id + "/" + theme + "/" + v + "?card=" + n);
  for (const skin of ["field", "pop", "graphite"]) {
    const res = await proof(skin, 2);
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-security-policy"), /sandbox allow-scripts; default-src 'none'/);
    const page = await res.text();
    assert.match(page, /data:font\/woff2;base64/);
    assert.ok(!page.includes("__CARD_DATA__"));
    assert.equal(page.includes('dataset.skin="' + skin + '"'), skin !== "field");
  }
  assert.equal(row().version, version);
  for (const response of [
    await proof("blue"),
    await proof("pop", 999),
    await proof("graphite", 1, "0".repeat(64)),
    await proof("..%2Ffield"),
    await post("render", version, { "x-card-theme": "../bad" }),
    await post("export", version, { "x-card-theme": "pop" }),
  ])
    assert.ok([403, 404].includes(response.status));
  const pkg = path.join(root, out, "package.yaml");
  fs.writeFileSync(pkg, fs.readFileSync(pkg, "utf8").replace("ready-to-publish", "archived"));
  assert.equal((await proof("pop", 1, row().version)).status, 403);
});

function previewModel(root, theme, template) {
  const model = {
    theme, series: "Test", series_label: "Test", profiles: ["Test"],
    cards: [{
      order: 1, template, eyebrow: "Test", title: "Test", lead: "Test", signal: "Test", footer: "Test",
      labels: ["Test"], claim_refs: ["test"], asset_refs: ["test"],
      viz_label: "Test", path_label: "Test", loop_label: "Test",
    }],
  };
  fs.writeFileSync(path.join(root, out, "cards.json"), JSON.stringify(model));
  const { row } = inspect(root, id, "lemon8");
  assert.equal(row.renderable, true, row.issues.join(", "));
  return row;
}

test("Live preview inlines the AI template's own stylesheet", async (t) => {
  const root = fixture(t);
  const { get } = await api(t, root);
  const theme = "ai-signal-map-v1";
  const row = previewModel(root, theme, "cover-loop");
  const css = fs.readFileSync(path.join(root, "channels/tech/design/themes", theme, "tokens.css"), "utf8");
  const response = await get(`/proof/${id}/field/${row.version}?card=1`);
  assert.equal(response.status, 200);
  const html = await response.text();
  const embedded = css.replace(/\.\.\/\.\.\/\.\.\/\.\.\/\.\.\/(node_modules\/[^'"]+\.woff2)/g, (_, font) =>
    "data:font/woff2;base64," + fs.readFileSync(path.join(repo, font)).toString("base64"),
  );
  assert.ok(html.includes("<style>" + embedded + "</style>"), "missing AI stylesheet or embedded fonts");
  assert.doesNotMatch(html, /href="tokens\.css"/);
});

test("Live preview offers only original artwork on fixed-layout templates", async (t) => {
  const root = fixture(t);
  const { get, post } = await api(t, root);
  for (const theme of ["connection-graphite-v1", "keycap-graphite-v1", "keycap-pop-v1", "sound-keycap-pop-v1"]) {
    const row = previewModel(root, theme, "cover");
    const proof = (skin) => get(`/proof/${id}/${skin}/${row.version}?card=1`);
    assert.equal((await proof("field")).status, 200);
    for (const skin of ["pop", "graphite"]) {
      assert.equal((await proof(skin)).status, 403);
      assert.equal((await post("render", row.version, { "x-card-theme": skin })).status, 403);
    }
    assert.deepEqual(row.skins, ["field"], theme);
  }
});
