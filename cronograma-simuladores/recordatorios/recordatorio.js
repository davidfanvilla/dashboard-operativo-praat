// RECORDATORIO POR WHATSAPP DE LAS EVALUACIONES A INSTRUCTORES DE SIMULADOR.
// Lo ejecuta GitHub Actions (.github/workflows/recordatorio-whatsapp.yml) todos
// los días; solo envía cuando ya pasaron CADA_DIAS desde el último envío.
// Lee los datos publicados en ../datos.js y envía con CallMeBot.
// Sin CALLMEBOT_APIKEY / WHATSAPP_TELEFONO solo muestra el mensaje (prueba).
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const DIR = __dirname;
const ESTADO = path.join(DIR, "estado.json");
const URL_CRONOGRAMA = "https://davidfanvilla.github.io/dashboard-operativo-praat/cronograma-simuladores/";
const CADA_DIAS = Number(process.env.CADA_DIAS || 8);
const DESTINATARIO = process.env.DESTINATARIO || "Cap. Liz";
const FORZAR = process.env.FORZAR === "true";
const APIKEY = (process.env.CALLMEBOT_APIKEY || "").trim();
const TELEFONO = (process.env.WHATSAPP_TELEFONO || "").replace(/[\s-]/g, "");

/* ---------- Datos publicados del cronograma ---------- */
const ctx = {};
vm.runInNewContext(fs.readFileSync(path.join(DIR, "..", "datos.js"), "utf8") + "\nthis.DATOS = DATOS_INICIALES;", ctx);
const data = ctx.DATOS;

/* ---------- Fechas (hora de la Ciudad de México) ---------- */
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const pad = (n) => String(n).padStart(2, "0");
const HOY = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const partes = (f) => {
  const [y, m, d] = f.split("-").map(Number);
  return { y, m, d: d || null };
};
const mesIdx = (f) => partes(f).y * 12 + partes(f).m - 1;
const dia = (f) => {
  const p = partes(f);
  return Date.UTC(p.y, p.m - 1, p.d || 1) / 86400000;
};
const diasHasta = (f) => Math.round(dia(f) - dia(HOY));
const fmt = (f) => {
  const p = partes(f);
  return (p.d ? p.d + " " : "") + MESES[p.m - 1] + " " + p.y;
};
function sumarMeses(f, n) {
  const p = partes(f),
    i = p.y * 12 + p.m - 1 + n,
    y = Math.floor(i / 12),
    m = (i % 12) + 1;
  return `${y}-${pad(m)}` + (p.d ? "-" + pad(Math.min(p.d, new Date(Date.UTC(y, m, 0)).getUTCDate())) : "");
}

/* ---------- Mismas reglas que el cronograma (app.js) ---------- */
function estadoFecha(f) {
  const i = mesIdx(f),
    h = mesIdx(HOY);
  if (i < h || (partes(f).d && i === h && diasHasta(f) < 0)) return "Vencida";
  if (i === h) return "Este mes";
  if (diasHasta(f) <= data.reglas.avisoDias) return "Próxima";
  return "Programada";
}
function mesesSiguiente(e) {
  if (Number.isFinite(e.siguienteMeses) && e.siguienteMeses > 0) return e.siguienteMeses;
  if (e.resultado === "Aprobatoria") return data.reglas.aprobatoria;
  if (e.resultado === "No aprobatoria") return data.reglas.noAprobatoria;
  return null;
}
const porFecha = (a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0);
function pendientes() {
  const out = [];
  data.instructores.forEach((ins) =>
    ins.simuladores.forEach((sim) => {
      const evs = data.evaluaciones.filter((e) => e.instructor === ins.id && e.simulador === sim);
      const ultima = evs.filter((e) => e.estado === "Realizada").sort(porFecha).pop();
      const prog = evs.filter((e) => e.estado === "Programada").sort(porFecha)[0];
      if (prog) out.push({ nombre: ins.nombre, sim, fecha: prog.fecha, estado: estadoFecha(prog.fecha) });
      else if (ultima && mesesSiguiente(ultima)) {
        const f = sumarMeses(ultima.fecha, mesesSiguiente(ultima));
        out.push({ nombre: ins.nombre, sim, fecha: f, estado: estadoFecha(f), sugerida: true });
      } else out.push({ nombre: ins.nombre, sim, fecha: null, estado: "Sin fecha" });
    }),
  );
  return out.sort((a, b) => (a.fecha || "9") < (b.fecha || "9") ? -1 : 1);
}

