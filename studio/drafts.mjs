import fs from "node:fs";
import path from "node:path";
import { createHash, randomUUID } from "node:crypto";
import { idPattern, list, read, safe, seriesIndex } from "./catalog.mjs";
import { parsePackageYaml } from "../tools/lib/lemon8.mjs";

const platforms = {
  "x-article": ["article-draft.md", "feed-post.md"],
  lemon8: ["caption.md", "cards.json"],
};
const fields = ["eyebrow", "title", "lead", "body", "signal", "footer", "note"];
function check(ok, message = "Invalid draft request", status = 400) {
  if (!ok) throw Object.assign(new Error(message), { status });
}
export async function payload(req) {
  check(req.headers["content-type"] === "application/json");
  const chunks = [];
  let length = 0;
  for await (const chunk of req) {
    length += chunk.length;
    check(length <= 512 * 1024, "Draft exceeds 512 KiB", 413);
    chunks.push(chunk);
  }
  let data;
  try {
    data = JSON.parse(Buffer.concat(chunks));
  } catch {
    check(false);
  }
  check(data && typeof data === "object" && !Array.isArray(data));
  return data;
}
function template(root, file) {
  const body = read(root, "templates/" + file);
  check(body, "Missing template " + file, 409);
  return body.toString();
}
function source(root, id, platform) {
  check(
    typeof id === "string" &&
      idPattern.test(id) &&
      typeof platform === "string" &&
      Object.hasOwn(platforms, platform),
  );
  const base = "content/" + id + "/outputs/" + platform + "/";
  const raw = read(root, base + "package.yaml");
  check(raw, "Package missing", 404);
  const pkg = parsePackageYaml(raw.toString());
  check(pkg.platform === platform && pkg.state !== "archived", "Read-only package", 403);
  const hash = createHash("sha256").update(raw);
  hash.update(JSON.stringify(read(root, base + "review.md")?.toString() ?? null));
  const docs = {};
  for (const name of platforms[platform]) {
    const content = read(root, base + name)?.toString() ?? null;
    hash.update(JSON.stringify([name, content]));
    docs[name] = content;
  }
  const ledger = read(root, base + "activity.json")?.toString() ?? "[]";
  hash.update(ledger);
  const editable =
    !JSON.parse(ledger).some((event) => event.type === "post") &&
    pkg.state === "draft" &&
    !!pkg.checks &&
    pkg.checks.human_editorial_approval === false &&
    Object.values(pkg.checks).every((value) => value === false || value === null) &&
    !pkg.publication?.published_at &&
    !pkg.publication?.url &&
    !pkg.publication?.article_url;
  return { base, docs, editable, revision: hash.digest("hex") };
}
export function openDraft(root, id, platform) {
  const { docs, editable, revision } = source(root, id, platform);
  return { docs, editable, revision };
}
function checkBody(text) {
  check(
    typeof text === "string" && !text.includes("\0") && Buffer.byteLength(text) <= 400000,
    "Invalid or oversized text",
  );
}
function cardModel(root, raw, updates, copy) {
  const model = JSON.parse(raw);
  check(
    Array.isArray(updates) && updates.length >= model.cards.length && updates.length <= 50,
    "Invalid card count",
  );
  const starter = JSON.parse(template(root, "lemon8/cards.json"));
  if (updates.length > model.cards.length)
    check(model.theme === starter.theme, "Only standard cards can be added");
  model.cards = updates.map((changes, i) => {
    const card = model.cards[i] ?? { ...starter.cards[0], order: i + 1, role: "explainer" };
    check(changes && typeof changes === "object" && !Array.isArray(changes));
    for (const [field, value] of Object.entries(changes)) {
      check(fields.includes(field), "Only card text can change");
      const values = field === "body" ? value : [value];
      check(Array.isArray(values));
      for (const text of values) {
        checkBody(text);
        check(!/[<$]/.test(text), "Card text cannot contain < or $");
      }
      card[field] = value;
    }
    if (copy) {
      card.claim_refs = [];
      card.asset_refs = [];
      if (card.assets) card.assets = [];
    }
    return card;
  });
  return model;
}
function serialize(model) {
  return JSON.stringify(model, null, 2) + "\n";
}
function create(root, data, from) {
  const { title, slug, platform } = data;
  check(typeof platform === "string" && Object.hasOwn(platforms, platform));
  check(
    typeof title === "string" && title.trim() && title.length <= 180 && !/[\x00-\x1f\x7f"\\]/.test(title),
    "Enter a single-line title without double quotes or backslashes.",
  );
  check(
    typeof slug === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length <= 70,
    "Use lowercase English letters, digits and hyphens for the slug.",
  );
  const entries = list(root, "content");
  check(
    !entries.some((e) => e.name.replace(/^\d+-/, "") === slug),
    "Slug already exists. Choose another.",
    409,
  );
  let index;
  try {
    index = seriesIndex(root, entries);
  } catch (error) {
    check(false, error.message, 409);
  }
  const series = from ? index.aliases.get(data.id)?.split("-")[0] : data.series;
  check(series === undefined || series === "" || series === "AI" || series === "KB", "Invalid series");
  const next = 1 + Math.max(index.maxId, ...entries.map((e) => Number(e.name.match(/^(\d+)-/)?.[1] || 0)));
  check(Number.isSafeInteger(next));
  const number = String(next).padStart(3, "0");
  const id = number + "-" + slug;
  const files = {};
  for (const name of ["brief.md", "research.md", "core-script.md", "verification.md"])
    files["core/" + name] = template(root, "core/" + name);
  const titleLine = "title: " + JSON.stringify(title.trim());
  let idLine = 'id: "' + number + '"';
  if (series) {
    const n = index.highest[series] + 1;
    check(Number.isSafeInteger(n), "Series number out of range", 409);
    const alias = series + "-" + String(n).padStart(3, "0");
    idLine += '\nseries_id: "' + alias + '"';
  }
  check(files["core/brief.md"].includes('id: ""'), "Missing brief ID", 409);
  files["core/brief.md"] = files["core/brief.md"]
    .replace('id: ""', idLine)
    .replace('title: ""', () => titleLine)
    .replace('created: ""', 'created: "' + new Date().toLocaleDateString("sv-SE") + '"');
  const out = "outputs/" + platform + "/";
  const pkg = template(root, platform + "/package.yaml").replace('title: ""', () => titleLine);
  const parsed = parsePackageYaml(pkg);
  check(
    parsed.state === "draft" &&
      parsed.platform === platform &&
      parsed.checks?.human_editorial_approval === false &&
      !Object.values(parsed.checks).some(Boolean),
    "Template needs review",
    409,
  );
  files[out + "package.yaml"] = pkg;
  files[out + "review.md"] = template(root, platform + "/review.md");
  if (platform === "lemon8") {
    files[out + "caption.md"] = from?.docs["caption.md"] ?? template(root, "lemon8/caption.md");
    const starter = JSON.parse(template(root, "lemon8/cards.json"));
    const model = from ? cardModel(root, from.docs["cards.json"], data.cards, true) : starter;
    if (!from) {
      check(!/[<$]/.test(title), "Card titles cannot contain < or $");
      model.cards[0].title = title.trim();
    }
    model.content_id = id;
    files[out + "cards.json"] = serialize(model);
    files[out + "post.yaml"] = template(root, "lemon8/post.yaml").replace(
      "card_count: 0",
      "card_count: null # Set from cards.json at adaptation review",
    );
    files[out + "cards/visual-plans.md"] = template(root, "lemon8/card.md");
  } else {
    files[out + "article-draft.md"] = from?.docs["article-draft.md"] ?? "# " + title.trim() + "\n\n";
    files[out + "feed-post.md"] = from?.docs["feed-post.md"] ?? "";
  }
  if (from && data.file !== "cards.json") files[out + data.file] = data.text;
  const dir = safe(root, "content", true);
  check(dir, "Missing content directory", 409);
  const staging = fs.mkdtempSync(path.join(dir, ".studio-"));
  try {
    for (const [file, body] of Object.entries(files)) {
      fs.mkdirSync(path.dirname(path.join(staging, file)), { recursive: true });
      fs.writeFileSync(path.join(staging, file), body, { flag: "wx" });
    }
    check(!fs.lstatSync(path.join(dir, id), { throwIfNoEntry: false }), "Content already exists", 409);
    fs.renameSync(staging, path.join(dir, id));
  } finally {
    fs.rmSync(staging, { force: true, recursive: true });
  }
  return { id, platform };
}

export function writeDraft(root, data) {
  const { id, platform, file, revision } = data;
  if (data.action === "create") return create(root, data);
  check(["save", "copy"].includes(data.action));
  const current = source(root, id, platform);
  check(current.revision === revision, "Files changed. Keep your edits and reopen the latest draft.", 409);
  check(platforms[platform].includes(file));
  if (file !== "cards.json") checkBody(data.text);
  if (data.action === "copy") return create(root, data, current);
  check(current.editable, "Existing review or approval. Save as a new draft.", 403);
  const text =
    file === "cards.json" ? serialize(cardModel(root, current.docs[file], data.cards, false)) : data.text;
  checkBody(text);
  const dir = safe(root, current.base.slice(0, -1), true);
  const temp = path.join(dir, ".studio-" + randomUUID());
  fs.writeFileSync(temp, text, { flag: "wx" });
  try {
    check(source(root, id, platform).revision === revision, "Draft changed. Reopen it.", 409);
    fs.renameSync(temp, path.join(dir, file));
  } finally {
    fs.rmSync(temp, { force: true });
  }
  return { id, platform };
}
