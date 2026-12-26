import fs from "node:fs";
import path from "node:path";
import { createHash, randomUUID } from "node:crypto";
import { list, read, safe, idPattern } from "./catalog.mjs";
import { parsePackageYaml } from "../tools/lib/lemon8.mjs";

function requireValue(ok, message = "Invalid record", status = 400) {
  if (!ok) throw Object.assign(Error(message), { status });
}
function postKey(platform, url) {
  requireValue(typeof url === "string" && url.length <= 512, "Enter the full post URL");
  const match =
    platform === "lemon8"
      ? /^https:\/\/(?:www\.)?lemon8-app\.com\/@[\w.-]+\/(\d+)\/?(?:\?[^\s]*)?$/.exec(url)
      : /^https:\/\/(?:www\.)?(?:x|twitter)\.com\/\w+\/status\/(\d+)\/?(?:\?[^\s]*)?$/.exec(url);
  requireValue(match, "Use the full " + platform + " post URL, not a share shortcut");
  return platform + ":" + match[1];
}
function date(at) {
  requireValue(
    typeof at === "string" &&
      /^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d{1,3})?)?(?:Z|[+-]\d\d:\d\d)$/.test(at) &&
      Number.isFinite(Date.parse(at)) &&
      new Date(at.slice(0, 10)).toISOString().startsWith(at.slice(0, 10)),
    "Invalid date",
  );
  return Date.parse(at);
}
function field(v) {
  requireValue(typeof v === "string" && v.trim() && v.length <= 120, "Account and package version required");
  return v.trim();
}
function add(book, item, event, writing = false) {
  const { type, at } = event;
  const time = date(at);
  const owner = item.owner;
  const active = book.plans.find((p) => p.owner === owner && p.id === event.plan);
  if (type === "plan") {
    requireValue(!event.plan || active, "Schedule changed", 409);
    if (active) active.at = at;
    else {
      requireValue(typeof event.id === "string" && /^[a-f0-9-]{36}$/.test(event.id));
      book.plans.push({ owner, id: event.id, at });
    }
    return;
  }
  if (type === "cancel") {
    requireValue(active, "Schedule changed", 409);
    book.plans.splice(book.plans.indexOf(active), 1);
    return;
  }
  if (writing) requireValue(time <= Date.now(), "Choose a time in the past");
  if (type === "post") {
    const id = postKey(item.platform, event.url);
    // A manual YAML update may have promoted an existing ledger entry.
    const prior = book.posts.find((p) => p.id === id);
    if (!writing && prior?.owner === owner) {
      if (active) book.plans.splice(book.plans.indexOf(active), 1);
      return;
    }
    requireValue(!prior, "Post already recorded", 409);
    requireValue(!event.plan || active, "Schedule changed", 409);
    if (active) book.plans.splice(book.plans.indexOf(active), 1);
    book.posts.push({
      id,
      owner,
      at,
      url: event.url,
      account: field(event.account),
      version: field(event.version),
      samples: [],
    });
    return;
  }
  requireValue(type === "sample");
  const post = book.posts.find((p) => p.id === event.post && p.owner === owner);
  requireValue(post && time >= date(post.at), "Check the post and observation time");
  requireValue(event.values && typeof event.values === "object" && !Array.isArray(event.values));
  const values = Object.entries(event.values);
  requireValue(
    values.length &&
      values.every(([k, v]) => book.metrics[item.platform].includes(k) && Number.isSafeInteger(v) && v >= 0),
    "Enter at least one non-negative count",
  );
  requireValue(
    !post.samples.some((s) => date(s.at) === time),
    "Observation already recorded at this time",
    409,
  );
  post.samples.push({ at, values: event.values });
  post.samples.sort((a, b) => date(a.at) - date(b.at));
}
export function activity(root, change) {
  const book = {
    posts: [],
    plans: [],
    items: [],
    metrics: {
      "x-article": ["Views", "Likes", "Bookmarks", "Reposts", "Replies"],
      lemon8: ["Views", "Likes", "Saves", "Shares", "Comments"],
    },
  };
  const hash = createHash("sha256");
  let target;
  for (const entry of list(root, "content").sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isDirectory() || !idPattern.test(entry.name)) continue;
    for (const platform of Object.keys(book.metrics)) {
      const owner = entry.name + "/" + platform;
      const base = "content/" + entry.name + "/outputs/" + platform;
      const raw = read(root, base + "/package.yaml")?.toString();
      if (!raw) continue;
      const pkg = parsePackageYaml(raw);
      if (pkg.platform !== platform) continue;
      const stored = read(root, base + "/activity.json")?.toString();
      hash.update(JSON.stringify([owner, raw, stored]));
      const item = {
        owner,
        platform,
        title: String(pkg.title || entry.name),
        state: String(pkg.state || "unknown"),
      };
      book.items.push(item);
      const p = pkg.publication || {};
      if (p.url || p.published_at) {
        try {
          add(book, item, {
            type: "post",
            url: p.url,
            at: p.published_at,
            account: p.target_account,
            version: p.package_version,
          });
        } catch {
          item.warning = "Incomplete, duplicate or invalid publication metadata";
        }
      } else if (p.scheduled_at) {
        add(book, item, {
          type: "plan",
          id: createHash("sha256")
            .update(owner + p.scheduled_at)
            .digest("hex")
            .slice(0, 36),
          at: p.scheduled_at,
        });
      }
      const events = stored === undefined ? [] : JSON.parse(stored);
      requireValue(Array.isArray(events), "Invalid activity file", 409);
      for (const event of events) add(book, item, event);
      if (change && owner === change.owner) target = { item, base, events };
    }
  }
  book.revision = hash.digest("hex");
  if (!change) return book;
  requireValue(target && target.item.state !== "archived", "Unavailable or archived package", 403);
  requireValue(change.revision === book.revision, "Files changed. Refresh before saving.", 409);
  const { item, base, events } = target;
  const { type, at, plan, url, account, version, post, values } = change;
  const event = { type, at };
  if (type === "post") Object.assign(event, { url, account, version });
  if (type === "sample") Object.assign(event, { post, values });
  if (plan && type !== "sample") event.plan = plan;
  if (type === "plan" && !plan) event.id = randomUUID();
  if (type === "post") requireValue(change.confirmed === true, "Confirm manual publication");
  add(book, item, event, true);
  const dir = safe(root, base, true);
  const temp = path.join(dir, ".activity-" + randomUUID());
  fs.writeFileSync(temp, JSON.stringify([...events, event], null, 2) + "\n", { flag: "wx" });
  try {
    requireValue(activity(root).revision === book.revision, "Files changed. Refresh before saving.", 409);
    fs.renameSync(temp, path.join(dir, "activity.json"));
  } finally {
    fs.rmSync(temp, { force: true });
  }
  return activity(root);
}
