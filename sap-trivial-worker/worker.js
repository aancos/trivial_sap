// Worker de Cloudflare para el ranking de SAP // TRIVIAL.
// Backend: D1 (SQLite gestionado). Sin Airtable, sin Make, sin claves expuestas en el HTML.
//
// Rutas:
//   POST /api/ranking   { nombre, modulo, aciertos, total, tiempo_seg } -> guarda una fila
//   GET  /api/ranking?modulo=FI&limit=10                                -> top N de ese módulo

// Dominios desde los que se permite llamar a este Worker.
// Añade aquí tu dominio si algún día mueves la app de GitHub Pages a aancos.com.
const ALLOWED_ORIGINS = [
  "https://aancos.github.io",
];

const MODULOS_VALIDOS = ["ALL", "FI", "MM", "SD", "HR", "BTP", "BW", "PM", "QM", "WM", "ABAP", "FIORI", "JOULE"];

function corsHeaders(origin) {
  const allowOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: { ...headers, "Content-Type": "application/json" },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    const headers = corsHeaders(origin);

    if (request.method === "OPTIONS") {
      return new Response(null, { headers });
    }

    if (url.pathname !== "/api/ranking") {
      return json({ ok: false, error: "not_found" }, 404, headers);
    }

    if (request.method === "POST") {
      return handlePost(request, env, headers);
    }
    if (request.method === "GET") {
      return handleGet(url, env, headers);
    }
    return json({ ok: false, error: "method_not_allowed" }, 405, headers);
  },
};

async function handlePost(request, env, headers) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "json_invalido" }, 400, headers);
  }

  let { nombre, modulo, aciertos, total, tiempo_seg } = body || {};

  // Saneado defensivo: nunca confiamos en lo que llega del cliente.
  if (typeof nombre !== "string" || !nombre.trim()) {
    return json({ ok: false, error: "falta_nombre" }, 400, headers);
  }
  nombre = nombre.trim().replace(/[<>]/g, "").slice(0, 24);

  if (!MODULOS_VALIDOS.includes(modulo)) {
    return json({ ok: false, error: "modulo_invalido" }, 400, headers);
  }

  total = Math.max(1, Math.min(parseInt(total, 10) || 10, 50));
  aciertos = Math.max(0, Math.min(parseInt(aciertos, 10) || 0, total));
  tiempo_seg = Math.max(0, Math.min(parseInt(tiempo_seg, 10) || 0, 3600));

  // El cálculo de puntos se hace SIEMPRE en el servidor: el cliente nunca envía "puntos".
  // Aciertos manda (1000 pts c/u), la rapidez solo desempata (hasta 600 pts de bonus).
  const puntos = aciertos * 1000 + Math.max(0, 600 - tiempo_seg);
  const fecha = new Date().toISOString();

  try {
    await env.DB.prepare(
      `INSERT INTO ranking (nombre, modulo, aciertos, total, tiempo_seg, puntos, fecha)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).bind(nombre, modulo, aciertos, total, tiempo_seg, puntos, fecha).run();
  } catch (e) {
    return json({ ok: false, error: "error_db" }, 500, headers);
  }

  return json({ ok: true, puntos }, 200, headers);
}

async function handleGet(url, env, headers) {
  const modulo = url.searchParams.get("modulo") || "ALL";
  if (!MODULOS_VALIDOS.includes(modulo)) {
    return json({ ok: false, error: "modulo_invalido" }, 400, headers);
  }
  const limit = Math.max(1, Math.min(parseInt(url.searchParams.get("limit"), 10) || 10, 50));

  try {
    const { results } = await env.DB.prepare(
      `SELECT nombre, aciertos, total, tiempo_seg, puntos, fecha
       FROM ranking
       WHERE modulo = ?
       ORDER BY puntos DESC, fecha ASC
       LIMIT ?`
    ).bind(modulo, limit).all();

    return json({ ok: true, ranking: results }, 200, headers);
  } catch (e) {
    return json({ ok: false, error: "error_db" }, 500, headers);
  }
}
