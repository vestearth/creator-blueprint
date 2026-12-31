import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import {
  parsePackageYaml,
  validateLemon8,
  resolveContent,
  exportName,
  loadTheme,
  renderInputs,
  THEMES_DIR,
  MANIFEST_NAME,
  checkModel,
} from "../tools/lib/lemon8.mjs";

export const idPattern = /^\d+-[a-z0-9]+(?:-[a-z0-9]+)*$/;
// The alternate styles target .card or main, not the illustrated poster templates.
const restylable = new Set(["tech-field-note-v0", "switch-field-notes-v1", "profile-field-notes-v1", "ai-signal-map-v1"]);
const png = /^[a-zA-Z0-9][a-zA-Z0-9_-]*\.png$/;
const core = ["brief.md", "core-script.md", "research.md", "verification.md"];
const gates = "platforms/lemon8-publish-gates.json";
const xChecks =
  "verification_passed phone_readability_checked source_freshness_checked rights_checked disclosure_checked promise_alignment_checked rendered_assets_present human_editorial_approval sources_linked facts_separated_from_opinion no_internal_company_data human_publish_approval".split(
    " ",
  );

// Only literal components below the trusted root. Missing files are distinct from unsafe paths.
export function safe(root, relative, directory = false) {
  let file = root;
  const parts = relative.split("/");
  for (const [index, part] of parts.entries()) {
    if (!/^[\w@-][\w@.-]*$/.test(part)) throw Error("Unsafe path");
    file = path.join(file, part);
    const stat = fs.lstatSync(file, { throwIfNoEntry: false });
    if (!stat) return null;
    if (directory || index < parts.length - 1 ? !stat.isDirectory() : !stat.isFile() || stat.nlink !== 1)
      throw Error("Unsafe file or link: " + relative);
  }
  return file;
}
export function read(root, relative) {
  const file = safe(root, relative);
  return file ? fs.readFileSync(file) : null;
}
export function list(root, relative) {
  const dir = safe(root, relative, true);
  return dir ? fs.readdirSync(dir, { withFileTypes: true }) : [];
}
// Reserve historical aliases even when the checkout has only part of the library.
// New drafts carry their own alias so the existing atomic folder write is sufficient.
export function seriesIndex(root, entries) {
  const aliases = new Map();
  const used = new Set();
  const numbers = new Map();
  const highest = { AI: 0, KB: 0 };
  function reserve(id) {
    const number = Number(id.split("-")[0]);
    if (!Number.isSafeInteger(number)) throw Error("Invalid content number: " + id);
    if (numbers.has(number) && numbers.get(number) !== id)
      throw Error("Duplicate content number: " + id + " and " + numbers.get(number));
    numbers.set(number, id);
  }
  function assign(alias, id) {
    const match = typeof alias === "string" && /^(AI|KB)-(\d{3,})$/.exec(alias);
    const n = Number(match?.[2]);
    if (!Number.isSafeInteger(n) || n < 1 || String(n).padStart(3, "0") !== match[2])
      throw Error("Invalid series number for " + id);
    if (aliases.has(id) || used.has(alias)) throw Error("Duplicate series assignment: " + alias + " / " + id);
    aliases.set(id, alias);
    used.add(alias);
    highest[match[1]] = Math.max(highest[match[1]], n);
  }
  const records = JSON.parse(read(root, "studio/series.json") ?? "[]");
  if (!Array.isArray(records)) throw Error("Expected a list in studio/series.json");
  for (const pair of records) {
    if (!Array.isArray(pair) || pair.length !== 2 || typeof pair[1] !== "string" || !idPattern.test(pair[1]))
      throw Error("Invalid entry in studio/series.json");
    reserve(pair[1]);
    assign(...pair);
  }
  for (const entry of entries) {
    if (!entry.isDirectory() || !idPattern.test(entry.name)) continue;
    reserve(entry.name);
    const brief = read(root, "content/" + entry.name + "/core/brief.md")?.toString();
    const header = brief?.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1] ?? "";
    for (const [line] of header.matchAll(/^series_id:.*$/gm))
      assign(parsePackageYaml(line).series_id, entry.name);
  }
  return { aliases, highest, maxId: Math.max(0, ...numbers.keys()) };
}
export function catalog(root, renders) {
  const entries = list(root, "content");
  let series;
  try {
    series = seriesIndex(root, entries);
  } catch (error) {
    series = { error: error.message };
  }
  return entries
    .filter((d) => d.isDirectory() && idPattern.test(d.name))
    .sort((a, b) => b.name.localeCompare(a.name))
    .flatMap(({ name: id }) => {
      let platforms;
      try {
        const entries = list(root, "content/" + id + "/outputs");
        platforms = ["lemon8", "x-article"].filter((p) => entries.some((e) => e.name === p));
      } catch {
        platforms = ["core"];
      }
      return (platforms.length ? platforms : ["core"]).map((platform) => {
        const { row } = inspect(root, id, platform, renders);
        if (series.error) row.seriesError = series.error;
        else if (series.aliases.has(id)) row.seriesId = series.aliases.get(id);
        return row;
      });
    });
}
export function inspect(root, id, platform, renders = new Map()) {
  if (!idPattern.test(id) || !["lemon8", "x-article", "core"].includes(platform)) throw Error("Invalid item");
  const row = {
    id,
    platform,
    title: id,
    state: "unknown",
    issues: [],
    checks: {},
    canExport: false,
    docs: {},
    images: [],
    assets: [],
    warnings: [],
  };
  const files = new Map();
  const out = "content/" + id + "/outputs/" + platform + "/";
  const exp = "exports/" + id + "/lemon8/";
  const { docs, issues, images } = row;
  function take(name) {
    const bytes = read(root, name);
    if (bytes) files.set(name, bytes);
    return bytes;
  }
  function doc(name, base = out, required = true) {
    const value = take(base + name)
      ?.toString()
      .trim();
    if (value) docs[name] = value;
    else if (required) issues.push("Missing " + name);
    return value || "";
  }
  try {
    for (const name of core) doc(name, "content/" + id + "/core/");
    const brief = parsePackageYaml(docs["brief.md"]?.split("---")[1] || "");
    row.title = brief.title || id;
    row.core = brief.state || "unknown";
    row.status = docs["verification.md"]?.match(/^Status:\s*`([^`]+)`/m)?.[1] || "missing";
    if (!["verified", "verified-for-adaptation"].includes(row.status))
      issues.push("Verification " + row.status);
    const decision = docs["verification.md"]?.match(/^Decision:\s*`([^`]+)`/m)?.[1];
    if (decision && !["approved", "approved-for-adaptation"].includes(decision))
      issues.push("Decision " + decision);
    if (platform === "core") {
      row.state = row.core;
      issues.push("No platform output");
      return { row };
    }
    const pkg = parsePackageYaml(doc("package.yaml"));
    row.title = pkg.title || row.title;
    row.state = pkg.state || "unknown";
    if (pkg.platform !== platform || !pkg.title || !pkg.state) issues.push("Incomplete package metadata");
    doc("review.md");
    const lemon = platform === "lemon8";
    const required = lemon ? JSON.parse(take(gates)).publish_required_checks : xChecks;
    for (const key of new Set([...required, ...Object.keys(pkg.checks || {})])) {
      const value = pkg.checks?.[key];
      row.checks[key] =
        value === true ? "Passed" : value === false ? "Pending" : value === null ? "Unrecorded" : "Missing";
    }
    row.pending = Object.values(row.checks).filter((v) => v !== "Passed").length;
    if (row.pending) issues.push(row.pending + " checks open");
    row.assets = Array.isArray(pkg.asset_manifest) ? pkg.asset_manifest : [];
    if (
      !row.assets.length ||
      row.assets.some(
        (a) =>
          typeof a?.usage_basis !== "string" ||
          /^(?:not-recorded|pending|unknown|none|)$/i.test(a.usage_basis.trim()),
      )
    )
      issues.push("Usage basis missing");
    if (!lemon) {
      if (
        (pkg.draft_file || "article-draft.md") !== "article-draft.md" ||
        (pkg.feed_post_file && pkg.feed_post_file !== "feed-post.md")
      )
        throw Error("Unsupported draft path");
      const draft = doc("article-draft.md");
      doc("feed-post.md", out, !!pkg.feed_post_file);
      const names = new Set(
        [pkg.cover_image, ...(pkg.inline_images || []), ...draft.matchAll(/^\[รูป(?:ปก|ประกอบ): (.+?)\]/gm)]
          .map((n) => (Array.isArray(n) ? n[1] : n))
          .filter(Boolean),
      );
      for (const name of names) {
        if (typeof name !== "string" || !png.test(name)) throw Error("Unsupported image path");
        if (take(out + name)) images.push(name);
        else issues.push("Missing " + name);
        if (!row.assets.some((a) => a.asset === name)) issues.push("No asset record for " + name);
      }
      row.cover = pkg.cover_image;
    } else {
      if (
        (pkg.render_data || "cards.json") !== "cards.json" ||
        (pkg.caption_file || "caption.md") !== "caption.md"
      )
        throw Error("Unsupported package path");
      doc("caption.md");
      doc("source-notes.md", out, !!pkg.source_notes_file);
      const data = out + "cards.json";
      const model = JSON.parse(take(data) ?? "{}");
      if (typeof model.theme !== "string" || !/^[a-z0-9-]+$/.test(model.theme))
        throw Error("Missing or invalid card theme");
      const dir = THEMES_DIR + "/" + model.theme + "/";
      const spec = JSON.parse(take(dir + "theme.json") ?? "{}");
      if (spec.template !== "lemon8-cards.html" || !take(dir + spec.template))
        throw Error("Invalid theme template");
      const theme = loadTheme(root, model.theme);
      row.skins = restylable.has(model.theme) ? ["field", "pop", "graphite"] : ["field"];
      if (row.state === "draft" && Array.isArray(model.cards)) row.draftCards = model.cards;
      const errors = checkModel(model, theme);
      if (errors.length && row.state === "draft") {
        row.exports = "Incomplete draft";
        issues.push(...errors);
        return { row, files, out, exp };
      }
      if (errors.length) throw Error(errors.join(", "));
      for (const card of model.cards) {
        for (const asset of card.assets || [])
          if (typeof asset !== "string" || !png.test(asset)) throw Error("Unsafe card asset");
      }
      const item = resolveContent(root, id);
      for (const { key } of renderInputs(root, item, path.join(root, data), model, theme)) {
        if (
          !(key === data || key.startsWith(THEMES_DIR + "/") || key.startsWith("assets/" + id + "/")) ||
          !take(key)
        )
          throw Error("Missing or unsafe render input " + key);
      }
      const names = model.cards.map((c) => exportName(id, c));
      for (const entry of list(root, exp.slice(0, -1))) {
        if (entry.name === MANIFEST_NAME || png.test(entry.name)) take(exp + entry.name);
      }
      // A session render is usable only while the entire original snapshot is unchanged.
      const hash = createHash("sha256");
      for (const [name, bytes] of files) hash.update(JSON.stringify([name, bytes.length])).update(bytes);
      row.version = hash.digest("hex");
      const render = renders.get(id);
      let result;
      if (render?.version === row.version) {
        for (const [name, bytes] of render.outputs) files.set(exp + name, bytes);
        result = render.result;
        row.session = true;
        row.skin = render.skin;
        if (row.skin && row.skin !== "field")
          issues.push("Alternate artwork · review only. Original approval does not cover this theme.");
        row.version = createHash("sha256")
          .update(row.version)
          .update(files.get(exp + MANIFEST_NAME))
          .digest("hex");
      } else {
        try {
          result = validateLemon8({ repoRoot: root, requested: id });
        } catch (error) {
          if (!(error instanceof SyntaxError) || !files.has(exp + MANIFEST_NAME)) throw error;
          result = { errors: ["Invalid export manifest: " + error.message], warnings: [], outstanding: [] };
        }
      }
      row.warnings = [...result.warnings, ...result.outstanding];
      images.push(...names.map((name) => (files.has(exp + name) ? name : null)));
      const missing = images.includes(null) || !files.has(exp + MANIFEST_NAME);
      const stale = result.errors.some((e) => /stale|recorded render/.test(e));
      row.exports = missing
        ? "Missing"
        : stale
          ? "Stale"
          : result.errors.some((e) => /\.png|export/.test(e))
            ? "Invalid"
            : "Current";
      if (row.exports !== "Current") issues.unshift(row.exports + " exports");
      issues.push(...result.errors);
      row.renderable = !/[<$]/.test(JSON.stringify(model));
      if (!row.renderable) issues.push("Unsupported markup in card data");
      row.validatable = true;
    }
    row.canExport = lemon && row.state === "ready-to-publish" && !issues.length;
  } catch (error) {
    row.invalid = true;
    issues.unshift("Invalid package: " + error.message);
  }
  return { row, files, out, exp };
}
