// RECORDATORIO POR CORREO (GMAIL) DE LAS EVALUACIONES A INSTRUCTORES DE SIMULADOR.
// Se pega en un proyecto de Google Apps Script (script.google.com). Instrucciones
// en LEEME.md (misma carpeta). Los días 1, 10 y 15 de cada mes envía las
// evaluaciones que tocan en el mes en curso, según el cronograma publicado.

/* ==================== CONFIGURACIÓN ==================== */

// ▶ Correo de la Cap. Liz (pregúntale cuál es y escríbelo entre las comillas).
//   Para varios destinatarios: ["liz@ejemplo.com", "otro@ejemplo.com"].
//   Mientras esté vacío, los recordatorios llegan a tu propio correo (el de esta cuenta).
const CORREOS_DESTINO = [""];

// Correo opcional que recibe copia (por ejemplo el tuyo). Vacío = sin copia.
const COPIA = "";

const DESTINATARIO = "Cap. Liz";      // Nombre en el saludo
const DIAS_DE_ENVIO = [1, 10, 15];    // Días del mes
const HORA_DE_ENVIO = 8;              // 8 = entre 8:00 y 9:00 a. m. (hora de CDMX)
// false = correo con diseño, tablas y logo de PRAAT; true = solo texto.
const SOLO_TEXTO = false;
const URL_LOGO = "https://davidfanvilla.github.io/dashboard-operativo-praat/cronograma-simuladores/formatos/logo-praat.png";

// Cronogramas que se incluyen en el correo (cada uno con su sección).
const URL_BASE = "https://davidfanvilla.github.io/dashboard-operativo-praat/";
const PROGRAMAS = [
  { id: "praat", nombre: "Programa PRAAT", url: URL_BASE + "cronograma-simuladores/", color: "#123465", boton: "#ce0034" },
  { id: "volaris", nombre: "Programa Volaris", url: URL_BASE + "cronograma-volaris/", color: "#6E216E", boton: "#B4237F" },
];
const ZONA = "America/Mexico_City";

/* ==================== FUNCIONES PARA USAR ==================== */

// 1) Ejecútala una vez: crea el envío automático (y pide los permisos de Google).
function instalar() {
  ScriptApp.getProjectTriggers()
    .filter((t) => t.getHandlerFunction() === "enviarSiToca")
    .forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("enviarSiToca").timeBased().everyDays(1).atHour(HORA_DE_ENVIO).inTimezone(ZONA).create();
  Logger.log(`Listo: se enviará los días ${DIAS_DE_ENVIO.join(", ")} a las ${HORA_DE_ENVIO}:00 aprox.`);
}

// 2) Envía un ejemplo ahora mismo, sin esperar al día 1, 10 o 15.
function probar() {
  enviarRecordatorio(true);
}

// Para detener los envíos automáticos.
function desinstalar() {
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  Logger.log("Envíos automáticos detenidos.");
}

/* ==================== FUNCIONAMIENTO ==================== */

function enviarSiToca() {
  const hoy = hoyISO();
  if (!DIAS_DE_ENVIO.includes(Number(hoy.slice(8, 10)))) return;
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty("ultimoEnvio") === hoy) return; // evita duplicados
  enviarRecordatorio(false);
  props.setProperty("ultimoEnvio", hoy);
}

