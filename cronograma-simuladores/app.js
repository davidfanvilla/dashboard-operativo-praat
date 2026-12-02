// FUNCIONAMIENTO DEL CRONOGRAMA. Los datos están en datos.js.
const PUBLICADOS = DATOS_INICIALES;
// Cada programa (PRAAT, Volaris) guarda sus datos aparte; la página puede fijar su clave y carpeta.
const KEY = window.CRONOGRAMA_KEY || "praat-cronograma-simuladores-v1";
const CARPETA = window.CRONOGRAMA_CARPETA || "cronograma-simuladores";
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const ESTADOS = ["Programada", "Realizada", "Cancelada"];
const RESULTADOS = ["Pendiente", "Aprobatoria", "No aprobatoria", "En capacitación", "No registrado"];
const SIM_ESPECIALES = ["Por confirmar", "No indicado"];

const $ = (id) => document.getElementById(id);
const clone = (x) => JSON.parse(JSON.stringify(x));
const esc = (x) =>
  String(x ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/* ---------- Datos y guardado ---------- */
let data = clone(PUBLICADOS),
  savedAt = null;
let local = null; // copia guardada en este navegador: { data, savedAt, rev, pendiente, base }
// Versión publicada sobre la que se hicieron los cambios de este equipo. Sirve para no
// sobrescribir (y «revivir» lo borrado) si otro equipo publicó algo más reciente.
let base = PUBLICADOS.guardadoEn || "";
try {
  const s = JSON.parse(localStorage.getItem(KEY));
  // Si lo publicado es más reciente que la copia de este navegador y no hay cambios sin publicar, se usa lo publicado.
  const publicadoMasNuevo = s && !s.pendiente && (PUBLICADOS.guardadoEn || "") > ((s.data && s.data.guardadoEn) || "");
  if (s && !publicadoMasNuevo) {
    validar(s.data);
    data = s.data;
    savedAt = s.savedAt;
    local = s;
    base = s.base != null ? s.base : s.pendiente ? "" : (s.data && s.data.guardadoEn) || "";
  }
} catch {}

// Conexión con Google Sheets (../servidor.js). Sin URL, todo queda en este navegador.
const PROGRAMA_ID = CARPETA === "cronograma-volaris" ? "volaris" : "praat";
const EN_LINEA = typeof Servidor !== "undefined" && !!Servidor.url && Servidor.cronograma === true;
let rev = local && local.rev != null ? local.rev : null; // versión vigente en Google Sheets
let textoSync = "";
function guardarLocal(pendiente) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ data, savedAt, rev, pendiente }));
  } catch {}
}
function estadoSync(t) {
  textoSync = t;
  if ($("saved")) $("saved").textContent = t;
}
// Envía el cronograma completo a Google Sheets.
async function subir(mensaje) {
  estadoSync("Guardando en Google Sheets…");
  try {
    const j = await Servidor.guardarCronograma(PROGRAMA_ID, data, rev);
    if (j.conflicto) {
      data = j.data;
      rev = j.rev;
      guardarLocal(false);
      render();
      estadoSync("Sincronizado con Google Sheets.");
      toast("Otra persona guardó cambios antes que tú. Se cargó la versión más reciente; vuelve a hacer tu último cambio.");
      return;
    }
    rev = j.rev;
    guardarLocal(false);
    estadoSync("Guardado en Google Sheets · " + new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" }));
    if (mensaje) toast(mensaje.replace(/ en este navegador/, "") + " · guardado en Google Sheets");
  } catch (e) {
    guardarLocal(true);
    estadoSync("Sin conexión con Google Sheets: el cambio quedó en este equipo y se enviará al volver a abrir la página.");
    toast("No se pudo guardar en Google Sheets (" + e.message + "). El cambio quedó en este equipo.");
  }
}
// Al abrir la página: trae la versión vigente de Google Sheets.
async function cargarDelServidor() {
  estadoSync("Cargando desde Google Sheets…");
  try {
    const j = await Servidor.leerCronograma(PROGRAMA_ID);
    const legado = local && local.rev == null && local.savedAt; // capturado antes de conectar Google Sheets
    if (!j.data) {
      // Primera vez: se suben los datos de este equipo (o los publicados).
      rev = null;
      return subir("Datos del cronograma subidos a Google Sheets");
    }
    if (legado && confirm(`Este equipo tiene cambios guardados el ${new Date(local.savedAt).toLocaleString("es-MX")} que no están en Google Sheets. ¿Subirlos y reemplazar lo que hay en Google Sheets?`)) {
      data = local.data;
      rev = j.rev;
      local = null;
      return subir("Cambios de este equipo subidos a Google Sheets");
    }
    if (local && local.pendiente && local.rev === j.rev) {
      data = local.data;
      rev = j.rev;
      local = null;
      return subir("Cambios pendientes enviados");
    }
    if (local && local.pendiente) toast("Había cambios sin enviar en este equipo, pero el cronograma se actualizó desde otro equipo. Se cargó la versión más reciente.");
    data = j.data;
    rev = j.rev;
    local = null;
    guardarLocal(false);
    render();
    estadoSync("Sincronizado con Google Sheets.");
  } catch (e) {
    estadoSync("No se pudo conectar con Google Sheets; se muestran los datos guardados en este equipo.");
  }
}

function validar(d) {
  if (!d || !Array.isArray(d.instructores) || !Array.isArray(d.evaluaciones))
    throw Error("El archivo no tiene la estructura del cronograma.");
  d.reglas = { ...PUBLICADOS.reglas, ...(d.reglas || {}) };
  if (!Array.isArray(d.simuladores)) d.simuladores = clone(PUBLICADOS.simuladores);
  const ids = new Set();
  d.instructores.forEach((i) => {
    if (typeof i.id !== "string" || typeof i.nombre !== "string" || !Array.isArray(i.simuladores))
      throw Error("Instructor inválido.");
    ids.add(i.id);
  });
  d.evaluaciones.forEach((e) => {
    if (!ids.has(e.instructor)) throw Error("Evaluación con instructor desconocido: " + e.instructor);
    if (!/^\d{4}-\d{2}(-\d{2})?$/.test(e.fecha)) throw Error("Fecha inválida: " + e.fecha);
    if (!ESTADOS.includes(e.estado)) throw Error("Estado inválido: " + e.estado);
    if (!RESULTADOS.includes(e.resultado)) throw Error("Resultado inválido: " + e.resultado);
    if (typeof e.simulador !== "string" || !e.simulador) throw Error("Falta el simulador.");
    if (e.calificacion != null && !Number.isFinite(e.calificacion)) throw Error("Calificación inválida.");
  });
}

function guardar(d, mensaje = "Cambios guardados en este navegador") {
  validar(d);
  d.actualizado = isoHoy();
  const time = new Date().toISOString();
  d.guardadoEn = time;
  data = d;
  savedAt = time;
  if (EN_LINEA) {
    guardarLocal(true);
    render();
    subir(mensaje);
    return;
  }
  localStorage.setItem(KEY, JSON.stringify({ data: d, savedAt: time, base, pendiente: true }));
  local = { data: d, savedAt: time, base, pendiente: true };
  render();
  if (ghToken()) {
    toast(mensaje.replace(/ en este navegador/, "") + " · publicando en GitHub…");
    programarPublicacion();
  } else toast(mensaje);
}

/* ---------- Publicación automática en GitHub (solo quien captura) ---------- */
// Con la llave de GitHub guardada en este equipo, cada cambio se publica solo en
// <carpeta>/datos.js: todos los que abran el cronograma y el correo lo ven.
const GH = { repo: "davidfanvilla/dashboard-operativo-praat", rama: "main", ruta: `${CARPETA}/datos.js`, KEY: "praat-github-token" };
function ghToken() {
  try {
    return localStorage.getItem(GH.KEY) || "";
  } catch {
    return "";
  }
}
function textoDatosJs(d) {
  return (
    `// DATOS PUBLICADOS DEL CRONOGRAMA. Los actualiza la página automáticamente
// al guardar (o reemplaza este archivo con el de «Descargar datos.js»).
//
// Fechas: "AAAA-MM" cuando solo se conoce el mes; "AAAA-MM-DD" con día.
// estado: "Programada" | "Realizada" | "Cancelada"
// resultado: "Pendiente" | "Aprobatoria" | "No aprobatoria" | "En capacitación" | "No registrado"
// «En capacitación»: instructor nuevo; no genera fecha automática (se evalúa ya como instructor).
// siguienteMeses: meses hasta la siguiente evaluación (vacío = según regla).
const DATOS_INICIALES = ` +
    JSON.stringify(d, null, 2) +
    ";\n"
  );
}
async function gh(metodo, cuerpo) {
  const r = await fetch(`https://api.github.com/repos/${GH.repo}/contents/${GH.ruta}` + (metodo === "GET" ? `?ref=${GH.rama}&t=${Date.now()}` : ""), {
    method: metodo,
    cache: "no-store",
    headers: { Authorization: `Bearer ${ghToken()}`, Accept: "application/vnd.github+json" },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok)
    throw Error(
      r.status === 401 ? "la llave de GitHub no es válida o ya venció" : r.status === 403 || r.status === 404 ? "la llave no tiene permiso para escribir en el repositorio" : j.message || "HTTP " + r.status,
    );
  return j;
}
let timerPublicar = null,
  publicando = false,
  publicarOtraVez = false;
function programarPublicacion() {
  clearTimeout(timerPublicar);
  timerPublicar = setTimeout(publicar, 1200);
}
async function publicar() {
  if (!ghToken()) return;
  if (publicando) return void (publicarOtraVez = true);
  publicando = true;
  estadoSync("Publicando en GitHub…");
  try {
    const actual = await gh("GET");
    // Si otro equipo publicó después de que este equipo cargó el cronograma, no se sobrescribe
    // (evita que reaparezca lo que ya se había quitado): se carga lo publicado.
    let remota = null;
    try {
      const txt = new TextDecoder().decode(Uint8Array.from(atob((actual.content || "").replace(/\n/g, "")), (c) => c.charCodeAt(0)));
      remota = JSON.parse(txt.slice(txt.indexOf("{"), txt.lastIndexOf("}") + 1));
    } catch {}
    const remotaEn = (remota && remota.guardadoEn) || "";
    if (remotaEn && remotaEn !== data.guardadoEn && remotaEn > (base || data.guardadoEn || "")) {
      validar(remota);
      data = remota;
      base = remotaEn;
      savedAt = remotaEn;
      localStorage.setItem(KEY, JSON.stringify({ data, savedAt, base, pendiente: false }));
      local = null;
      render();
      estadoSync("El cronograma se modificó desde otro equipo; se cargó la versión más reciente.");
      toast("El cronograma se había modificado desde otro equipo. Se cargó la versión más reciente: revisa y repite el cambio que hiciste en este equipo.");
      return;
    }
    // Marca de tiempo para que los demás equipos reconozcan esta versión como la más reciente.
    if (!data.guardadoEn) data.guardadoEn = new Date().toISOString();
    const enviado = data;
    await gh("PUT", {
      message: `Cronograma ${PROGRAMA_ID === "volaris" ? "Volaris" : "PRAAT"}: actualización desde la página`,
      content: b64(textoDatosJs(enviado)),
      sha: actual.sha,
      branch: GH.rama,
    });
    base = enviado.guardadoEn;
    if (data === enviado) {
      localStorage.setItem(KEY, JSON.stringify({ data, savedAt, base, pendiente: false }));
      local = null;
    } else localStorage.setItem(KEY, JSON.stringify({ data, savedAt, base, pendiente: true }));
    estadoSync(`Publicado en GitHub (${new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })}). Todos lo verán en 1 o 2 minutos.`);
    toast("Cambios publicados: ya se verán en el cronograma y en el correo.");
  } catch (e) {
    estadoSync("No se pudo publicar en GitHub (" + e.message + "). Los cambios quedan en este equipo y se publicarán al guardar de nuevo o al volver a abrir la página.");
    toast("No se pudo publicar en GitHub: " + e.message);
  } finally {
    publicando = false;
    if (publicarOtraVez) {
      publicarOtraVez = false;
      publicar();
    }
  }
}
function b64(texto) {
  let bin = "";
  new TextEncoder().encode(texto).forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
}
// Modo consulta: sin llave de GitHub la página solo muestra el cronograma.
function aplicarModo() {
  const editor = !!ghToken() || EN_LINEA;
  document.body.classList.toggle("solo-lectura", !editor);
  const b = $("gh-conectar");
  if (b) b.textContent = ghToken() ? "GitHub conectado ✓" : "Conectar GitHub (editor)";
}
async function conectarGitHub() {
  if (ghToken()) {
    if (confirm("Este equipo publica tus cambios en GitHub. ¿Desconectarlo? (Quedará en modo consulta.)")) {
      localStorage.removeItem(GH.KEY);
      aplicarModo();
      render();
    }
    return;
  }
  const t = prompt("Pega tu llave de GitHub (empieza con github_pat_). Las instrucciones están en el README del cronograma.");
  if (!t) return;
  localStorage.setItem(GH.KEY, t.trim());
  try {
    await gh("GET");
  } catch (e) {
    localStorage.removeItem(GH.KEY);
    return toast("No se conectó: " + e.message);
  }
  aplicarModo();
  render();
  toast("GitHub conectado. Publicando el cronograma…");
  publicar();
}

/* ---------- Fechas ---------- */
const pad = (n) => String(n).padStart(2, "0");
function isoHoy() {
  const t = new Date();
  return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
}
function partes(f) {
  const [y, m, d] = f.split("-").map(Number);
  return { y, m, d: d || null };
}
const mesIdx = (f) => partes(f).y * 12 + partes(f).m - 1;
const hoyIdx = () => mesIdx(isoHoy());
const idxTexto = (i) => `${MESES[i % 12]} ${Math.floor(i / 12)}`;
function fmtFecha(f) {
  const p = partes(f);
  return (p.d ? p.d + " " : "") + MESES[p.m - 1] + " " + p.y;
}
function sumarMeses(f, n) {
  const p = partes(f),
    i = p.y * 12 + p.m - 1 + n,
    y = Math.floor(i / 12),
    m = (i % 12) + 1;
  let s = `${y}-${pad(m)}`;
  if (p.d) s += "-" + pad(Math.min(p.d, new Date(y, m, 0).getDate()));
  return s;
}
function diasHasta(f) {
  const p = partes(f),
    t = new Date();
  t.setHours(0, 0, 0, 0);
  return Math.round((new Date(p.y, p.m - 1, p.d || 1) - t) / 86400000);
}
// Estado de una fecha pendiente (programada o sugerida).
function estadoFecha(f) {
  const i = mesIdx(f),
    h = hoyIdx(),
    p = partes(f);
  if (i < h || (p.d && i === h && diasHasta(f) < 0)) return "Vencida";
  if (i === h) return "Este mes";
  if (diasHasta(f) <= data.reglas.avisoDias) return "Próxima";
  return "Programada";
}

/* ---------- Cálculos ---------- */
const instructor = (id) => data.instructores.find((i) => i.id === id);
const nombre = (id) => instructor(id)?.nombre || id;
const porFecha = (a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0);
// Evaluación programada que queda cubierta al registrar una realizada en «fecha»: la más
// antigua de ese instructor y simulador (atrasada o hasta 2 meses adelante), o «Por confirmar».
function programadaQueCierra(d, insId, sim, fecha) {
  const limite = sumarMeses(fecha.slice(0, 7), 2);
  const cand = (s) => d.evaluaciones.filter((x) => x.instructor === insId && x.simulador === s && x.estado === "Programada" && x.fecha.slice(0, 7) <= limite).sort(porFecha)[0];
  return cand(sim) || cand("Por confirmar") || null;
}
function mesesSiguiente(e) {
  if (Number.isFinite(e.siguienteMeses) && e.siguienteMeses > 0) return e.siguienteMeses;
  if (e.resultado === "Aprobatoria") return data.reglas.aprobatoria;
  if (e.resultado === "No aprobatoria") return data.reglas.noAprobatoria;
  return null;
}
// Una asignación = instructor + simulador en el que se evalúa.
function asignaciones() {
  const out = [];
  data.instructores.forEach((ins) =>
    ins.simuladores.forEach((sim) => {
      const evs = data.evaluaciones.filter((e) => e.instructor === ins.id && e.simulador === sim);
      const ultima = evs.filter((e) => e.estado === "Realizada").sort(porFecha).pop() || null;
      const prog = evs.filter((e) => e.estado === "Programada").sort(porFecha)[0] || null;
      let proxima = null,
        estado = "Sin programar",
        sugerida = false;
      if (prog) {
        proxima = prog.fecha;
        estado = estadoFecha(prog.fecha);
      } else if (ultima && mesesSiguiente(ultima)) {
        proxima = sumarMeses(ultima.fecha, mesesSiguiente(ultima));
        sugerida = true;
        estado = estadoFecha(proxima) === "Vencida" ? "Vencida" : "Por programar";
      }
      out.push({ ins, sim, ultima, prog, proxima, estado, sugerida });
    }),
  );
  return out;
}

/* ---------- Presentación ---------- */
const pill = (t) => `<span class="pill" data-estado="${esc(t)}">${esc(t)}</span>`;
const resPill = (t) => `<span class="res" data-resultado="${esc(t)}">${esc(t)}</span>`;
// Meses visibles del calendario según el ancho de la pantalla (celular, tablet, computadora).
// Siempre 12 meses; en celular el calendario se desliza de lado (con el nombre fijo a la izquierda).
const mesesVisibles = () => 12;
const inicioCalendario = () => hoyIdx() - 2;
let calInicio = inicioCalendario();

function render() {
  const asig = asignaciones(),
    progs = data.evaluaciones.filter((e) => e.estado === "Programada"),
    h = hoyIdx();
  const vencidas = asig.filter((a) => a.estado === "Vencida").length;
  const sinFecha = asig.filter((a) => !a.prog).length;
  const kpis = [
    ["♙", "Instructores", data.instructores.length, `${asig.length} asignaciones instructor-simulador`],
    ["✓", "Evaluaciones realizadas", data.evaluaciones.filter((e) => e.estado === "Realizada").length, "Historial registrado"],
    ["◷", "Programadas pendientes", progs.length, "Fechas futuras y del mes"],
    ["▦", "Este mes", progs.filter((e) => mesIdx(e.fecha) === h).length, idxTexto(h)],
    ["⚠", "Vencidas", vencidas, "Fecha pasada sin resultado"],
    ["ⓘ", "Sin fecha programada", sinFecha, "Asignaciones por programar"],
  ];
  $("kpis").innerHTML = kpis
    .map(
      ([icon, t, v, s]) =>
        `<article class="kpi"><div class="ktitle"><span class="icon">${icon}</span>${esc(t)}</div><div class="kvalue">${v}</div><small>${esc(s)}</small></article>`,
    )
    .join("");

  $("dates").textContent = `Hoy: ${fmtFecha(isoHoy())} | Última actualización de datos: ${fmtFecha(data.actualizado || PUBLICADOS.actualizado)} | Aviso de próximas: ${data.reglas.avisoDias} días`;
  $("reglas").textContent = `Resultado aprobatorio: siguiente evaluación a ${data.reglas.aprobatoria} meses. Resultado no aprobatorio: siguiente evaluación a ${data.reglas.noAprobatoria} meses. Cada evaluación puede tener su propio intervalo en «Meses hasta la siguiente».`;

  renderProximas(asig);
  renderCalendario(asig);
  renderHistorial();
  renderInstructores();
  etiquetarTablas();

  $("saved").textContent = EN_LINEA || (ghToken() && textoSync)
    ? textoSync
    : savedAt
      ? "Último guardado en este navegador: " + new Date(savedAt).toLocaleString("es-MX") + "."
      : "Datos publicados en GitHub (datos.js).";
  $("warning").textContent =
    !EN_LINEA && !ghToken() && local && local.pendiente
      ? "Hay cambios guardados solo en este equipo. Para que todos los vean, pulsa «Conectar GitHub (editor)» o usa «Descargar datos.js» y súbelo a GitHub."
      : "";
}

function renderProximas(asig) {
  const filas = [
    ...data.evaluaciones
      .filter((e) => e.estado === "Programada")
      .map((e) => ({ fecha: e.fecha, ins: e.instructor, sim: e.simulador, estado: estadoFecha(e.fecha), notas: e.notas, ev: e })),
    ...asig
      .filter((a) => a.sugerida)
      .map((a) => ({
        fecha: a.proxima,
        ins: a.ins.id,
        sim: a.sim,
        estado: a.estado,
        notas: `Sugerida: ${mesesSiguiente(a.ultima)} meses después de la evaluación de ${fmtFecha(a.ultima.fecha)} (${a.ultima.resultado.toLowerCase()}).`,
        sug: true,
      })),
  ].sort(porFecha);
  $("proximas").innerHTML =
    `<thead><tr><th>Instructor</th><th>Fecha</th><th>Simulador</th><th>Estado</th><th>Notas</th><th class="acc">Acción</th></tr></thead><tbody>` +
    (filas.length
      ? filas
          .map(
            (f) => `<tr><td>${esc(nombre(f.ins))}</td><td><b>${fmtFecha(f.fecha)}</b></td><td>${esc(f.sim)}</td><td>${pill(f.sug && f.estado !== "Vencida" ? "Por programar" : f.estado)}</td><td class="txt">${esc(f.notas)}</td><td class="acc">${
              f.sug
                ? `<button class="mini" data-programar="${esc(f.ins)}|${esc(f.sim)}|${f.fecha}">Programar</button>`
                : `<button class="mini primary" data-resultado="${esc(f.ev.id)}">Registrar resultado</button> <button class="mini" data-editar="${esc(f.ev.id)}" aria-label="Editar">✎</button>`
            }</td></tr>`,
          )
          .join("")
      : `<tr><td colspan="6">Sin evaluaciones programadas.</td></tr>`) +
    "</tbody>";
}

function renderCalendario(asig) {
  const n = mesesVisibles(),
    meses = Array.from({ length: n }, (_, k) => calInicio + k),
    h = hoyIdx();
  // Filas: asignaciones vigentes y combinaciones que solo aparecen en el historial.
  const filas = asig.map((a) => ({ ins: a.ins, sim: a.sim, a }));
  data.evaluaciones.forEach((e) => {
    if (!filas.some((f) => f.ins.id === e.instructor && f.sim === e.simulador))
      filas.push({ ins: instructor(e.instructor), sim: e.simulador, a: null });
  });
  const orden = data.instructores.map((i) => i.id);
  filas.sort((x, y) => orden.indexOf(x.ins.id) - orden.indexOf(y.ins.id));
  let html = `<thead><tr><th class="cal-nombre">Instructor · simulador</th>${meses
    .map((m) => `<th class="${m === h ? "hoy" : ""}">${idxTexto(m)}</th>`)
    .join("")}</tr></thead><tbody>`;
  filas.forEach((f) => {
    html += `<tr><td class="cal-nombre">${esc(f.ins.nombre)}<br><small>${esc(f.sim)}</small></td>`;
    meses.forEach((m) => {
      const evs = data.evaluaciones.filter(
        (e) => e.instructor === f.ins.id && e.simulador === f.sim && e.estado !== "Cancelada" && mesIdx(e.fecha) === m,
      );
      let marcas = evs
        .map((e) => {
          const fecha = fmtFecha(e.fecha);
          if (e.estado === "Realizada") {
            const cls = e.resultado === "Aprobatoria" ? "ok" : e.resultado === "No aprobatoria" ? "bad" : e.resultado === "En capacitación" ? "cap" : "done";
            return `<span class="mk ${cls}" title="${esc(`${fecha} · Realizada · ${e.resultado}`)}">${cls === "bad" ? "✗" : cls === "cap" ? "C" : "✓"}</span>`;
          }
          const late = estadoFecha(e.fecha) === "Vencida";
          return `<span class="mk ${late ? "late" : "prog"}" title="${esc(`${fecha} · ${late ? "Vencida" : "Programada"}`)}">●</span>`;
        })
        .join("");
      if (f.a?.sugerida && mesIdx(f.a.proxima) === m)
        marcas += `<span class="mk sug" title="${esc("Sugerida · " + fmtFecha(f.a.proxima))}">◌</span>`;
      html += `<td class="${m === h ? "hoy" : ""}">${marcas}</td>`;
    });
    html += "</tr>";
  });
  $("calendario").innerHTML = html + "</tbody>";
  // En pantallas angostas, desliza el calendario para que el mes actual quede a la vista.
  requestAnimationFrame(() => {
    const caja = $("calendario").parentElement,
      hoyTh = $("calendario").querySelector("th.hoy"),
      nombre = $("calendario").querySelector("th.cal-nombre");
    if (hoyTh && nombre && caja.scrollWidth > caja.clientWidth) caja.scrollLeft = hoyTh.offsetLeft - nombre.offsetWidth - 70;
  });
}

function opciones(lista, sel, todas) {
  return (todas ? `<option value="">${todas}</option>` : "") +
    lista.map((v) => {
      const [val, txt] = Array.isArray(v) ? v : [v, v];
      return `<option value="${esc(val)}" ${val === sel ? "selected" : ""}>${esc(txt)}</option>`;
    }).join("");
}
function todosSimuladores() {
  const s = new Set([...data.simuladores]);
  data.instructores.forEach((i) => i.simuladores.forEach((x) => s.add(x)));
  data.evaluaciones.forEach((e) => s.add(e.simulador));
  SIM_ESPECIALES.forEach((x) => s.delete(x));
  return [...s, ...SIM_ESPECIALES];
}
function renderHistorial() {
  const fi = $("f-instructor").value,
    fs = $("f-simulador").value,
    fe = $("f-estado").value;
  $("f-instructor").innerHTML = opciones(data.instructores.map((i) => [i.id, i.nombre]), fi, "Todos");
  $("f-simulador").innerHTML = opciones(todosSimuladores(), fs, "Todos");
  $("f-estado").innerHTML = opciones(ESTADOS, fe, "Todos");
  const lista = data.evaluaciones
    .filter((e) => (!fi || e.instructor === fi) && (!fs || e.simulador === fs) && (!fe || e.estado === fe))
    .sort(porFecha)
    .reverse();
  $("historial").innerHTML =
    `<thead><tr><th>Instructor</th><th>Fecha</th><th>Simulador</th><th>Estado</th><th>Resultado</th><th>Calificación</th><th>Siguiente</th><th>Evaluador</th><th>Notas</th><th class="acc">Acción</th></tr></thead><tbody>` +
    (lista.length
      ? lista
          .map((e) => {
            const m = e.estado === "Realizada" ? mesesSiguiente(e) : null;
            return `<tr class="${e.estado === "Cancelada" ? "cancelada" : ""}"><td>${esc(nombre(e.instructor))}</td><td><b>${fmtFecha(e.fecha)}</b></td><td>${esc(e.simulador)}</td><td>${pill(e.estado === "Programada" ? estadoFecha(e.fecha) : e.estado)}</td><td>${resPill(e.resultado)}</td><td>${e.calificacion != null ? `<b>${e.calificacion}</b>` : "—"}</td><td>${m ? `${m} meses<br><small>${fmtFecha(sumarMeses(e.fecha, m))}</small>` : "—"}</td><td>${esc(e.evaluador) || "—"}</td><td class="txt">${esc(e.notas)}</td><td class="acc"><button class="mini" data-editar="${esc(e.id)}" aria-label="Editar">✎</button></td></tr>`;
          })
          .join("")
      : `<tr><td colspan="10">No hay evaluaciones con esos filtros.</td></tr>`) +
    "</tbody>";
  etiquetarTablas();
}

// En celular las tablas se muestran como tarjetas: cada celda lleva el nombre de su columna.
function etiquetarTablas() {
  for (const id of ["proximas", "instructores", "historial"]) {
    const t = $(id),
      titulos = [...t.querySelectorAll("thead th")].map((th) => th.textContent.trim());
    t.querySelectorAll("tbody tr").forEach((tr) => [...tr.children].forEach((td, i) => td.setAttribute("data-label", titulos[i] || "")));
  }
}

function renderInstructores() {
  const asig = asignaciones();
  $("instructores").innerHTML =
    `<thead><tr><th>Instructor</th><th>Simuladores · próxima evaluación</th><th>Última evaluación</th><th class="acc">Acción</th></tr></thead><tbody>` +
    data.instructores
      .map((i) => {
        const ult = data.evaluaciones.filter((e) => e.instructor === i.id && e.estado === "Realizada").sort(porFecha).pop();
        const chips = asig
          .filter((a) => a.ins.id === i.id)
          .map(
            (a) =>
              `<span class="chip" data-estado="${esc(a.estado)}" title="${esc(a.estado)}">${esc(a.sim)} · ${a.proxima ? fmtFecha(a.proxima) + (a.sugerida ? " (sugerida)" : "") : "sin fecha"}</span>`,
          )
          .join(" ");
        const ultTxt = ult
          ? `${fmtFecha(ult.fecha)} · ${esc(ult.simulador)}<br>${resPill(ult.resultado)}${ult.calificacion != null ? ` <b>${ult.calificacion}</b>` : ""}`
          : "—";
        return `<tr><td>${esc(i.nombre)}</td><td>${chips}</td><td>${ultTxt}</td><td class="acc"><button class="mini primary" data-realizada-ins="${esc(i.id)}">＋ Evaluación realizada</button> <button class="mini" data-instructor="${esc(i.id)}">Editar</button> <button class="mini danger" data-borrar-ins="${esc(i.id)}">Eliminar</button></td></tr>`;
      })
      .join("") +
    "</tbody>";
}

/* ---------- Editor de evaluaciones ---------- */
const fEv = $("form-evaluacion");
let editando = null;
function simuladoresPara(insId, actual) {
  const propios = instructor(insId)?.simuladores || [];
  const resto = todosSimuladores().filter((s) => !propios.includes(s));
  const lista = [...propios, ...resto];
  if (actual && !lista.includes(actual)) lista.unshift(actual);
  return lista;
}
function abrirEvaluacion(ev, preset = {}) {
  editando = ev ? ev.id : null;
  const e = { instructor: data.instructores[0]?.id, simulador: "", fecha: isoHoy().slice(0, 7), estado: "Programada", resultado: "Pendiente", siguienteMeses: null, evaluador: "", notas: "", ...(ev || {}), ...preset };
  $("ev-titulo").textContent = ev ? "Editar evaluación" : "Registrar evaluación";
  $("ev-borrar").hidden = !ev;
  fEv.instructor.innerHTML = opciones(data.instructores.map((i) => [i.id, i.nombre]), e.instructor);
  fEv.simulador.innerHTML = opciones(simuladoresPara(e.instructor, e.simulador), e.simulador || instructor(e.instructor)?.simuladores[0]);
  fEv.estado.innerHTML = opciones(ESTADOS, e.estado);
  opcionesResultado(e.estado, e.resultado);
  fEv.calificacion.value = e.calificacion ?? "";
  const p = partes(e.fecha);
  fEv.mes.value = `${p.y}-${pad(p.m)}`;
  fEv.dia.value = p.d || "";
  fEv.siguienteMeses.value = e.siguienteMeses ?? "";
  fEv.evaluador.value = e.evaluador || "";
  fEv.notas.value = e.notas || "";
  fEv.auto.checked = true;
  actualizarAyuda();
  $("dlg-evaluacion").showModal();
}
function actualizarAyuda() {
  const res = fEv.resultado.value,
    regla = res === "Aprobatoria" ? data.reglas.aprobatoria : res === "No aprobatoria" ? data.reglas.noAprobatoria : null;
  fEv.siguienteMeses.placeholder = regla
    ? `Según regla: ${regla}`
    : res === "En capacitación"
      ? "Sin fecha automática: se evalúa ya como instructor"
      : "Sin regla para este resultado";
  const meses = Number(fEv.siguienteMeses.value) || regla;
  const visible = fEv.estado.value === "Realizada" && meses && fEv.mes.value;
  $("auto-wrap").hidden = !visible;
  if (visible) {
    const f = fEv.mes.value + (fEv.dia.value ? "-" + pad(fEv.dia.value) : "");
    $("auto-texto").textContent = `Programar automáticamente la siguiente evaluación: ${fmtFecha(sumarMeses(f, meses))} (${meses} meses)`;
  }
}
fEv.instructor.onchange = () => {
  fEv.simulador.innerHTML = opciones(simuladoresPara(fEv.instructor.value), instructor(fEv.instructor.value)?.simuladores[0]);
};
// En una evaluación realizada el resultado es obligatorio y no puede quedar «Pendiente».
function opcionesResultado(estadoEv, sel) {
  if (estadoEv === "Realizada")
    fEv.resultado.innerHTML =
      `<option value="">Elige el resultado…</option>` + opciones(RESULTADOS.filter((r) => r !== "Pendiente"), sel === "Pendiente" ? "" : sel);
  else fEv.resultado.innerHTML = opciones(RESULTADOS, estadoEv === "Programada" ? "Pendiente" : sel);
}
fEv.estado.onchange = () => {
  opcionesResultado(fEv.estado.value, fEv.resultado.value);
  actualizarAyuda();
};
for (const n of ["resultado", "siguienteMeses", "mes", "dia"]) fEv[n].addEventListener("input", actualizarAyuda);

fEv.onsubmit = (ev) => {
  ev.preventDefault();
  const dia = fEv.dia.value ? Number(fEv.dia.value) : null;
  const [y, m] = fEv.mes.value.split("-").map(Number);
  if (dia && dia > new Date(y, m, 0).getDate()) return toast("Ese día no existe en el mes elegido.");
  const e = {
    id: editando || "ev-" + Date.now().toString(36),
    instructor: fEv.instructor.value,
    simulador: fEv.simulador.value,
    fecha: fEv.mes.value + (dia ? "-" + pad(dia) : ""),
    estado: fEv.estado.value,
    resultado: fEv.resultado.value,
    siguienteMeses: fEv.siguienteMeses.value ? Number(fEv.siguienteMeses.value) : null,
    evaluador: fEv.evaluador.value.trim(),
    calificacion: fEv.calificacion.value !== "" ? Number(fEv.calificacion.value) : null,
    notas: fEv.notas.value.trim(),
  };
  if (e.estado === "Realizada" && e.resultado === "Pendiente")
    return toast("Indica el resultado o elige «No registrado».");
  const d = clone(data);
  const i = d.evaluaciones.findIndex((x) => x.id === e.id);
  let cerrada = null;
  if (i >= 0) d.evaluaciones[i] = e;
  else {
    // Una evaluación realizada nueva ocupa el lugar de la que estaba programada para ese
    // instructor y simulador (o «Por confirmar»), para que no queden dos y haya que borrar una.
    cerrada = e.estado === "Realizada" ? programadaQueCierra(d, e.instructor, e.simulador, e.fecha) : null;
    if (cerrada) {
      e.id = cerrada.id;
      if (!e.notas && cerrada.notas) e.notas = cerrada.notas;
      d.evaluaciones[d.evaluaciones.indexOf(cerrada)] = e;
    } else d.evaluaciones.push(e);
  }
  let msg = "Evaluación guardada en este navegador";
  if (cerrada) msg += `. Sustituyó a la programada de ${fmtFecha(cerrada.fecha)}`;
  const meses = mesesSiguiente(e);
  if (e.estado === "Realizada" && meses && !$("auto-wrap").hidden && fEv.auto.checked) {
    const yaHay = d.evaluaciones.some(
      (x) => x.id !== e.id && x.estado === "Programada" && x.instructor === e.instructor && x.simulador === e.simulador && x.fecha > e.fecha,
    );
    if (yaHay) msg += ". Ya existía una siguiente evaluación programada; no se creó otra";
    else {
      const sig = sumarMeses(e.fecha, meses);
      d.evaluaciones.push({
        id: "ev-" + (Date.now() + 1).toString(36),
        instructor: e.instructor,
        simulador: e.simulador,
        fecha: sig,
        estado: "Programada",
        resultado: "Pendiente",
        siguienteMeses: null,
        evaluador: "",
        calificacion: null,
        notas: `Generada automáticamente: ${meses} meses después de la evaluación de ${fmtFecha(e.fecha)} (${e.resultado.toLowerCase()}).`,
      });
      msg += `. Siguiente programada: ${fmtFecha(sig)}`;
    }
  }
  try {
    guardar(d, msg);
    $("dlg-evaluacion").close();
  } catch (err) {
    toast(err.message);
  }
};
$("ev-borrar").onclick = () => {
  if (!editando || !confirm("¿Eliminar esta evaluación del cronograma?")) return;
  const d = clone(data);
  d.evaluaciones = d.evaluaciones.filter((x) => x.id !== editando);
  guardar(d, "Evaluación eliminada");
  $("dlg-evaluacion").close();
};

/* ---------- Editor de instructores ---------- */
const fIn = $("form-instructor");
let editandoIns = null;
function abrirInstructor(id) {
  editandoIns = id || null;
  const ins = id ? instructor(id) : { nombre: "", simuladores: [] };
  $("in-titulo").textContent = id ? "Editar instructor" : "Nuevo instructor";
  $("in-borrar").hidden = !id;
  fIn.nombre.value = ins.nombre;
  fIn.otros.value = "";
  $("in-sims").innerHTML = [...new Set([...todosSimuladores().filter((s) => s !== "No indicado"), ...ins.simuladores])]
    .map((s) => `<label class="check"><input type="checkbox" value="${esc(s)}" ${ins.simuladores.includes(s) ? "checked" : ""}/> ${esc(s)}</label>`)
    .join("");
  $("dlg-instructor").showModal();
}
fIn.onsubmit = (ev) => {
  ev.preventDefault();
  const otros = fIn.otros.value.split(",").map((s) => s.trim()).filter(Boolean);
  const sims = [...new Set([...[...$("in-sims").querySelectorAll("input:checked")].map((c) => c.value), ...otros])];
  if (!sims.length) return toast("Marca al menos un simulador (o «Por confirmar»).");
  const d = clone(data);
  otros.forEach((s) => !d.simuladores.includes(s) && d.simuladores.push(s));
  const nombreNuevo = fIn.nombre.value.trim();
  if (editandoIns) {
    const ins = d.instructores.find((i) => i.id === editandoIns);
    // Si «Por confirmar» se cambia por un simulador real, sus evaluaciones programadas pasan a ese simulador.
    const nuevoSim = sims.find((s) => !ins.simuladores.includes(s) && s !== "Por confirmar");
    if (ins.simuladores.includes("Por confirmar") && !sims.includes("Por confirmar") && nuevoSim)
      d.evaluaciones.forEach((e) => {
        if (e.instructor === ins.id && e.simulador === "Por confirmar" && e.estado === "Programada") e.simulador = nuevoSim;
      });
    ins.nombre = nombreNuevo;
    ins.simuladores = sims;
  } else {
    let id = nombreNuevo.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/^cap\.?\s*/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "instructor";
    while (d.instructores.some((i) => i.id === id)) id += "-2";
    d.instructores.push({ id, nombre: nombreNuevo, simuladores: sims });
  }
  try {
    guardar(d, "Instructor guardado");
    $("dlg-instructor").close();
  } catch (err) {
    toast(err.message);
  }
};
$("in-borrar").onclick = () => {
  if (!editandoIns) return;
  const n = data.evaluaciones.filter((e) => e.instructor === editandoIns).length;
  eliminarInstructor(editandoIns) && $("dlg-instructor").close();
};
function eliminarInstructor(id) {
  const ins = instructor(id),
    n = data.evaluaciones.filter((e) => e.instructor === id).length;
  const pregunta = n
    ? `¿Eliminar a ${ins.nombre} y sus ${n} evaluaciones (historial y fechas programadas)? Exporta un JSON antes si quieres conservar una copia.`
    : `¿Eliminar a ${ins.nombre}?`;
  if (!confirm(pregunta)) return false;
  const d = clone(data);
  d.instructores = d.instructores.filter((i) => i.id !== id);
  d.evaluaciones = d.evaluaciones.filter((e) => e.instructor !== id);
  guardar(d, "Instructor eliminado");
  return true;
}

/* ---------- Botones y eventos ---------- */
function toast(t) {
  // Dentro de la ventana abierta para que no quede oculto detrás de ella.
  (document.querySelector("dialog[open]") || document.body).appendChild($("toast"));
  $("toast").textContent = t;
  $("toast").style.display = "block";
  clearTimeout(toast.t);
  toast.t = setTimeout(() => ($("toast").style.display = "none"), 4500);
}
function descargar(nombreArchivo, texto, tipo) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([texto], { type: tipo }));
  a.download = nombreArchivo;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
document.addEventListener("click", (ev) => {
  const b = ev.target.closest("button");
  if (!b) return;
  if (b.classList.contains("cerrar")) b.closest("dialog").close();
  if (b.dataset.editar) abrirEvaluacion(data.evaluaciones.find((e) => e.id === b.dataset.editar));
  if (b.dataset.resultado)
    abrirEvaluacion(data.evaluaciones.find((e) => e.id === b.dataset.resultado), { estado: "Realizada", resultado: "" });
  if (b.dataset.programar) {
    const [ins, sim, fecha] = b.dataset.programar.split("|");
    abrirEvaluacion(null, { instructor: ins, simulador: sim, fecha, notas: "Programada según la regla de estandarización." });
  }
  if (b.dataset.instructor) abrirInstructor(b.dataset.instructor);
  if (b.dataset.borrarIns) eliminarInstructor(b.dataset.borrarIns);
  if (b.dataset.realizadaIns) abrirEvaluacion(null, { estado: "Realizada", resultado: "", fecha: isoHoy(), instructor: b.dataset.realizadaIns });
});
const nuevaRealizada = () => abrirEvaluacion(null, { estado: "Realizada", resultado: "", fecha: isoHoy() });
$("nueva").onclick = () => abrirEvaluacion(null);
$("nueva-realizada").onclick = $("nueva-2").onclick = nuevaRealizada;
$("nuevo-instructor").onclick = () => abrirInstructor(null);
for (const id of ["f-instructor", "f-simulador", "f-estado"]) $(id).onchange = renderHistorial;
$("cal-prev").onclick = () => ((calInicio -= 3), render());
$("cal-next").onclick = () => ((calInicio += 3), render());
$("cal-hoy").onclick = () => ((calInicio = inicioCalendario()), render());
$("export").onclick = () =>
  descargar(`cronograma-simuladores-${isoHoy()}.json`, JSON.stringify(data, null, 2), "application/json");
$("import").onchange = async (ev) => {
  const file = ev.target.files[0];
  ev.target.value = "";
  if (!file) return;
  try {
    guardar(JSON.parse(await file.text()), "JSON importado y guardado en este navegador");
  } catch (err) {
    toast("No se importó: " + err.message);
  }
};
$("descargar-datos").onclick = () => {
  const d = clone(data);
  d.actualizado = isoHoy();
  descargar("datos.js", textoDatosJs(d), "text/javascript");
  toast(`Sube este datos.js a la carpeta ${CARPETA} en GitHub para publicarlo.`);
};
$("reset").onclick = () => {
  if (EN_LINEA) return cargarDelServidor().then(() => toast("Datos recargados desde Google Sheets"));
  if (!confirm("Esto reemplaza los cambios guardados en este navegador por los datos publicados. ¿Continuar?")) return;
  localStorage.removeItem(KEY);
  data = clone(PUBLICADOS);
  base = PUBLICADOS.guardadoEn || "";
  savedAt = null;
  render();
  toast("Datos publicados cargados");
};
$("full").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    toast("Utiliza F11 para pantalla completa.");
  }
};
let anchoPrevio = mesesVisibles();
window.addEventListener("resize", () => {
  const ahora = mesesVisibles();
  if (ahora !== anchoPrevio) ((anchoPrevio = ahora), (calInicio = inicioCalendario()), render());
});

$("gh-conectar").onclick = conectarGitHub;
aplicarModo();
render();
// Cambios guardados en este equipo que no se alcanzaron a publicar (por ejemplo, desde un formato).
// También lo capturado antes de conectar GitHub (copias sin la marca «pendiente»).
if (ghToken() && local && (local.pendiente || local.pendiente === undefined)) publicar();
if (EN_LINEA) {
  $("reset").textContent = "Recargar desde Google Sheets";
  cargarDelServidor();
}
