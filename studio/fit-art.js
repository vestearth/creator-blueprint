// Alternate Shift illustrations for the matching keycap-fit plates only.
(() => {
  const cover = card.order === 1;
  if (
    !(cover || card.order === 3) ||
    card.assets?.length !== 1 ||
    card.assets[0].split("#").at(-1) !== "fit-" + card.order + ".png"
  )
    return;
  if (cover && (!card.title.includes("ทำไม Shift ขวา") || card.body?.length)) return;
  if (!cover && (!card.lead.includes("1.75u") || !card.body?.join("").includes("2.75u"))) return;
  const page = String(card.order).padStart(2, "0") + " / " + String(model.cards.length).padStart(2, "0");
  const pop = document.body.dataset.skin === "pop";
  const main = document.querySelector("main");
  main.className = (pop ? "" : "iron ") + (cover ? "front" : "detail");
  document.querySelector("#fit-art").media = "all";
  const lead = text(cover ? card.lead.replace("ปุ่มสีแดง", pop ? "ปุ่มสีเหลือง" : "ปุ่มบน") : card.lead);
  const body = (card.body || []).map(text).join("<br>");
  const signal = text(card.signal),
    footer = text(card.footer);
  const wide = "⇧　Shift" + (cover ? "" : "　2.75u"),
    short = "⇧　Shift" + (cover ? "" : "　1.75u");
  const extra = cover ? "↑" : "A";
  const title = text(card.title);
  if (pop) {
    main.innerHTML = `<header><b>KEYCAP FIT ✳</b>KEYBOARD / 018 <span>${page}</span></header>
 ${cover ? "<h1>" + title.replace("<br>ทำไม Shift ขวา", "<em>SHIFT</em><span>ขวา") + "</span></h1>" : "<h1>" + title + '</h1><p class="math">2.75 − 1.75 <i>= 1u</i></p><p>' + lead + "</p>"}
 <div class="dots"></div><div class="keys"><div class="key wide">${wide}</div><div class="row"><div class="key short">${short}</div><div class="key other">${extra}</div></div>${cover ? '<div class="mark">?</div>' : '<div class="measure">1u</div>'}</div>
 <p class="bottom">${cover ? lead : body + "<br><b>" + signal + "</b>"}</p><footer>${cover ? signal : ""}<span>${footer}</span></footer>`;
  } else {
    main.innerHTML = `<header><b>KB / 018</b> KEYCAP FIT <span>${page}</span></header>
 <h1>${title.replace(cover ? "Shift ขวา" : "หนึ่งช่อง", "<span>$&</span>")}</h1><p>${lead}</p>
 <figure><div class="key long"><span>${wide}</span></div><div class="row"><div class="key"><span>${short}</span></div><div class="key extra"><span>${extra}</span></div></div><div class="measure"><span>${cover ? "?" : "1u"}</span></div></figure>
 <article>${body}</article><aside>${signal}</aside><footer>${footer}${cover ? '<div class="serial"></div>' : ""}</footer>`;
  }
})();
