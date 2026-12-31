import { prepare, preview } from "./card-themes.mjs";
import { activity } from "./activity.mjs";
import { openDraft, payload, writeDraft } from "./drafts.mjs";
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { catalog, inspect, read, idPattern } from "./catalog.mjs";
import { validateLemon8, MANIFEST_NAME } from "../tools/lib/lemon8.mjs";

const run = promisify(execFile);
const home = path.resolve(import.meta.dirname, "..");
const fonts = {};
for (const [family, subset, weights] of [
  ["noto-sans-thai", "thai", [400, 700]],
  ["noto-sans-thai", "latin", [400, 700]],
  ["jetbrains-mono", "latin", [700]],
]) {
  for (const weight of weights)
    fonts[subset + "-" + weight + (family === "jetbrains-mono" ? "-mono" : "") + ".woff2"] =
      "node_modules/@fontsource/" +
      family +
      "/files/" +
      family +
      "-" +
      subset +
      "-" +
      weight +
      "-normal.woff2";
}
async function action(snapshot, command, renders, skin) {
  if (skin !== "field") prepare(snapshot, skin);
  const { row, files, exp, out } = snapshot;
  const { id, version } = row;
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "creator-studio-"));
  const put = (name, data) => {
    const file = path.join(cwd, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, data);
  };
  try {
    for (const [name, bytes] of files) {
      if (
        command === "render" &&
        name.startsWith(exp) &&
        (row.images.includes(path.basename(name)) || name === exp + MANIFEST_NAME)
      )
        continue;
      put(name, bytes);
    }
    const scripts = JSON.parse(read(home, "package.json")).scripts;
    const script = command === "render" ? "render:lemon8" : "validate:lemon8";
    const executable = "tools/" + script.replace(":", "-") + ".mjs";
    if (scripts[script] !== "node " + executable) throw Error("Unexpected npm script");
    put("package.json", JSON.stringify({ private: true, scripts: { [script]: scripts[script] } }));
    for (const file of [executable, "tools/lib/lemon8.mjs", ...Object.values(fonts)])
      put(file, read(home, file));
    const { stdout, stderr } = await run("npm", ["--offline", "--ignore-scripts", "run", script, "--", id], {
      cwd,
      timeout: 120000,
    });
    const log = stdout + stderr;
    if (command === "render") {
      const result = validateLemon8({ repoRoot: cwd, requested: id });
      const outputs = new Map();
      for (const name of fs.readdirSync(path.join(cwd, exp))) {
        if (name === MANIFEST_NAME || name.startsWith(id + "-lemon8-"))
          outputs.set(name, read(cwd, exp + name));
      }
      if (!outputs.has(MANIFEST_NAME) || !result.errors.every((e) => !e.includes("rendered asset missing")))
        throw Error("Incomplete render");
      renders.set(id, { version, outputs, result, skin });
    }
    if (command === "export") {
      const names = [
        ...row.images.map((name) => exp + name),
        exp + MANIFEST_NAME,
        out + "caption.md",
        out + "package.yaml",
      ];
      await run("/usr/bin/zip", ["-qj", "package.zip", ...names], { cwd });
      return read(cwd, "package.zip");
    }
    return { log, exit: 0 };
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
}

