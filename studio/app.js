import { planner } from "./planner.js";
const $ = (s) => document.querySelector(s);
const main = $("main");
const esc = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const label = (p) => ({ "x-article": "X Article", lemon8: "Lemon8", core: "Core" })[p];
const key = (r) => r.id + "/" + r.platform;
const archive = (r) => r.state === "archived";
const num = (r) => (r.seriesId ? r.seriesId + " · " : "") + "#" + r.id.split("-")[0];
const badge = (r) =>
  '<span class="badge ' + (r.platform === "lemon8" ? "lemon" : "") + '">' + label(r.platform) + "</span>";
const words = (s) => esc(s).replaceAll(/[_-]/g, " ");
const state = (r) =>
  '<span class="state ' +
  (r.state === "published" ? "green" : r.state === "ready-to-publish" ? "blue" : "") +
  '">' +
  words(r.state) +
  "</span>";
const image = (r, name, cls = "") =>
  name
    ? '<img class="' +
      cls +
      '" alt="' +
      esc(name) +
      '" src="/image/' +
      key(r) +
      "/" +
      esc(name) +
      (r.version ? "?v=" + r.version : "") +
      '">'
    : '<span class="empty">No image</span>';
let layout = "table";
let items = [],
  current,
  view = "board",
  filter = "all",
  platform = "",
  query = "",
  index = 0,
  running = "",
  result;
