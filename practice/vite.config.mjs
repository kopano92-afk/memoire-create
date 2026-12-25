// `npm run practice`: the whole website on this computer, with pretend
// payments. It never talks to the live database, storage or Paystack.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const require = createRequire(import.meta.url);
const { store, files } = require("./store.cjs");
const { loadFunctions, payments, emails } = require("./functions.cjs");

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const PORT = 5180;
const ORIGIN = `http://localhost:${PORT}`;

const readBody = async (req) => {
  const parts = [];
  for await (const part of req) parts.push(part);
  return Buffer.concat(parts);
};
const escape = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function behindTheScenes() {
  const orders = store.query("orders", [{ kind: "orderBy", field: "createdAt", dir: "desc" }]);
  const list = (rows) => (rows.length ? `<ul>${rows.join("")}</ul>` : "<p>Nothing yet.</p>");
  return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Behind the scenes</title>
<style>body{font:16px/1.6 system-ui;max-width:680px;margin:40px auto;padding:0 20px;color:#17140f;background:#f7f4ee}li{margin:10px 0}iframe{width:100%;height:520px;border:1px solid #ddd6c8;background:#fff}summary{cursor:pointer}</style>
<h1>Behind the scenes</h1><p>Practice copy only. <a href="/">Back to the website</a> · <a href="/admin">Admin panel</a></p>
<h2>Orders</h2>${list(orders.map(({ path, data }) => {
    const id = path.split("/")[1];
    return `<li>${escape(data.template)}, R${escape(data.total)}${data.gift ? ", gift" : ""}: <a href="/admin/print/${id}">what the printer gets</a> · <a href="/digital/${id}">digital copy</a> (opens once the order is marked as delivered in the admin panel)</li>`;
  }))}
<h2>Emails that would have been sent</h2>${list(emails.map((m) => `<li><details><summary>${escape(m.subject)} (to ${escape(m.to)})</summary><iframe sandbox srcdoc="${escape(m.html)}"></iframe></details></li>`))}`;
}

// The live site does this by itself when a message is saved.
function answerChat(functions, uid) {
  const path = `chats/${uid}/messages`;
  const [last] = store.query(path, [{ kind: "orderBy", field: "createdAt", dir: "desc" }, { kind: "limit", n: 1 }]);
  const messageId = last.path.split("/").at(-1);
  functions.supportAiResponder.created({ id: messageId, data: { data: () => last.data }, params: { customerUid: uid, messageId } })
    .catch((err) => console.error("Support answer failed:", err));
}

const practice = () => ({
  name: "practice-copy",
  transformIndexHtml: {
    order: "pre",
    handler: (html) => html
      .replace(/<script src="https:\/\/js\.paystack\.co[^>]*><\/script>/, "")
      .replace("</body>", '<script type="module" src="/practice/client/page.js"></script></body>'),
  },
  configureServer(server) {
    const functions = loadFunctions(ORIGIN);
    server.middlewares.use(async (req, res, next) => {
      const url = new URL(req.url, ORIGIN);
      const json = (data, status = 200) => {
        res.statusCode = status;
        res.setHeader("content-type", "application/json");
        res.end(JSON.stringify(data ?? null));
      };
      try {
        if (url.pathname.startsWith("/v0/b/practice/o/")) {
          const file = files.read(decodeURIComponent(url.pathname.slice("/v0/b/practice/o/".length)));
          if (!file) { res.statusCode = 404; return res.end(); }
          res.setHeader("content-type", file.type);
          return res.end(file.bytes);
        }
        if (!url.pathname.startsWith("/__practice")) return next();
        // Other websites open in the same browser must not reach the practice data.
        if (req.method !== "GET" && req.headers.origin !== ORIGIN) return json({ message: "Not allowed" }, 403);

        if (url.pathname === "/__practice") {
          res.setHeader("content-type", "text/html; charset=utf-8");
          return res.end(behindTheScenes());
        }
        const body = await readBody(req);
        if (url.pathname === "/__practice/file") {
          const path = url.searchParams.get("path");
          if (req.method === "DELETE") files.remove(path);
          else files.save(path, body, req.headers["content-type"]);
          return json({});
        }
        const data = JSON.parse(body.toString() || "{}");
        if (url.pathname === "/__practice/pay") { payments.set(data.reference, data.amount); return json({}); }
        if (url.pathname === "/__practice/db") {
          if (data.op === "get") return json({ data: store.get(data.path) });
          if (data.op === "query") return json({ rows: store.query(data.path, data.steps) });
          for (const w of data.writes) {
            if (w.op === "set") store.set(w.path, w.data, w.merge, w.replaceFields);
            else if (w.op === "update") store.update(w.path, w.data);
            else store.remove(w.path);
          }
          return json({});
        }
        if (url.pathname === "/__practice/call") {
          const fn = functions[data.name]?.call;
          if (!fn) return json({ code: "not-found", message: "Not available in the practice copy." }, 404);
          const auth = data.uid ? { uid: data.uid, token: { email: "you@practice.local" } } : null;
          const result = await fn({ data: data.data || {}, auth });
          if (data.name === "sendChatMessage" && !data.data?.isAdmin) answerChat(functions, data.uid);
          return json({ data: result });
        }
        return next();
      } catch (err) {
        if (!err.code) console.error(err);
        return json({ code: err.code || "internal", message: err.message }, 400);
      }
    });
  },
});

export default defineConfig({
  root: here(".."),
  envDir: here("."),
  cacheDir: here("../node_modules/.vite-practice"),
  plugins: [react(), practice()],
  resolve: {
    alias: ["app", "auth", "firestore", "functions", "storage"].map((m) => ({ find: `firebase/${m}`, replacement: here(`./client/${m}.js`) })),
  },
  define: {
    "import.meta.env.VITE_PRACTICE": '"true"', // no login page
    "import.meta.env.VITE_IS_LIVE": '"true"',
    "import.meta.env.VITE_FIREBASE_API_KEY": '"practice"',
    "import.meta.env.VITE_FIREBASE_PROJECT_ID": '"practice"',
    "import.meta.env.VITE_PAYSTACK_PUBLIC_KEY": '"practice"',
  },
  server: { port: PORT, strictPort: true, open: process.env.PRACTICE_NO_OPEN ? false : "/", watch: { ignored: ["**/.practice/**"] } },
});