export function studio(root = home) {
  const renders = new Map();
  let busy = false;
  return http.createServer(async (req, res) => {
    const host = "127.0.0.1:" + req.socket.localPort;
    const origin = "http://" + host;
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'none'",
    );
    const send = (code, body, type = "application/json") => {
      res.writeHead(code, { "Content-Type": type });
      res.end(Buffer.isBuffer(body) ? body : JSON.stringify(body));
    };
    const reject = () => send(403, { log: "Request denied" });
    const { headers, method, url } = req;
    if (
      headers.host !== host ||
      (headers.origin && headers.origin !== origin) ||
      !["none", "same-origin", undefined].includes(headers["sec-fetch-site"])
    )
      return reject();
    try {
      if (method === "GET") {
        const page = url === "/" ? "index.html" : url.slice(1);
        const mime = new Map([
          ["index.html", "text/html; charset=utf-8"],
          ["planner.js", "text/javascript"],
          ["app.js", "text/javascript"],
          ["style.css", "text/css"],
          ["lounge.jpg", "image/jpeg"],
        ]);
        if (mime.has(page)) return send(200, read(home, "studio/" + page), mime.get(page));
        if (Object.hasOwn(fonts, page)) return send(200, read(home, fonts[page]), "font/woff2");
        if (url === "/api/activity") return send(200, activity(root));
        if (url === "/api/items") return send(200, catalog(root, renders));
        const proof = url.match(/^\/proof\/([a-z0-9-]+)\/([a-z]+)\/([a-f0-9]{64})\?card=([1-9]\d*)$/);
        if (proof) {
          const [, id, skin, version, number] = proof;
          if (!idPattern.test(id)) return reject();
          const snapshot = inspect(root, id, "lemon8", renders);
          const { row } = snapshot;
          if (
            !row.renderable ||
            !row.skins.includes(skin) ||
            row.state === "archived" ||
            row.version !== version ||
            Number(number) > row.images.length
          )
            return reject();
          const page = preview(
            snapshot,
            skin,
            Number(number),
            Object.values(fonts).map((file) => [file, read(home, file)]),
          );
          res.setHeader(
            "Content-Security-Policy",
            "sandbox allow-scripts; default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; font-src data:; frame-ancestors 'self'; base-uri 'none'; form-action 'none'",
          );
          return send(200, page, "text/html; charset=utf-8");
        }
        const draft = url.match(/^\/api\/draft\/([a-z0-9-]+)\/(x-article|lemon8)$/);
        if (draft) return send(200, openDraft(root, draft[1], draft[2]));
        const match = url.match(
          /^\/image\/([\da-z-]+)\/(lemon8|x-article)\/([\w-]+\.png)(?:\?v=([a-f0-9]{64}))?$/,
        );
        if (match && idPattern.test(match[1])) {
          const [, id, platform, name] = match;
          const { row, files, out, exp } = inspect(root, id, platform, renders);
          if ((!match[4] || match[4] === row.version) && row.images.includes(name))
            return send(200, files.get((platform === "lemon8" ? exp : out) + name), "image/png");
        }
      }
      if (method === "POST") {
        if (headers.origin !== origin || headers["x-studio"] !== "1") return reject();
        if (url === "/api/activity") {
          const data = await payload(req);
          if (busy) return send(409, { log: "A command is running" });
          return send(200, activity(root, data));
        }
        if (url === "/api/draft") {
          const data = await payload(req);
          if (busy) return send(409, { log: "A command is running" });
          const saved = writeDraft(root, data);
          renders.delete(saved.id);
          return send(200, saved);
        }
        const match = url.match(/^\/api\/(render|validate|export|reset)\/([a-z0-9-]+)$/);
        if (!match || !idPattern.test(match[2])) return reject();
        if (busy) return send(409, { log: "A command is running" });
        const [, command, id] = match;
        const snapshot = inspect(root, id, "lemon8", renders);
        const { row } = snapshot;
        if (!row.validatable || row.state === "archived" || headers["if-match"] !== row.version)
          return send(409, { log: "Unavailable or changed. Refresh the board." });
        const skin = command === "render" ? (headers["x-card-theme"] ?? "field") : (row.skin ?? "field");
        if (!row.skins.includes(skin) || (command !== "render" && headers["x-card-theme"] !== undefined))
          return reject();
        if (command === "reset") {
          renders.delete(id);
          return send(200, { log: "Showing repository files" });
        }
        if ((command === "export" && !row.canExport) || (command === "render" && !row.renderable))
          return reject();
        busy = true;
        try {
          const source = command === "render" && row.session ? inspect(root, id, "lemon8") : snapshot;
          const result = await action(source, command, renders, skin);
          if (command === "export") {
            res.setHeader("Content-Disposition", 'attachment; filename="' + id + '.zip"');
            return send(200, result, "application/zip");
          }
          return send(200, result);
        } finally {
          busy = false;
        }
      }
      send(404, { log: "Not found" });
    } catch (error) {
      send(error.status ?? 500, {
        log: [error.stdout, error.stderr, error.message].filter(Boolean).join("\n"),
        exit: error.code ?? "error",
      });
    }
  });
}
if (import.meta.main) {
  const server = studio();
  server.listen(Number(process.env.STUDIO_PORT || 4317), "127.0.0.1", () =>
    console.log("Creator Studio http://127.0.0.1:" + server.address().port),
  );
}