function enviarRecordatorio(esPrueba) {
  const hoy = hoyISO();
  const p = partes(hoy);
  const mesTxt = `${MESES_LARGOS[p.m - 1]} de ${p.y}`;

  // Evaluaciones del mes en curso de cada programa.
  const secciones = PROGRAMAS.map((prog) => {
    try {
      // Lee el cronograma publicado en GitHub (lo actualiza la página al guardar).
      const data = leerDatos(prog.url + "datos.js");
      return { prog, lista: pendientes(data).filter((x) => x.fecha && mesIdx(x.fecha) === mesIdx(hoy)) };
    } catch (e) {
      return { prog, lista: [], error: String(e) };
    }
  });
  const total = secciones.reduce((n, x) => n + x.lista.length, 0);

  const destinos = CORREOS_DESTINO.map((c) => c.trim()).filter(Boolean);
  const sinCorreo = !destinos.length;
  const para = sinCorreo ? Session.getEffectiveUser().getEmail() : destinos.join(",");

  const seccionHtml = ({ prog, lista, error }) => {
    const filas = error
      ? `<tr><td colspan="3" style="${TD}">No se pudieron leer los datos de este programa. Revisa el cronograma.</td></tr>`
      : lista.length
        ? lista
            .map(
              (x) =>
                `<tr><td style="${TD}"><b>${esc(x.nombre)}</b></td><td style="${TD}">${esc(x.sim)}</td><td style="${TD}">${fmt(x.fecha)}${x.sugerida ? " <i>(fecha sugerida)</i>" : ""}</td></tr>`,
            )
            .join("")
        : `<tr><td colspan="3" style="${TD}">Este mes no hay evaluaciones programadas.</td></tr>`;
    return `
      <div style="margin:0 0 18px">
        <div style="background:${prog.color};color:white;padding:7px 12px;border-radius:6px 6px 0 0;font-weight:bold">${esc(prog.nombre)}</div>
        <table style="border-collapse:collapse;width:100%;font-size:14px">
          <tr><th style="${TH}">Instructor</th><th style="${TH}">Simulador</th><th style="${TH}">Fecha</th></tr>
          ${filas}
        </table>
        <p style="margin:10px 0 0"><a href="${prog.url}" style="display:inline-block;background:${prog.boton};color:#ffffff;padding:8px 14px;border-radius:6px;text-decoration:none;font-weight:bold;font-size:13px">Abrir cronograma ${esc(prog.nombre.replace("Programa ", ""))}</a></p>
      </div>`;
  };

  // Logo de PRAAT incrustado en el correo (se ve aunque el buzón bloquee imágenes externas).
  let logo = null;
  if (!SOLO_TEXTO) {
    try {
      logo = UrlFetchApp.fetch(URL_LOGO).getBlob().setName("logo-praat.png");
    } catch (e) {}
  }

  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;color:#08132d;max-width:640px">
    ${sinCorreo ? `<p style="background:#fff4d6;padding:8px 12px;border-radius:6px;font-size:13px">Aún no se ha capturado el correo de la ${esc(DESTINATARIO)} en el script; este recordatorio llegó a la cuenta que lo envía.</p>` : ""}
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;background:#ffffff;border:1px solid #c9d9e6;border-bottom:4px solid #123465;border-radius:8px 8px 0 0">
      <tr>
        ${logo ? `<td style="width:130px;padding:12px 0 12px 16px;vertical-align:middle"><img src="cid:logoPraat" alt="PRAAT Escuela de Vuelo" width="120" style="display:block;width:120px;height:auto"></td>` : ""}
        <td style="padding:12px 16px;vertical-align:middle;${logo ? "border-left:2px solid #c9d9e6;" : ""}">
          <div style="font-size:12px;color:#5c687a">PRAAT · Escuela de Vuelo</div>
          <div style="font-size:19px;font-weight:bold;color:#123465">Evaluación de instructores de simulador</div>
          <div style="font-size:13px;color:#ce0034;font-weight:bold">Aviso de ${mesTxt}</div>
        </td>
      </tr>
    </table>
    <div style="border:1px solid #c9d9e6;border-top:0;padding:16px 18px;border-radius:0 0 8px 8px">
      <p style="margin:0 0 14px">Hola ${esc(DESTINATARIO)}, estas son las evaluaciones que tocan en <b>${mesTxt}</b>:</p>
      ${secciones.map(seccionHtml).join("")}
      <p style="font-size:11px;color:#5c687a;margin:6px 0 0">Recordatorio automático de los días ${DIAS_DE_ENVIO.join(", ")} de cada mes, con base en los cronogramas publicados.</p>
    </div>
  </div>`;

  const texto =
    `Hola ${DESTINATARIO}, estas son las evaluaciones que tocan en ${mesTxt}:\n` +
    secciones
      .map(
        ({ prog, lista, error }) =>
          `\n${prog.nombre.toUpperCase()}\n` +
          (error
            ? "No se pudieron leer los datos de este programa."
            : lista.length
              ? lista.map((x) => `• ${x.nombre} – ${x.sim} – ${fmt(x.fecha)}${x.sugerida ? " (fecha sugerida)" : ""}`).join("\n")
              : "Este mes no hay evaluaciones programadas.") +
          `\nCronograma: ${prog.url}`,
      )
      .join("\n") +
    `\n\nSaludos,\nCoordinación PRAAT · Escuela de Vuelo`;

  // Se envía como un correo normal de Gmail (mejor entrega que MailApp) y con el nombre de la cuenta.
  const opciones = SOLO_TEXTO ? {} : { htmlBody: html };
  if (logo) opciones.inlineImages = { logoPraat: logo };
  if (COPIA.trim()) opciones.cc = COPIA.trim();
  GmailApp.sendEmail(para, `Aviso: evaluaciones de instructores de simulador de ${mesTxt}`, texto, opciones);
  Logger.log(`Enviado a ${para}${opciones.cc ? " (copia a " + opciones.cc + ")" : ""}. Evaluaciones del mes: ${total} (${secciones.map((x) => x.prog.nombre + ": " + (x.error ? "error" : x.lista.length)).join(", ")}).`);
}

/* ==================== DATOS Y REGLAS (iguales que el cronograma) ==================== */

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const MESES_LARGOS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const TD = "border:1px solid #c9d9e6;padding:8px 10px;text-align:left";
const TH = "border:1px solid #c9d9e6;padding:8px 10px;text-align:left;background:#e4eff8;font-size:12px";

function leerDatos(url) {
  const txt = UrlFetchApp.fetch(url + "?t=" + Date.now()).getContentText("UTF-8");
  return JSON.parse(txt.slice(txt.indexOf("{"), txt.lastIndexOf("}") + 1));
}
const pad = (n) => String(n).padStart(2, "0");
const hoyISO = () => Utilities.formatDate(new Date(), ZONA, "yyyy-MM-dd");
const esc = (x) => String(x == null ? "" : x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
function partes(f) {
  const [y, m, d] = f.split("-").map(Number);
  return { y, m, d: d || null };
}
const mesIdx = (f) => partes(f).y * 12 + partes(f).m - 1;
function fmt(f) {
  const p = partes(f);
  return (p.d ? p.d + " " : "") + MESES[p.m - 1] + " " + p.y;
}
function sumarMeses(f, n) {
  const p = partes(f),
    i = p.y * 12 + p.m - 1 + n,
    y = Math.floor(i / 12),
    m = (i % 12) + 1;
  return `${y}-${pad(m)}` + (p.d ? "-" + pad(Math.min(p.d, new Date(Date.UTC(y, m, 0)).getUTCDate())) : "");
}
function mesesSiguiente(data, e) {
  if (Number.isFinite(e.siguienteMeses) && e.siguienteMeses > 0) return e.siguienteMeses;
  if (e.resultado === "Aprobatoria") return data.reglas.aprobatoria;
  if (e.resultado === "No aprobatoria") return data.reglas.noAprobatoria;
  return null;
}
const porFecha = (a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0);
// Próxima evaluación de cada instructor y simulador: la programada o la sugerida por la regla.
function pendientes(data) {
  const out = [];
  data.instructores.forEach((ins) =>
    ins.simuladores.forEach((sim) => {
      const evs = data.evaluaciones.filter((e) => e.instructor === ins.id && e.simulador === sim);
      const ultima = evs.filter((e) => e.estado === "Realizada").sort(porFecha).pop();
      const prog = evs.filter((e) => e.estado === "Programada").sort(porFecha)[0];
      if (prog) out.push({ nombre: ins.nombre, sim, fecha: prog.fecha });
      else if (ultima && mesesSiguiente(data, ultima)) out.push({ nombre: ins.nombre, sim, fecha: sumarMeses(ultima.fecha, mesesSiguiente(data, ultima)), sugerida: true });
    }),
  );
  return out.sort(porFecha);
}
