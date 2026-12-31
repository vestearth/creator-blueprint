const day = 86400000;
const stamp = (at) => new Date(+new Date(at) + 7 * 3600000).toISOString().slice(0, 16);
const dateKey = (at) => stamp(at).slice(0, 10);
const display = (at) => stamp(at).replace("T", " · ");
const instant = (value) => new Date(value + ":00+07:00").toISOString();
const titles = { history: "Publishing History", performance: "Performance", calendar: "Calendar" };
const byDate = (a, b) => new Date(b.at).getTime() - new Date(a.at).getTime();
const archived = (item) => item.state === "archived";
const dueAt = (post, n) => Date.parse(post.at) + n * day;
const pending = (post, n) => !post.samples.some((s) => Date.parse(s.at) >= dueAt(post, n));
export function planner({ main, esc, modal, label, go, lookup, num }) {
  const tag = (owner) => num(lookup(owner) ?? { id: owner });
  let book,
    view,
    request = 0,
    filter = "",
    metric = "Views",
    cursor = dateKey(Date.now()),
    week = false,
    selected = cursor;
  const nav = document.querySelector("nav [data-view=performance]");
  function notify(data) {
    const count = data.posts
      .filter((p) => !archived(data.items.find((i) => i.owner === p.owner)))
      .reduce(
        (total, p) => total + [7, 30].filter((n) => pending(p, n) && dueAt(p, n) <= Date.now()).length,
        0,
      );
    nav.classList.toggle("has-due", count > 0);
    nav.setAttribute("aria-label", count ? "Performance · " + count + " check-ins due" : "Performance");
    nav.title = count ? count + " check-ins due" : "Performance";
  }
  async function refreshDue() {
    const token = request;
    try {
      const res = await fetch("/api/activity");
      if (res.ok) {
        const data = await res.json();
        if (token === request) notify(data);
      }
    } catch {
      nav.title = "Open Performance to reload reminders";
    }
  }
  const item = (owner) => book.items.find((i) => i.owner === owner);
  const caption = (i) => tag(i.owner) + " · " + label(i.platform) + " · " + i.title;
  const button = (action, text, value = "", cls = "") =>
    `<button class="btn ${cls}" data-act="${action}" data-ref="${esc(value)}">${esc(text)}</button>`;
  const options = (pairs, current) =>
    pairs
      .map(
        ([v, name]) => `<option value="${esc(v)}" ${v === current ? "selected" : ""}>${esc(name)}</option>`,
      )
      .join("");
  function show(target) {
    const recordOwner = pendingOwner;
    if (recordOwner) filter = "";
    pendingOwner = null;
    const token = ++request;
    view = target;
    if (!Object.hasOwn(titles, target)) return false;
    main.innerHTML = '<p role="status">Reading publication records…</p>';
    fetch("/api/activity")
      .then((r) => {
        if (!r.ok) throw Error("Cannot read activity. Check package and activity files.");
        return r.json();
      })
      .then((data) => {
        if (token !== request) return;
        book = data;
        notify(data);
        draw();
        if (recordOwner) form("post", recordOwner);
      })
      .catch((e) => {
        if (token === request) main.textContent = e.message;
      });
    return true;
  }
  function draw() {
    const posts = book.posts.filter((p) => !filter || item(p.owner).platform === filter).sort(byDate);
    const active = book.items.some((i) => !archived(i));
    const action = view === "calendar" ? "plan" : "post";
    const warnings = book.items
      .filter((i) => i.warning)
      .map((i) => `<p class="notice">${esc(caption(i))} · ${i.warning}</p>`)
      .join("");
    const reminders = posts.flatMap((p) =>
      archived(item(p.owner))
        ? []
        : [7, 30].filter((n) => pending(p, n) && dueAt(p, n) <= Date.now()).map((n) => ({ p, n })),
    );
    const summary =
      view === "calendar"
        ? "Bangkok · UTC+7"
        : posts.length + " posts · " + new Set(posts.map((p) => p.owner.split("/")[0])).size + " stories";
    main.innerHTML = `<div class="planner"><div class="pbar"><div><h1>${titles[view]}</h1><small>${summary}</small></div>
 <select aria-label="Filter by platform" id="network">${options(
   [
     ["", "All platforms"],
     ["lemon8", "Lemon8"],
     ["x-article", "X Article"],
   ],
   filter,
 )}</select>
 ${active ? button(action, action === "plan" ? "+ Schedule" : "+ Record post", "", "primary") : ""}</div>
 ${warnings}
 ${view === "performance" ? lemonEntry(posts) : ""}
 ${
   view === "calendar"
     ? calendar(posts)
     : `${reminders.length ? `<div class="remind"><strong>${reminders.length} check-ins due</strong> ${view === "history" ? button("dashboard", "View performance →") : reminders.map(({ p, n }) => button("sample", tag(p.owner) + " · " + label(item(p.owner).platform) + " · Day " + n + " · " + dateKey(dueAt(p, n)), p.id)).join("")}</div>` : ""}
 ${view === "performance" ? compare(posts) : ""}
 <div class="records">${posts.map(card).join("") || "No posts recorded."}</div>`
 }</div>`;
    main.querySelector("#network").onchange = (e) => {
      filter = e.target.value;
      draw();
    };
    const quick = main.querySelector("#lemon-entry");
    if (quick)
      quick.onsubmit = (e) => {
        e.preventDefault();
        form("sample", quick.elements.post.value);
      };
    const pick = main.querySelector("#metric");
    if (pick)
      pick.onchange = (e) => {
        metric = e.target.value;
        draw();
      };
  }
  function lemonEntry(posts) {
    const editable = posts.filter((p) => item(p.owner).platform === "lemon8" && !archived(item(p.owner)));
    if (!editable.length) return "";
    const choices = editable.map((p) => [
      p.id,
      tag(p.owner) +
        " · " +
        display(p.at) +
        " · " +
        item(p.owner).title +
        " · " +
        p.account +
        " · " +
        p.id.split(":")[1],
    ]);
    return `<form id="lemon-entry" class="pbar sheet">
      <strong><span class="badge lemon">Lemon8</span> กรอกสถิติ</strong>
      <select name="post" aria-label="เลือกโพสต์ Lemon8" required>${options(choices, editable[0].id)}</select>
      <button class="btn primary">กรอกยอด</button></form>`;
  }
  function counts(p) {
    const platform = item(p.owner).platform;
    const thai = { Views: "ยอดดู", Likes: "ถูกใจ", Saves: "บันทึก", Shares: "แชร์", Comments: "ความคิดเห็น" };
    const lemon = platform === "lemon8";
    return `<p>${lemon ? "กรอกยอดสะสมที่เห็นใน Lemon8 เว้นช่องที่ไม่ทราบไว้ ถ้ายอดเป็นศูนย์ให้ใส่ 0" : "Enter cumulative totals. Leave unknown values blank."}</p>
      <div class="counts">${book.metrics[platform].map((k) => `<label>${lemon ? thai[k] : k}<input name="${k}" type="number" inputmode="numeric" min="0" step="1" placeholder="—"></label>`).join("")}</div>`;
  }
  function card(p) {
    const i = item(p.owner);
    const pendingChecks = lookup(p.owner)?.pending;
    return `<article class="record sheet"><div class="pbar"><span class="badge ${i.platform === "lemon8" ? "lemon" : ""}">${label(i.platform)}</span>
 <strong>${tag(p.owner)}</strong> ${archived(i) ? '<span class="state">Archived</span>' : ""}<small>${display(p.at)} ICT</small></div>
 <h3>${esc(i.title)}</h3>
 ${pendingChecks ? `<small>Review · ${pendingChecks} open checks</small>` : ""}
 <p><a href="${esc(p.url)}" target="_blank" rel="noreferrer noopener">${esc(p.account)} ↗</a> · ${esc(p.version)}</p>
 ${view === "performance" ? graph(p) : ""}
 <div class="pbar">${button("review", "Review", p.owner)}${archived(i) ? "" : button("sample", "+ Snapshot", p.id)}${view === "history" && !archived(i) ? button("post", "Record again", p.owner) : ""}</div></article>`;
  }
  function form(type, ref = "", plan) {
    const p = book.posts.find((x) => x.id === ref);
    const owner = p?.owner || plan?.owner || ref;
    const lemonSample = p && item(owner).platform === "lemon8";
    const choices = book.items.filter((i) => !archived(i));
    if (owner && !choices.some((i) => i.owner === owner)) return;
    const box = modal(
      {
        sample: lemonSample ? "กรอกสถิติ Lemon8" : "Add snapshot",
        post: "Record publication",
        plan: plan ? "Edit schedule" : "Schedule a post",
      }[type],
    );
    const dialog = box.closest("dialog");
    const fixed = p || plan;
    const initial = owner || choices.find((i) => !filter || i.platform === filter)?.owner;
    const when = type === "plan" ? (plan ? stamp(plan.at) : selected + "T12:00") : stamp(Date.now());
    const input = (name, title, kind = "text") =>
      `<label>${title}<input name="${name}" type="${kind}" required maxlength="${kind === "url" ? 512 : 120}"></label>`;
    box.innerHTML = `<form id="activity"><label>Content<select name="owner" required>${options(
      choices.filter((i) => !fixed || i.owner === owner).map((i) => [i.owner, caption(i)]),
      initial,
    )}</select></label>
 ${p ? `<p>${esc(p.account)} · ${display(p.at)} · ${esc(p.version)}</p>` : ""}
 <label>${{ sample: lemonSample ? "เวลาที่ดูสถิติ" : "Observed", post: "Published", plan: "Planned" }[type]} · Bangkok (UTC+7)<input type="datetime-local" name="at" value="${when}" required></label>
 ${type === "post" ? `<div id="match"></div>${input("url", "Full post URL · x.com or www.lemon8-app.com", "url")}${input("account", "Account")}${input("version", "Package version")}<label><input type="checkbox" name="confirmed" required> I published this post manually.</label><p>Records history only. Review and approval stay unchanged.</p>` : ""}
 ${p ? counts(p) : ""}
 <p role="alert"></p><button class="btn primary">${lemonSample ? "บันทึกสถิติ" : type === "sample" ? "Save snapshot" : type === "plan" ? "Save schedule" : "Save record"}</button>
 ${plan && type === "plan" ? '<button type="button" class="btn" id="cancel-plan">Remove schedule</button>' : ""}</form>`;
    const f = box.querySelector("form");
    if (type === "post") {
      const match = () => {
        const plans = book.plans.filter((a) => a.owner === f.elements.owner.value);
        box.querySelector("#match").innerHTML = plans.length
          ? `<label>Link schedule<select name="plan">${options([["", "Unscheduled"], ...plans.map((a) => [a.id, display(a.at)])], plan?.id)}</select></label>`
          : "";
      };
      f.elements.owner.onchange = match;
      match();
    }
    f.oninput = () => (dialog.dataset.dirty = "1");
    const revision = book.revision;
    async function save(kind) {
      if (dialog.dataset.busy) return;
      dialog.dataset.busy = "1";
      box.querySelector("[role=alert]").textContent = "";
      try {
        const data = Object.fromEntries(new FormData(f));
        const body = {
          type: kind,
          owner: data.owner,
          revision,
          at: instant(data.at),
          plan: type === "post" ? data.plan || undefined : plan?.id,
        };
        if (kind === "post")
          Object.assign(body, {
            url: data.url.trim(),
            version: data.version,
            account: data.account,
            confirmed: !!data.confirmed,
          });
        if (p) {
          body.post = p.id;
          body.values = Object.fromEntries(
            book.metrics[item(owner).platform].filter((k) => data[k] !== "").map((k) => [k, Number(data[k])]),
          );
        }
        if (lemonSample && !Object.keys(body.values).length) throw Error("กรอกตัวเลขอย่างน้อย 1 ช่อง");
        await submit(body);
        if (lemonSample) {
          const note = document.createElement("p");
          note.setAttribute("role", "status");
          note.textContent = "บันทึกสถิติ Lemon8 " + tag(owner) + " แล้ว · " + display(body.at) + " ICT";
          const picker = main.querySelector("#lemon-entry");
          if (picker) picker.elements.post.value = p.id;
          main.querySelector(".planner .pbar").after(note);
        }
        dialog.close();
        dialog.remove();
      } catch (e) {
        box.querySelector("[role=alert]").textContent = e.message;
      } finally {
        delete dialog.dataset.busy;
      }
    }
    f.onsubmit = (e) => {
      e.preventDefault();
      save(type);
    };
    const remove = box.querySelector("#cancel-plan");
    if (remove)
      remove.onclick = () => {
        if (confirm("Remove this scheduled time?")) save("cancel");
      };
  }
  async function submit(body) {
    const res = await fetch("/api/activity", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Studio": "1" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw Error(data.log);
    book = data;
    notify(data);
    if (body.type === "plan" || body.type === "post") {
      selected = cursor = dateKey(body.at);
    }
    if (filter && filter !== item(body.owner).platform) filter = "";
    draw();
  }
  main.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const { act, ref } = b.dataset;
    const plan = book.plans.find((a) => a.id === ref);
    if (act === "dashboard") go("performance");
    else if (act === "review") go("review", ref);
    else if (act === "link") form("post", "", plan);
    else if (act === "editPlan") form("plan", "", plan);
    else if (["plan", "post", "sample"].includes(act)) form(act, ref);
    else navigate(act, ref);
  });
  function compare(posts) {
    const names = [...new Set(Object.values(book.metrics).flat())];
    const ranked = posts
      .map((p) => ({ p, s: p.samples.findLast((s) => metric in s.values) }))
      .filter((x) => x.s)
      .sort((a, b) => b.s.values[metric] - a.s.values[metric]);
    return `<section class="compare-posts sheet"><div class="pbar"><strong>Latest totals</strong><select id="metric" aria-label="Metric">${options(
      names.map((n) => [n, n]),
      metric,
    )}</select></div>
 ${ranked.map(({ p, s }) => `<div class="rank"><span>${tag(p.owner)} · ${dateKey(p.at)} · ${label(item(p.owner).platform)}</span><meter min="0" max="${ranked[0].s.values[metric] || 1}" value="${s.values[metric]}"></meter><b>${s.values[metric].toLocaleString()}</b></div>`).join("") || "<p>Add a snapshot to compare posts.</p>"}</section>`;
  }
  function graph(p) {
    const samples = p.samples.filter((s) => metric in s.values);
    const max = Math.max(1, ...samples.map((s) => s.values[metric]));
    const start = Date.parse(p.at);
    const span = Math.max(1, Date.parse(samples.at(-1)?.at || p.at) - start);
    const points = samples.map((s) => [
      8 + (304 * (Date.parse(s.at) - start)) / span,
      82 - (72 * s.values[metric]) / max,
    ]);
    const names = book.metrics[item(p.owner).platform];
    const checkIns = archived(item(p.owner))
      ? ""
      : [7, 30]
          .map((n) => {
            const due = dateKey(dueAt(p, n));
            const status = pending(p, n)
              ? `<time datetime="${due}">${due}</time>`
              : '<span aria-label="Completed">✓</span>';
            return `<span><b>Day ${n}</b> · ${status}</span>`;
          })
          .join("");
    return `<div class="growth">
    <div class="metric-strip"><strong>${metric === "Views" ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 12Q12-4 22 12Q12 28 2 12Z"/><ellipse cx="12" cy="12" rx="3.5" ry="3.5"/></svg>' : ""}${metric} · ${samples.at(-1)?.values[metric].toLocaleString() ?? "—"}</strong>
    <div class="check-ins">${checkIns}</div></div>
 ${points.length ? `<svg viewBox="0 0 320 92" role="img" aria-label="${metric} over time"><path d="M8 82H312" stroke="currentColor" opacity=".25"/><polyline fill="none" stroke="currentColor" stroke-width="2" points="${points.join(" ")}"/>${points.map(([x, y], j) => `<circle cx="${x}" cy="${y}" r="4" fill="currentColor"><title>${display(samples[j].at)} · ${samples[j].values[metric]}</title></circle>`).join("")}</svg><small>Posted → ${display(samples.at(-1).at)}</small>` : ""}
 ${p.samples.length ? `<details><summary>${p.samples.length} snapshots</summary>${p.samples.map((s) => `<p>${display(s.at)}<br>${names.map((k) => k + " " + (s.values[k] ?? "—")).join(" · ")}</p>`).join("")}</details>` : ""}
</div>`;
  }
  function navigate(action, ref) {
    const base = new Date(cursor);
    if (action === "today") cursor = dateKey(Date.now());
    if (action === "day") cursor = ref;
    if (action === "period") week = ref === "week";
    if (action === "move") {
      if (week) base.setUTCDate(base.getUTCDate() + 7 * Number(ref));
      else base.setUTCMonth(base.getUTCMonth() + Number(ref), 1);
      cursor = dateKey(base);
    }
    selected = cursor;
    draw();
  }
  function calendar(posts) {
    const events = [];
    for (const p of posts) {
      events.push({ ...p, kind: "Posted" });
      if (!archived(item(p.owner)))
        for (const n of [7, 30]) if (pending(p, n)) events.push({ ...p, kind: "Day " + n, at: dueAt(p, n) });
    }
    for (const a of book.plans)
      if (!archived(item(a.owner)) && (!filter || item(a.owner).platform === filter))
        events.push({ ...a, kind: "Planned" });
    events.sort((a, b) => byDate(b, a));
    const start = new Date(week ? cursor : cursor.slice(0, 7) + "-01");
    const offset = (start.getUTCDay() + 6) % 7;
    const count = week
      ? 7
      : 7 *
        Math.ceil(
          (offset + new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0)).getUTCDate()) / 7,
        );
    const dates = Array.from({ length: count }, (_, i) => dateKey(start.getTime() + (i - offset) * day));
    const on = (d) => events.filter((e) => dateKey(e.at) === d);
    const entries = on(selected);
    const today = dateKey(Date.now());
    return `<div class="pbar pager">${button("move", "‹", "-1")}<strong>${week ? dates[0] + " – " + dates[6] : start.toLocaleString("en", { month: "long", year: "numeric", timeZone: "UTC" })}</strong>${button("move", "›", "1")}
 ${button("today", "Today")}${button("period", "Month", "month", week ? "" : "primary")}${button("period", "Week", "week", week ? "primary" : "")}</div>
 <div class="days">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((n) => "<small>" + n + "</small>").join("")}
 ${dates
   .map(
     (
       d,
     ) => `<button data-act="day" data-ref="${d}" aria-label="${d} · ${on(d).length} events" aria-pressed="${d === selected}" class="date ${today === d ? "today" : ""} ${!week && cursor.slice(0, 7) !== d.slice(0, 7) ? "outside" : ""}"><b>${Number(d.slice(-2))}</b>
 ${on(d)
   .map(
     (e) =>
       `<span class="event ${e.kind.split(" ")[0]}" title="${esc(caption(item(e.owner)))} · ${e.kind} · ${stamp(e.at).slice(-5)}" ${e.kind === "Planned" ? 'draggable="true" data-drag="' + e.id + '"' : ""}><span>${tag(e.owner)} ${e.kind}</span></span>`,
   )
   .join("")}</button>`,
   )
   .join("")}</div>
 <div class="pbar agenda"><strong>${selected}</strong>${button("plan", "+ Schedule here")}</div>
 ${
   entries
     .map(
       (
         e,
       ) => `<div class="pbar entry"><span class="event ${e.kind.split(" ")[0]}">${stamp(e.at).slice(-5)} · ${e.kind}</span><strong>${esc(caption(item(e.owner)))}</strong>
 ${e.kind === "Planned" ? button("editPlan", "Edit", e.id) + button("link", "Record post", e.id) : e.kind === "Posted" ? `<a href="${esc(e.url)}" target="_blank" rel="noreferrer noopener">View post ↗</a>` : button("sample", "+ Snapshot", e.id)}</div>`,
     )
     .join("") || "<p>No events on this day.</p>"
 }
 <small>Planned dates can move. Posting is manual. Check-ins follow actual publication.</small>`;
  }
  let drag;
  main.addEventListener("dragstart", (e) => {
    const id = e.target.dataset.drag;
    if (!id) return;
    drag = book.plans.find((a) => a.id === id);
    e.dataTransfer.setData("text/plain", id);
  });
  main.addEventListener("dragend", () => (drag = null));
  main.addEventListener("dragover", (e) => {
    if (drag && e.target.closest(".date")) e.preventDefault();
  });
  main.addEventListener("drop", async (e) => {
    const cell = e.target.closest(".date");
    if (!drag || !cell) return;
    e.preventDefault();
    const { owner, id, at } = drag;
    drag = null;
    try {
      await submit({
        type: "plan",
        owner,
        plan: id,
        revision: book.revision,
        at: instant(cell.dataset.ref + stamp(at).slice(10)),
      });
    } catch (error) {
      alert(error.message);
    }
  });
  let pendingOwner;
  return {
    show,
    refreshDue,
    record(owner) {
      pendingOwner = owner;
      go("history");
    },
  };
}
