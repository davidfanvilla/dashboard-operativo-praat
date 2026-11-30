// RECORDATORIO POR WHATSAPP DE LAS EVALUACIONES A INSTRUCTORES DE SIMULADOR.
// Lo ejecuta GitHub Actions (.github/workflows/recordatorio-whatsapp.yml) los días
// 1, 10 y 15 de cada mes, con las evaluaciones que tocan en el mes en curso.
// Lee los datos publicados en ../datos.js y envía con CallMeBot.
// Sin CALLMEBOT_APIKEY / WHATSAPP_TELEFONO solo muestra el mensaje (prueba).
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const DIR = __dirname;
const ESTADO = path.join(DIR, "estado.json");
const URL_CRONOGRAMA = "https://davidfanvilla.github.io/dashboard-operativo-praat/cronograma-simuladores/";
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
  const h = partes(HOY),
    MESES_LARGOS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
    mesTxt = `${MESES_LARGOS[h.m - 1]} de ${h.y}`;
  // Solo las evaluaciones que tocan en el mes en curso (programadas o sugeridas por la regla).
  const delMes = pendientes().filter((x) => x.fecha && mesIdx(x.fecha) === mesIdx(HOY));
  const linea = (x) => `• ${x.nombre} – ${x.sim} – ${fmt(x.fecha)}${x.sugerida ? " (fecha sugerida)" : ""}`;
  let t = `*PRAAT · Evaluación de instructores de simulador*\nHola ${DESTINATARIO}, estas son las evaluaciones que tocan en ${mesTxt}:\n\n`;
  t += delMes.length ? delMes.map(linea).join("\n") : "Este mes no hay evaluaciones programadas.";
  t += `\n\nCronograma: ${URL_CRONOGRAMA}`;
  return t;
}

/* ---------- Envío ---------- */
async function main() {
  const estado = fs.existsSync(ESTADO) ? JSON.parse(fs.readFileSync(ESTADO, "utf8")) : { ultimoEnvio: null, historial: [] };

  const texto = mensaje();
  console.log(texto + "\n");
  // Evita enviar dos veces el mismo día si GitHub repite la ejecución.
  if (!FORZAR && estado.ultimoEnvio === HOY) {
    console.log(`Ya se envió hoy (${HOY}).`);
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
