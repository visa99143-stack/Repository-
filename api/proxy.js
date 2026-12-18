export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, Accept");

  if (req.method === "OPTIONS") return res.status(204).end();

  try {
    const target = req.query?.url;
    if (!target || !String(target).startsWith("https://api-webetu.mesrs.dz/")) {
      return res.status(400).json({ error: "bad url" });
    }

    const headers = {};
    for (const k of ["content-type", "authorization", "accept"]) {
      if (req.headers[k]) headers[k] = req.headers[k];
    }

    const init = { method: req.method, headers };
    if (!["GET", "HEAD"].includes(req.method) && req.body !== undefined) {
      init.body = typeof req.body === "string" ? req.body : JSON.stringify(req.body);
    }

    const upstream = await fetch(target, init);
    const text = await upstream.text();
    res.setHeader("Content-Type", upstream.headers.get("content-type") || "application/json");
    return res.status(upstream.status).send(text);
  } catch (err) {
    return res.status(502).json({ error: "proxy error", details: String(err?.message || err) });
  }
}
