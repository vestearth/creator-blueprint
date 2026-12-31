import { readFileSync } from "node:fs";
import { THEMES_DIR } from "../tools/lib/lemon8.mjs";

const local = (name) => readFileSync(new URL(name, import.meta.url), "utf8");
const css = local("card-themes.css");
const artwork = local("fit-art.js");
const fitStyles = { pop: local("fit-pop.css"), graphite: local("fit-graphite.css") };
export const themes = ["field", "pop", "graphite"];

// Only modify the in-memory template used by the preview or the isolated npm job.
export function prepare(snapshot, theme) {
  const { row, files, out } = snapshot;
  const model = JSON.parse(files.get(out + "cards.json"));
  const path = THEMES_DIR + "/" + model.theme + "/lemon8-cards.html";
  let html = files.get(path).toString();
  if (theme !== "field") {
    const fit = row.id === "018-keycap-fit" && model.theme === "tech-field-note-v0";
    const extra = fit
      ? `<style media="not all" id="fit-art">${fitStyles[theme]}</style><script>${artwork}</script>`
      : "";
    html = html.replace(
      "</html>",
      () => `<style>${css}</style><script>document.body.dataset.skin="${theme}"</script>${extra}</html>`,
    );
    files.set(path, Buffer.from(html));
  }
  return { html, model };
}

export function preview(snapshot, theme, order, fonts) {
  const { files, row } = snapshot;
  let { html, model } = prepare(snapshot, theme);
  model.asset_base = "";
  for (const card of model.cards) {
    if (card.assets)
      card.assets =
        card.order === order
          ? card.assets.map(
              (name) =>
                "data:image/png;base64," +
                files.get("assets/" + row.id + "/" + name).toString("base64") +
                "#" +
                name,
            )
          : [];
  }
  const tokens = files.get(THEMES_DIR + "/switch-field-notes-v1/tokens.css");
  if (tokens)
    html = html.replace(
      /<link rel="stylesheet" href="(?:\.\.\/switch-field-notes-v1\/)?tokens\.css">/,
      () => "<style>" + tokens + "</style>",
    );
  for (const [path, bytes] of fonts)
    html = html.replaceAll("../../../../../" + path, "data:font/woff2;base64," + bytes.toString("base64"));
  return Buffer.from(
    html.replace("__CARD_DATA__", () => JSON.stringify(model).replaceAll("<", "\\u003c")) +
      `<style>html{overflow:hidden}</style><script>function scaleCard(){document.body.style.transformOrigin='0 0';document.body.style.transform='scale('+Math.min(innerWidth/1080,innerHeight/1440)+')'}scaleCard();addEventListener('resize',scaleCard)</script>`,
  );
}
