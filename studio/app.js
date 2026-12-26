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
const num = (r) => "#" + r.id.split("-")[0];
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
    ? '<img class="' + cls + '" alt="' + esc(name) + '" src="/image/' + key(r) + "/" + esc(name) + '">'
    : '<span class="empty">No image</span>';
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
  if (r.invalid) return "Check package files";
  if (r.status === "not-recorded") return "Check verification record";
  if (r.issues.length) return r.issues[0].replaceAll("-", " ");
  if (r.state === "published") return "View publication record";
  return r.canExport ? "Validate for export" : "Review package";
}
function board() {
  main.innerHTML =
    '<div class="heading"><h1>Content Board</h1><label class="search"><svg viewBox="0 0 24 24" width="19" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg><input type="search" placeholder="Search titles or IDs" aria-label="Search titles or IDs" value="' +
    esc(query) +
    '"><kbd>/</kbd></label></div><div class="controls"><div id="filters"></div><select aria-label="Platform" id="platform"><option value="">All platforms</option><option value="lemon8">Lemon8</option><option value="x-article">X Article</option><option value="core">Core only</option></select></div><section class="sheet" id="list"></section>';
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
          esc(r.id.slice(num(r).length)) +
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
function article(r) {
  const draft = r.docs["article-draft.md"] || "Missing article-draft.md";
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
function carousel(r) {
  const n = r.images.length;
  if (!n) return "<p>No card previews available</p>";
  return (
    '<div class="viewer">' +
    (r.exports !== "Current"
      ? '<div class="notice">' + esc(r.exports) + " exports · Check before use</div>"
      : r.session
        ? "<small>Temporary render</small>"
        : "") +
    '<div class="slide"><button data-step="-1" aria-label="Previous card">‹</button>' +
    (r.images[index]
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
          (name ? image(r, name) : "—") +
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
    '<div class="actions">' +
    button("render", "Render cards", r.renderable) +
    button("validate", "Validate", r.validatable) +
    button("export", "Export ZIP", r.canExport) +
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
        (r.session ? " (temporary render)" : " (repository)")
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
    '</select></div><div class="split"><section class="sheet pad">' +
    (preview
      ? r.platform === "lemon8"
        ? carousel(r)
        : r.platform === "core"
          ? documentPanel("Core script", r.docs["core-script.md"])
          : article(r)
      : context + actions(r) + log + checks) +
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
function draw() {
  document
    .querySelectorAll("nav button")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.view === view));
  const r = items.find((x) => key(x) === current);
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
    if (!items.some((x) => key(x) === current)) current = items.length ? key(items[0]) : null;
    index = 0;
    draw();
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
      headers: { "X-Studio": "1", "If-Match": r.version },
    });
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
  if (d.view) go(d.view);
  if (d.filter) {
    filter = d.filter;
    rows();
  }
  if (d.preview) go("preview", d.preview);
  if (d.review) go("review", d.review);
  if (d.step) card(index + Number(d.step));
  if (d.card) card(Number(d.card));
  if (d.command) command(d.command);
});
document.addEventListener("keydown", (e) => {
  if ($("#glass-settings").matches(":popover-open")) return;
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
    localStorage.setItem(themeKey, mode);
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
    if (["#a", "#b"].includes(location.hash)) history.replaceState(null, "", location.pathname);
    selectMode(button.dataset.mode);
  };
settings.oninput = applyGlass;
settings.onreset = () => queueMicrotask(applyGlass);
function openTheme() {
  selectMode(location.hash === "#a" ? "crystal" : location.hash === "#b" ? "cream" : mode);
}
window.addEventListener("hashchange", openTheme);
openTheme();