/* ---------- Mensaje ---------- */
function mensaje() {
  const p = pendientes();
  const linea = (x) => `• ${x.nombre} – ${x.sim}${x.fecha ? " – " + fmt(x.fecha) : ""}${x.sugerida ? " (sugerida)" : ""}`;
  const bloque = (titulo, lista) => (lista.length ? `\n*${titulo}*\n${lista.map(linea).join("\n")}\n` : "");
  const vencidas = p.filter((x) => x.estado === "Vencida"),
    mes = p.filter((x) => x.estado === "Este mes"),
    proximas = p.filter((x) => x.estado === "Próxima"),
    sinFecha = p.filter((x) => x.estado === "Sin fecha");
  const h = partes(HOY);
  let t = `*PRAAT · Evaluación de instructores de simulador*\nHola ${DESTINATARIO}, este es el recordatorio de evaluaciones según el cronograma (${fmt(HOY)}).\n`;
  t += bloque("⚠️ Vencidas", vencidas);
  t += bloque(`📅 Este mes (${MESES[h.m - 1]} ${h.y})`, mes);
  t += bloque(`🔜 Próximas (${data.reglas.avisoDias} días)`, proximas);
  t += bloque("📝 Sin fecha programada", sinFecha);
  if (!vencidas.length && !mes.length && !proximas.length) t += "\nNo hay evaluaciones pendientes en las próximas semanas.\n";
  t += `\nCronograma: ${URL_CRONOGRAMA}`;
  return t;
}

/* ---------- Envío ---------- */
async function main() {
  const estado = fs.existsSync(ESTADO) ? JSON.parse(fs.readFileSync(ESTADO, "utf8")) : { ultimoEnvio: null, historial: [] };
  const desde = estado.ultimoEnvio ? Math.round(dia(HOY) - dia(estado.ultimoEnvio)) : null;
  const texto = mensaje();
  console.log(texto + "\n");
  if (!FORZAR && desde !== null && desde < CADA_DIAS) {
    console.log(`No toca enviar: último envío ${estado.ultimoEnvio} (hace ${desde} días; se envía cada ${CADA_DIAS}).`);
    return;
  }
  if (!APIKEY || !TELEFONO) {
    console.log("::warning::Faltan los secretos CALLMEBOT_APIKEY y/o WHATSAPP_TELEFONO. Ver cronograma-simuladores/recordatorios/LEEME.md");
    return;
  }
  const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(TELEFONO)}&text=${encodeURIComponent(texto)}&apikey=${encodeURIComponent(APIKEY)}`;
  const res = await fetch(url);
  const respuesta = (await res.text()).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (!res.ok || !/queued|sent/i.test(respuesta)) throw Error(`CallMeBot no confirmó el envío (HTTP ${res.status}): ${respuesta.slice(0, 300)}`);
  console.log("Enviado. Respuesta de CallMeBot: " + respuesta.slice(0, 200));
  estado.ultimoEnvio = HOY;
  estado.historial = [{ fecha: HOY, forzado: FORZAR }, ...(estado.historial || [])].slice(0, 20);
  fs.writeFileSync(ESTADO, JSON.stringify(estado, null, 2) + "\n");
}
main().catch((e) => {
  console.error("::error::" + e.message);
  process.exit(1);
});
