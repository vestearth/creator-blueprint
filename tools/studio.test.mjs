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
    fs.cpSync(path.join(repo, dir), path.join(root, dir), { recursive: true });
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
  return { get, post };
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
  const draft = fs.readFileSync(file, "utf8")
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