const filters = { all: "Active", open: "Needs attention", archive: "Archived" };
function next(r) {
  if (archive(r)) return "Reference only";
  if (r.state === "published-metadata-incomplete") return "Complete publication details";
  if (r.state === "draft" && r.platform !== "core") return "Continue draft";
  if (r.invalid) return "Check package files";
  if (r.status === "not-recorded") return "Check verification record";
  if (r.issues.length) return r.issues[0].replaceAll("-", " ");
  if (r.state === "published") return "View publication record";
  return r.canExport ? "Validate for export" : "Review package";
}
function board() {
  main.innerHTML =
    '<div class="heading"><h1>Content Board</h1><div class="board-tools"><label class="search"><svg viewBox="0 0 24 24" width="19" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg><input type="search" placeholder="Search titles or IDs" aria-label="Search titles or IDs" value="' +
    esc(query) +
    '"><kbd>/</kbd></label><button class="btn primary" id="new-content">＋ New Content</button></div></div><div class="controls"><div id="filters"></div><div class="board-tools"><div class="layout"><button data-layout="table">Table</button><button data-layout="kanban">Kanban</button></div><select aria-label="Platform" id="platform"><option value="">All platforms</option><option value="lemon8">Lemon8</option><option value="x-article">X Article</option><option value="core">Core only</option></select></div></div><section class="sheet" id="list"></section>';
  if (items[0]?.seriesError) {
    const warning = document.createElement("p");
    warning.className = "notice";
    warning.setAttribute("role", "alert");
    warning.textContent =
      "Showing original IDs. Resolve numbering before creating drafts. " + items[0].seriesError;
    $("#list").before(warning);
  }
  $("#platform").value = platform;
  $("#platform").onchange = (e) => {
    platform = e.target.value;
    rows();
  };
  $(".search input").oninput = (e) => {
    query = e.target.value;
    rows();
  };
  rows();
}
function rows() {
  const matches = items.filter(
    (r) =>
      (!platform || r.platform === platform) &&
      (num(r) + " " + r.id + " " + r.title).toLowerCase().includes(query.toLowerCase()),
  );
  const group = (f) =>
    matches.filter((r) => (f === "archive" ? archive(r) : !archive(r) && (f === "all" || r.issues.length)));
  $("#filters").innerHTML = Object.entries(filters)
    .map(
      ([f, name]) =>
        '<button data-filter="' +
        f +
        '" aria-pressed="' +
        (filter === f) +
        '">' +
        name +
        " <b>" +
        group(f).length +
        "</b></button>",
    )
    .join("");
  document
    .querySelectorAll("[data-layout]")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.layout === layout));
  $("#list").className = layout === "kanban" ? "lanes" : "sheet";
  if (layout === "kanban") {
    $("#list").innerHTML = kanban(group(filter));
    return;
  }
  $("#list").innerHTML =
    '<div class="grid labels"><span>Content</span><span>Platform</span><span>Package stage</span><span>Next action</span></div>' +
    (group(filter)
      .map(
        (r) =>
          '<div class="grid row"><button class="title" data-preview="' +
          key(r) +
          '">' +
          image(r, r.images[0], "thumb") +
          "<span><small>" +
          num(r) +
          " · " +
          esc(r.id.replace(/^\d+-/, "")) +
          "</small>" +
          esc(r.title) +
          "</span></button>" +
          badge(r) +
          state(r) +
          '<button class="next ' +
          (r.issues.length && !archive(r) ? "alert" : "") +
          '" data-review="' +
          key(r) +
          '"><span>' +
          esc(next(r)) +
          "</span><i>›</i></button></div>",
      )
      .join("") || '<p class="pad">No items match these filters.</p>');
}
function documentPanel(name, raw) {
  return "<details><summary>" + esc(name) + "</summary><pre>" + esc(raw || "Missing") + "</pre></details>";
}
function article(r, draft = r.docs["article-draft.md"] || "Missing article-draft.md") {
  return (
    "<article>" +
    (r.images.includes(r.cover) ? image(r, r.cover) : "") +
    draft
      .split(/\r?\n/)
      .map((line) => {
        const marker = line.match(/^\[รูป(ปก|ประกอบ): (.+?)\]$/);
        if (marker && r.images.includes(marker[2])) return marker[2] === r.cover ? "" : image(r, marker[2]);
        const heading = line.match(/^(#{1,3}) (.+)/);
        const tag = heading ? "h" + (heading[1].length + 1) : "p";
        return line
          ? "<" +
              tag +
              ">" +
              esc(heading ? heading[2] : line)
                .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
                .replace(/`([^`]+)`/g, "<code>$1</code>") +
              "</" +
              tag +
              ">"
          : "";
      })
      .join("") +
    "</article>"
  );
}
const looks = { field: "Original", pop: "Keycap Pop", graphite: "Graphite" };
const proofs = new Map();
function selected(r) {
  const choice = proofs.get(r.id);
  return choice && choice.version === r.version ? choice.skin : null;
}
function selector(r) {
  if (!r.renderable || archive(r)) return "";
  const skin = selected(r);
  const skins = r.skins ?? Object.keys(looks);
  return `<div class="looks" role="group" aria-label="Lemon8 card theme">${skins
    .map(
      (id, i) =>
        `<button data-look="${id}" aria-pressed="${id === (skin || r.skin || "field")}" ${running ? "disabled" : ""}>${skins.length > 1 ? "<b>" + "ABC"[i] + "</b>" : ""}${looks[id]}</button>`,
    )
    .join("")}</div>
 <div class="proof-tools"><small aria-live="polite">${skin ? "Live preview" : r.session ? "Temporary render" : "Repository"} · ${looks[skin || r.skin || "field"]}</small>
 ${skin ? `<button class="btn" data-look="off" ${running ? "disabled" : ""}>Back to PNGs</button>` : ""}
 <button class="btn primary" data-command="render" ${running ? "disabled" : ""}>Render cards</button></div>`;
}
function carousel(r) {
  const skin = selected(r);
  const n = r.images.length;
  if (!n && r.draftCards?.length)
    return "<small>Draft text · not rendered</small>" + r.draftCards.map(cardPreview).join("");
  if (!n) return "<p>No card previews available</p>";
  return (
    '<div class="viewer">' +
    selector(r) +
    (r.exports !== "Current"
      ? '<div class="notice">' + esc(r.exports) + " exports · Check before use</div>"
      : "") +
    '<div class="slide"><button data-step="-1" aria-label="Previous card">‹</button>' +
    (skin
      ? `<div class="phone proof"><iframe title="${looks[skin]} · Card ${index + 1}" sandbox="allow-scripts" src="/proof/${r.id}/${skin}/${r.version}?card=${index + 1}"></iframe></div>`
      : r.images[index]
        ? image(r, r.images[index], "phone")
        : '<span class="phone empty">Missing card ' + (index + 1) + "</span>") +
    '<button data-step="1" aria-label="Next card">›</button></div><small>Card ' +
    (index + 1) +
    " / " +
    n +
    '</small><div class="strip">' +
    r.images
      .map(
        (name, i) =>
          '<button aria-label="Card ' +
          (i + 1) +
          '" aria-pressed="' +
          (i === index) +
          '" data-card="' +
          i +
          '">' +
          (skin ? i + 1 : name ? image(r, name) : "—") +
          "</button>",
      )
      .join("") +
    "</div></div>"
  );
}
function actions(r) {
  if (archive(r)) return "<p>Archived · Read only</p>";
  if (r.platform !== "lemon8") return "<p>Manual review only. No publishing or replies.</p>";
  const button = (action, text, enabled) =>
    '<button class="btn ' +
    (action === "export" ? "primary" : "") +
    '" data-command="' +
    action +
    '" ' +
    (enabled && !running ? "" : "disabled") +
    ">" +
    text +
    "</button>";
  return (
    (selected(r)
      ? "<p>Preview only · " + looks[selected(r)] + ". Render to validate this artwork or return to PNGs.</p>"
      : "") +
    '<div class="actions">' +
    button("render", "Render · " + looks[selected(r) || r.skin || "field"], r.renderable) +
    button("validate", "Validate", r.validatable && !selected(r)) +
    button("export", "Export ZIP", r.canExport && !selected(r)) +
    (r.session ? button("reset", "Use original", true) : "") +
    "</div><p>Render creates a temporary copy. Export runs validation again and requires a ready-to-publish record with all checks passed. Review any new render before use.</p>"
  );
}
function detail(r) {
  const preview = view === "preview";
  const keep = preview
    ? [
        "research.md",
        "article-draft.md",
        "source-notes.md",
        "caption.md",
        "feed-post.md",
        "review.md",
        "verification.md",
      ]
    : Object.keys(r.docs);
  const files = keep
    .filter((name) => r.docs[name])
    .map((name) => documentPanel(name, r.docs[name]))
    .join("");
  const rights =
    "<h3>Assets &amp; rights</h3>" +
    (r.assets
      .map(
        (a) =>
          "<p><b>" +
          esc(a?.asset) +
          "</b><br>" +
          esc(a?.source) +
          " · " +
          esc(a?.usage_basis || "Missing basis") +
          "</p>",
      )
      .join("") || "<p>No asset records</p>");
  const issues = [...r.issues, ...r.warnings];
  const context =
    '<div class="meta">' +
    badge(r) +
    state(r) +
    "</div><h2>" +
    esc(r.title) +
    "</h2><p>Core · " +
    words(r.core) +
    "<br>Verification · " +
    esc(r.status) +
    (r.platform === "lemon8"
      ? "<br>Exports · " +
        esc(r.exports || "Unavailable") +
        (r.session ? " (temporary render · " + looks[r.skin] + ")" : " (repository)")
      : "") +
    "</p>" +
    (issues.length ? '<div class="notice">' + issues.map(esc).join("<br>") + "</div>" : "");
  const log = running
    ? '<p role="status">Running ' + esc(running) + "…</p>"
    : result?.key === key(r)
      ? '<h3 role="status">' + esc(result.summary) + '</h3><pre class="log">' + esc(result.log) + "</pre>"
      : "";
  const checks =
    "<h3>Package checks</h3>" +
    Object.entries(r.checks)
      .map(
        ([name, value]) =>
          '<div class="check"><span>' +
          words(name) +
          '</span><b class="' +
          (value === "Passed" ? "ok" : "alert") +
          '">' +
          value +
          "</b></div>",
      )
      .join("");
  main.innerHTML =
    '<div class="heading"><h1>' +
    (preview ? "Preview Studio" : "Review &amp; Export") +
    '</h1><select id="item" aria-label="Choose content">' +
    items
      .map(
        (x) =>
          '<option value="' +
          key(x) +
          '" ' +
          (key(x) === current ? "selected" : "") +
          ">" +
          num(x) +
          " · " +
          label(x.platform) +
          " · " +
          esc(x.title) +
          "</option>",
      )
      .join("") +
    "</select></div>" +
    toolsFor(r) +
    '<div class="split"><section class="sheet pad">' +
    (preview
      ? r.platform === "lemon8"
        ? carousel(r) + log
        : r.platform === "core"
          ? documentPanel("Core script", r.docs["core-script.md"])
          : article(r)
      : context +
        (!archive(r) && r.platform !== "core"
          ? '<button class="btn" data-record="' + key(r) + '">Record a published post</button>'
          : "") +
        actions(r) +
        log +
        checks) +
    '</section><aside class="sheet pad">' +
    (preview
      ? context + '<button class="btn primary" data-view="review">Review &amp; Export →</button>'
      : '<button class="btn" data-view="preview">← Preview</button>') +
    "<h3>Sources &amp; records</h3>" +
    files +
    rights +
    "</aside></div>";
  $("#item").onchange = (e) => go(view, e.target.value);
}
const workspace = planner({
  main,
  esc,
  modal,
  label,
  go,
  num,
  lookup: (owner) => items.find((i) => key(i) === owner),
});
function draw() {
  document
    .querySelectorAll("nav button")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.view === view));
  const r = items.find((x) => key(x) === current);
  if (workspace.show(view)) return;
  if (view === "board" || !r) board();
  else detail(r);
}
function go(target, id = current) {
  if (current !== id) index = 0;
  current = id;
  view = target;
  draw();
  window.scrollTo(0, 0);
}
async function refresh() {
  try {
    const res = await fetch("/api/items");
    if (!res.ok) throw Error("Cannot read catalog");
    items = await res.json();
    items.sort((a, b) => (b.seriesId || "").localeCompare(a.seriesId || "", "en", { numeric: true }));
    if (!items.some((x) => key(x) === current)) current = items.length ? key(items[0]) : null;
    index = 0;
    draw();
    workspace.refreshDue();
  } catch (e) {
    main.textContent = e.message;
  }
}
async function command(name) {
  if (running) return;
  const r = items.find((x) => key(x) === current);
  running = name;
  draw();
  try {
    const res = await fetch("/api/" + name + "/" + r.id, {
      method: "POST",
      headers: {
        "X-Studio": "1",
        "If-Match": r.version,
        ...(name === "render" ? { "X-Card-Theme": selected(r) || r.skin || "field" } : {}),
      },
    });
    if (res.ok && ["render", "reset"].includes(name)) proofs.delete(r.id);
    if (name === "export" && res.ok) {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(await res.blob());
      a.download = r.id + ".zip";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      result = { key: key(r), summary: "Validation passed · ZIP prepared", log: a.download };
    } else {
      const data = await res.json();
      result = {
        key: key(r),
        summary:
          name + (res.ok ? " completed" : " failed") + (data.exit != null ? " · exit " + data.exit : ""),
        log: data.log,
      };
    }
  } catch (e) {
    result = { key: key(r), summary: "Command failed", log: e.message };
  }
  running = "";
  await refresh();
}
function card(i) {
  const r = items.find((x) => key(x) === current);
  if (view !== "preview" || !r?.images.length || r.platform !== "lemon8") return;
  index = (i + r.images.length) % r.images.length;
  $(".viewer").outerHTML = carousel(r);
  $(".strip [aria-pressed=true]").focus({ preventScroll: true });
}
document.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const d = btn.dataset;
  if (btn.id === "refresh") {
    result = null;
    refresh();
  }
  if (btn.id === "new-content") newContent();
  if (d.layout) {
    layout = d.layout;
    rows();
  }
  if (d.edit)
    edit(
      items.find((x) => key(x) === current),
      d.edit,
    );
  if (d.copy)
    copyText(
      btn,
      items.find((x) => key(x) === current),
    );
  if (d.record) workspace.record(d.record);
  if (d.view) go(d.view);
  if (d.filter) {
    filter = d.filter;
    rows();
  }
  if (d.preview) go("preview", d.preview);
  if (d.review) {
    const item = items.find((x) => key(x) === d.review);
    if (item?.state === "draft" && item.platform !== "core")
      edit(item, item.platform === "lemon8" ? "cards.json" : "article-draft.md");
    else go("review", d.review);
  }
  if (d.look) {
    const r = items.find((x) => key(x) === current);
    if (d.look === "off") proofs.delete(r.id);
    else proofs.set(r.id, { skin: d.look, version: r.version });
    result = null;
    draw();
    $(d.look === "off" ? ".looks [aria-pressed=true]" : "[data-look=" + d.look + "]").focus({
      preventScroll: true,
    });
  }
  if (d.step) card(index + Number(d.step));
  if (d.card) card(Number(d.card));
  if (d.command) command(d.command);
});
document.addEventListener("keydown", (e) => {
  if ($("dialog[open]") || $("#glass-settings").matches(":popover-open")) return;
  if (e.ctrlKey || e.altKey || e.metaKey || e.target.matches("input,select")) return;
  if (e.key === "/") {
    e.preventDefault();
    go("board");
    $(".search input").focus();
  }
  if (e.key === "Escape") go("board");
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") card(index + (e.key === "ArrowLeft" ? -1 : 1));
});
refresh();

const settings = $("#glass-settings");
const sliders = settings.querySelectorAll("input");
const modes = document.querySelectorAll("[data-mode]");
const defaults = {
  crystal: { blur: 3, opacity: 24 },
  cream: { blur: 11, opacity: 40 },
  clear: { blur: 4, opacity: 14 },
  frosted: { blur: 26, opacity: 60 },
};
const preferences = structuredClone(defaults);
const storageKey = (name) => (name === "frosted" ? "studio.glass." : "studio.glass." + name + ".");
// Earlier versions saved Crystal even when the user never picked a theme.
const themeKey = "studio.glass.theme.v2";
let mode = "cream";
try {
  const previous = localStorage.getItem("studio.glass.theme");
  const saved = localStorage.getItem(themeKey) ?? (previous === "crystal" ? "cream" : previous);
  if (Object.hasOwn(defaults, saved)) mode = saved;
  for (const name of Object.keys(defaults)) {
    for (const { id } of sliders) {
      const key = storageKey(name);
      preferences[name][id] = localStorage.getItem(key + id) ?? defaults[name][id];
    }
  }
} catch {
  /* Preferences stay in memory when storage is blocked. */
}

function applyGlass() {
  for (const control of sliders) {
    const value = control.value + (control.id === "blur" ? "px" : "%");
    document.documentElement.style.setProperty("--" + control.id, value);
    control.previousElementSibling.value = value;
    preferences[mode][control.id] = control.value;
  }
  try {
    if (location.hash !== "#dark") localStorage.setItem(themeKey, mode);
    const key = storageKey(mode);
    for (const { id, value } of sliders) localStorage.setItem(key + id, value);
  } catch {
    /* Use in-memory values. */
  }
}
function selectMode(name) {
  mode = name;
  document.documentElement.dataset.glass = mode;
  for (const btn of modes) btn.setAttribute("aria-pressed", btn.dataset.mode === mode);
  for (const control of sliders) {
    control.min = mode !== "frosted" ? 0 : control.id === "blur" ? 8 : 48;
    control.defaultValue = defaults[mode][control.id];
    control.value = preferences[mode][control.id];
  }
  applyGlass();
}
for (const button of modes)
  button.onclick = () => {
    if (["#a", "#b", "#dark"].includes(location.hash)) history.replaceState(null, "", location.pathname);
    selectMode(button.dataset.mode);
  };
settings.oninput = applyGlass;
settings.onreset = () => queueMicrotask(applyGlass);
function openTheme() {
  selectMode(
    location.hash === "#dark"
      ? "frosted"
      : location.hash === "#a"
        ? "crystal"
        : location.hash === "#b"
          ? "cream"
          : mode,
  );
}
window.addEventListener("hashchange", openTheme);
openTheme();

function kanban(rows) {
  const lanes = filter === "archive" ? ["Archived"] : ["Idea", "Draft", "Review", "Ready", "Published"];
  const stage = (r) => {
    if (archive(r)) return "Archived";
    if (["published", "published-metadata-incomplete", "reviewing", "learned"].includes(r.state))
      return "Published";
    if (r.state === "ready-to-publish") return "Ready";
    if (["ready-for-human-review", "packaged"].includes(r.state)) return "Review";
    if (["idea", "briefed", "researching"].includes(r.state)) return "Idea";
    return "Draft";
  };
  const grouped = lanes.map((name) => [name, rows.filter((r) => stage(r) === name)]);
  const empty = grouped.filter(([, cards]) => !cards.length).map(([name]) => name + " · 0");
  if (!rows.length) return '<p class="sheet pad">No items match these filters.</p>';
  return (
    (empty.length ? '<small class="empty-lanes">' + empty.join("　 /　 ") + "</small>" : "") +
    grouped
      .filter(([, cards]) => cards.length)
      .map(([name, cards]) => {
        return (
          '<section class="lane"><h3>' +
          name +
          " <small>" +
          cards.length +
          "</small></h3>" +
          cards
            .map(
              (r) =>
                '<div class="sheet tile"><button data-preview="' +
                key(r) +
                '">' +
                (r.images[0] ? image(r, r.images[0]) : "") +
                "<small>" +
                num(r) +
                " · " +
                label(r.platform) +
                "</small>" +
                esc(r.title) +
                "</button>" +
                state(r) +
                '<button class="next ' +
                (r.issues.length ? "alert" : "") +
                '" data-review="' +
                key(r) +
                '">' +
                esc(next(r)) +
                " ›</button></div>",
            )
            .join("") +
          "</section>"
        );
      })
      .join("")
  );
}

function captionCopy(raw) {
  const sections = raw.split(/^## /m).slice(1);
  if (!sections.length) return /^# |Claim\/source notes/im.test(raw) ? "" : raw.trim();
  return sections
    .filter((s) => /^(Publish copy|Hashtags|Disclosure or attribution copy)\s*$/im.test(s.split("\n")[0]))
    .map((s) => s.split("\n").slice(1).join("\n").trim())
    .filter(Boolean)
    .join("\n\n");
}
function copyValue(r, file) {
  const raw = r.docs[file] || "";
  return file === "caption.md" ? captionCopy(raw) : raw;
}
function toolsFor(r) {
  if (archive(r) || r.platform === "core") return "";
  const files =
    r.platform === "lemon8"
      ? [
          ["cards.json", "Cards"],
          ["caption.md", "Caption"],
        ]
      : [
          ["article-draft.md", "Article"],
          ["feed-post.md", "Feed Post"],
        ];
  return (
    '<div class="publishing"><div class="actions">' +
    files
      .map(([file, name]) => '<button class="btn" data-edit="' + file + '">Edit ' + name + "</button>")
      .join("") +
    files
      .filter(([file]) => copyValue(r, file))
      .map(([file, name]) => '<button class="btn" data-copy="' + file + '">Copy ' + name + "</button>")
      .join("") +
    '</div><small id="copy-status" aria-live="polite">' +
    (r.issues.length ? "Review open checks before publishing." : "") +
    "</small></div>"
  );
}
async function copyText(btn, r) {
  const text = copyValue(r, btn.dataset.copy);
  const status = $("#copy-status");
  status.textContent = "Copying…";
  try {
    await navigator.clipboard.writeText(text);
    status.textContent =
      "Copied · " +
      text.length +
      " characters" +
      (r.issues.length ? " · Review open checks before publishing." : "");
  } catch {
    const box = modal("Copy manually");
    box.innerHTML =
      "<p>Clipboard unavailable. Select and copy the text below.</p><textarea readonly></textarea>";
    box.querySelector("textarea").value = text;
    box.querySelector("textarea").select();
  }
}
async function draftRequest(body) {
  const res = await fetch("/api/draft", {
    method: "POST",
    headers: { "X-Studio": "1", "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw Error(data.log || "Cannot save draft");
  return data;
}

function modal(title, wide = false) {
  const dialog = document.createElement("dialog");
  dialog.className = wide ? "wide" : "";
  dialog.setAttribute("aria-label", title);
  dialog.innerHTML =
    '<div class="dialog-title"><h2>' +
    esc(title) +
    '</h2><button aria-label="Close">×</button></div><div class="inner"></div>';
  document.body.append(dialog);
  const close = () => {
    if (dialog.dataset.busy) return;
    if (dialog.dataset.dirty && !confirm("Discard unsaved changes?")) return;
    dialog.close();
  };
  dialog.querySelector("button").onclick = close;
  dialog.oncancel = (e) => {
    e.preventDefault();
    close();
  };
  dialog.onclose = () => dialog.remove();
  dialog.showModal();
  return dialog.querySelector(".inner");
}
window.addEventListener("beforeunload", (e) => {
  if ($("dialog[data-dirty]")) {
    e.preventDefault();
    e.returnValue = true;
  }
});
function newContent() {
  const box = modal("New Content");
  box.innerHTML =
    '<form id="create"><label>Title<input name="title" required maxlength="180" placeholder="What will readers learn?"></label><label>Platform<select name="platform"><option value="x-article">X Article</option><option value="lemon8">Lemon8</option></select></label><label>Series<select name="series"><option value="">No series</option><option value="KB">Keyboard · KB</option><option value="AI">AI</option></select></label><label>Folder slug<input name="slug" required maxlength="70" pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="keyboard-guide"></label><p>Studio assigns the next content ID and a separate number for the selected series. Verification and approval start pending.</p><p role="alert"></p><button class="btn primary">Create draft</button></form>';
  const form = box.querySelector("form");
  const { title, slug } = form.elements;
  let custom = false;
  title.focus();
  slug.oninput = () => (custom = true);
  title.oninput = () => {
    if (!custom)
      slug.value = title.value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .slice(0, 70)
        .replace(/^-|-$/g, "");
  };
  form.oninput = () => (box.parentElement.dataset.dirty = "true");
  form.onsubmit = (e) => {
    e.preventDefault();
    save(box, { action: "create", ...Object.fromEntries(new FormData(form)) });
  };
}
async function save(box, body) {
  const dialog = box.parentElement;
  if (dialog.dataset.busy) return;
  dialog.dataset.busy = "1";
  box.inert = true;
  try {
    const saved = await draftRequest(body);
    delete dialog.dataset.dirty;
    dialog.close();
    result = null;
    query = platform = "";
    filter = "all";
    await refresh();
    go("preview", key(saved));
    if (body.action === "create")
      await edit(
        items.find((r) => key(r) === key(saved)),
        saved.platform === "lemon8" ? "cards.json" : "article-draft.md",
      );
  } catch (e) {
    box.querySelector('[role="alert"]').textContent = e.message;
  } finally {
    delete dialog.dataset.busy;
    box.inert = false;
  }
}
function cardPreview(c, i) {
  const lines = Array.isArray(c?.body) ? c.body : [];
  return (
    '<section class="paper"><small>Card ' +
    (i + 1) +
    " · " +
    esc(c?.eyebrow) +
    "</small><h2>" +
    esc(c?.title) +
    "</h2><p>" +
    esc(c?.lead) +
    "</p>" +
    lines.map((t) => "<p>" + esc(t) + "</p>").join("") +
    "<strong>" +
    esc(c?.signal) +
    "</strong><p>" +
    esc(c?.note) +
    "</p><small>" +
    esc(c?.footer) +
    "</small></section>"
  );
}
async function edit(r, file) {
  const box = modal("Live Preview · " + num(r) + " · " + file, true);
  try {
    const res = await fetch("/api/draft/" + key(r));
    const data = await res.json();
    if (!res.ok) throw Error(data.log);
    const { docs, editable, revision } = data;
    const model = r.platform === "lemon8" ? JSON.parse(docs["cards.json"]) : null;
    const cards = model?.cards.map((c) =>
      Object.fromEntries(
        Object.entries(c).filter(
          ([k, v]) =>
            (["title", "lead", "eyebrow", "footer", "signal", "note"].includes(k) && typeof v === "string") ||
            (k === "body" && Array.isArray(v) && v.every((t) => typeof t === "string")),
        ),
      ),
    );
    const isCard = file === "cards.json";
    box.innerHTML =
      '<form id="editor"><div class="edit-grid"><section id="fields"></section><section class="live"><small>' +
      (isCard ? "Text layout · use Render for exact artwork" : "Live preview") +
      '</small><div id="proof"></div></section></div>' +
      (editable
        ? ""
        : '<p>Save a new text draft with fresh review records. The original, its images and approvals stay separate. Recheck image markers and references.</p><div class="copy-fields"><label>New title<input required name="title" maxlength="180"></label><label>New slug<input required name="slug" pattern="[a-z0-9]+(-[a-z0-9]+)*" maxlength="70"></label></div>') +
      '<p role="alert"></p><button class="btn primary">' +
      (editable ? "Save draft" : "Save as new draft") +
      "</button></form>";
    const form = box.querySelector("form");
    if (!editable) {
      form.querySelector("input[name=title]").value = r.title;
      form.elements.slug.value = r.id.replace(/^\d+-/, "").slice(0, 60) + "-revision";
    }
    const fields = box.querySelector("#fields");
    const proof = box.querySelector("#proof");
    let active = Math.min(index, (cards?.length || 1) - 1);
    let text = docs[file] ?? "";
    const dirty = () => (box.parentElement.dataset.dirty = "1");
    form.oninput = dirty;
    if (!isCard) {
      fields.innerHTML =
        "<label>" + esc(file) + '<textarea id="markdown" spellcheck="true"></textarea></label>';
      const input = fields.querySelector("textarea");
      input.value = text;
      const preview = () => {
        text = input.value;
        proof.innerHTML = article(
          file === "article-draft.md" ? r : { images: [] },
          file === "caption.md" ? captionCopy(text) : text,
        );
      };
      input.oninput = preview;
      preview();
      input.focus();
    } else {
      const show = () => {
        const c = cards[active];
        fields.innerHTML =
          '<div class="actions"><select aria-label="Edit card">' +
          cards.map((_, i) => '<option value="' + i + '">Card ' + (i + 1) + "</option>").join("") +
          "</select>" +
          (model.theme === "tech-field-note-v0" && cards.length < 50
            ? '<button class="btn" type="button" id="add-card">＋ Add card</button>'
            : "") +
          "</div>";
        const select = fields.querySelector("select");
        select.value = active;
        select.oninput = (e) => e.stopPropagation();
        select.onchange = () => {
          active = Number(select.value);
          show();
        };
        const add = fields.querySelector("#add-card");
        if (add)
          add.onclick = () => {
            cards.push({ eyebrow: "", title: "", lead: "", body: [], signal: "", footer: "" });
            active = cards.length - 1;
            dirty();
            show();
          };
        const preview = () => (proof.innerHTML = cardPreview(c, active));
        for (const name of Object.keys(c)) {
          const label = document.createElement("label");
          label.textContent = name === "body" ? "Body · one point per line" : name;
          const input = document.createElement("textarea");
          input.dataset.field = name;
          input.rows = 2;
          input.value = name === "body" ? c.body.join("\n") : c[name];
          input.oninput = () => {
            c[name] = name === "body" ? input.value.split("\n").filter(Boolean) : input.value;
            preview();
          };
          label.append(input);
          fields.append(label);
        }
        preview();
      };
      show();
    }
    form.onsubmit = (e) => {
      e.preventDefault();
      save(box, {
        action: editable ? "save" : "copy",
        id: r.id,
        platform: r.platform,
        revision,
        file,
        text,
        cards,
        ...(!editable
          ? { title: form.querySelector("input[name=title]").value, slug: form.elements.slug.value }
          : {}),
      });
    };
  } catch (e) {
    box.textContent = e.message;
  }
}
