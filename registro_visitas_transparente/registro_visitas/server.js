const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
app.set("trust proxy", 1);
app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));

const DATA = path.join(__dirname, "visits.json");
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const PORT = process.env.PORT || 3000;

if (!ADMIN_PASSWORD) {
  console.error("Defina ADMIN_PASSWORD nas variáveis de ambiente antes de iniciar.");
  process.exit(1);
}

function readVisits() {
  try { return JSON.parse(fs.readFileSync(DATA, "utf8")); }
  catch { return []; }
}
function saveVisits(rows) {
  fs.writeFileSync(DATA, JSON.stringify(rows, null, 2));
}
function cleanOldVisits() {
  const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
  saveVisits(readVisits().filter(v => new Date(v.time).getTime() >= cutoff));
}
function adminOnly(req, res, next) {
  const auth = req.headers.authorization || "";
  const expected = "Bearer " + ADMIN_PASSWORD;
  const a = Buffer.from(auth);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ error: "Acesso não autorizado" });
  }
  next();
}

app.post("/api/visit", async (req, res) => {
  if (req.body?.consent !== true) return res.status(400).json({ error: "Consentimento necessário" });

  const forwarded = req.headers["x-forwarded-for"];
  const ip = (forwarded ? forwarded.split(",")[0].trim() : req.ip || "").replace(/^::ffff:/, "");
  const ua = req.headers["user-agent"] || "Desconhecido";
  const visit = {
    id: crypto.randomUUID(),
    time: new Date().toISOString(),
    ip,
    userAgent: ua.slice(0, 500)
  };

  // Geolocalização aproximada opcional: somente país/região/cidade, via IP público.
  // Se a consulta falhar, a visita continua sendo registrada sem localização.
  try {
    if (ip && ip !== "::1" && ip !== "127.0.0.1") {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2500);
      const r = await fetch(`https://ipapi.co/${encodeURIComponent(ip)}/json/`, { signal: controller.signal });
      clearTimeout(timer);
      if (r.ok) {
        const geo = await r.json();
        visit.location = [geo.city, geo.region, geo.country_name].filter(Boolean).join(", ");
      }
    }
  } catch (_) {}

  cleanOldVisits();
  const rows = readVisits();
  rows.push(visit);
  saveVisits(rows);
  res.json({ ok: true });
});

app.get("/api/admin/visits", adminOnly, (req, res) => {
  cleanOldVisits();
  res.json(readVisits().slice().reverse());
});

app.get("/health", (_, res) => res.send("ok"));
app.listen(PORT, () => console.log(`Servidor iniciado na porta ${PORT}`));
