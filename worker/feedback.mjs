const MAX_BYTES = 50000;
const limits = {source: 10, actual: 3000, expected: 1500, build: 300, email: 254, nickname: 150};
const schema = `CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY, received_at TEXT NOT NULL, source TEXT NOT NULL,
  actual TEXT NOT NULL, expected TEXT NOT NULL, build TEXT NOT NULL, email TEXT,
  CHECK (source IN ('demo','local','site'))
)`;

function reply(status, title, english, japanese, extraHeaders = {}) {
  // Only fixed text and a server-generated ID are interpolated. Do not reflect input.
  const html = `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · RustMine</title><link rel="stylesheet" href="/feedback/form.css">
<main><a class="brand" href="/">RustMine</a><h1>${title}</h1>
<p>${english}</p><p lang="ja">${japanese}</p><p><a href="/feedback/">Back to feedback / 報告フォームへ</a></p></main></html>`;
  return new Response(html, {status, headers: {
    "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store",
    "Content-Security-Policy": "default-src 'none'; style-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", ...extraHeaders,
  }});
}

async function readBody(req) {
  if (!req.body) return "";
  const reader = req.body.getReader();
  const decoder = new TextDecoder("utf-8", {fatal: true});
  let bytes = 0;
  let body = "";
  try {
    for (;;) {
      const {done, value} = await reader.read();
      if (done) return body + decoder.decode();
      bytes += value.byteLength;
      if (bytes > MAX_BYTES) return null;
      body += decoder.decode(value, {stream: true});
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname !== "/feedback/submit") return env.ASSETS.fetch(req);
    if (req.method !== "POST") return reply(405, "Post only", "Open the feedback form to send a report.", "報告フォームを開いてください。", {Allow: "POST"});
    if (req.headers.get("Origin") !== url.origin) return reply(403, "Use the feedback page", "Open the feedback form on this website and try again.", "このサイトの報告フォームから送信してください。");
    if (req.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase() !== "application/x-www-form-urlencoded")
      return reply(415, "Unsupported format", "Please use the feedback form.", "報告フォームをご利用ください。");
    const invalid = () => reply(400, "Check your report", "Choose where it happened and fill in both parts. If you give an email address, check its format.", "環境を選択し、必須項目を入力してください。");
    const tooLarge = () => reply(413, "Report too long", "Shorten the report and try again.", "内容を短くして再送信してください。");
    try {
      const {success} = await env.FEEDBACK_LIMIT.limit({key: req.headers.get("CF-Connecting-IP") || "unknown"});
      if (!success) return reply(429, "Please wait", "Try again in a minute.", "1分待ってから再送信してください。", {"Retry-After": "60"});
      if (Number(req.headers.get("Content-Length")) > MAX_BYTES) return tooLarge();
      let body;
      try { body = await readBody(req); } catch { return invalid(); }
      if (body === null) return tooLarge();
      const form = new URLSearchParams(body);
      const fields = {};
      for (const [key, max] of Object.entries(limits)) {
        if (form.getAll(key).length > 1) return invalid();
        const value = (form.get(key) || "").trim();
        if (value.length > max || value.includes("\0")) return invalid();
        fields[key] = value;
      }
      if (fields.nickname || !["demo", "local", "site"].includes(fields.source) || !fields.actual || !fields.expected ||
          (fields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email))) return invalid();
      const id = "RM-" + crypto.randomUUID();
      // The dedicated D1 binding is provisioned by Wrangler. Initialize only this table.
      const [, written] = await env.FEEDBACK_DB.batch([
        env.FEEDBACK_DB.prepare(schema),
        env.FEEDBACK_DB.prepare(
          "INSERT INTO reports (id, received_at, source, actual, expected, build, email) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING id"
        ).bind(id, new Date().toISOString(), fields.source, fields.actual, fields.expected, fields.build, fields.email || null),
      ]);
      if (!written.success || written.results?.[0]?.id !== id) throw new Error("Write not confirmed");
      return reply(201, "Report received", `Thank you. Keep your report ID: <strong>${id}</strong>.`, "報告を受け付けました。上の報告IDを保存してください。");
    } catch {
      return reply(503, "Report not saved", "We couldn’t confirm your report was saved. Keep a copy and try again shortly.", "保存を確認できませんでした。内容をコピーしてから、しばらくして再送信してください。", {"Retry-After": "30"});
    }
  },
};
