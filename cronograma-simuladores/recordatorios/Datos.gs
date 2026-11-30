// DATOS COMPARTIDOS DE LOS CRONOGRAMAS Y FORMATOS PRAAT (Google Apps Script).
// Va en el MISMO proyecto que Recordatorio.gs, como un segundo archivo llamado «Datos».
// Se publica como aplicación web: los cronogramas (PRAAT y Volaris) y los formatos
// guardan y leen aquí, en una hoja de Google Sheets que el script crea solo.
// Instrucciones en LEEME.md.

/* ==================== CONFIGURACIÓN ==================== */

// ▶ Clave para GUARDAR cambios (la página la pide una sola vez en cada equipo).
//   Cualquiera con el enlace puede ver el cronograma; solo quien sepa la clave puede modificarlo.
//   Escribe una clave entre las comillas, por ejemplo "praat-sim-2026".
const CLAVE_EDICION = "";

const NOMBRE_LIBRO = "PRAAT · Cronogramas y evaluaciones (datos)";
const PROGRAMAS_VALIDOS = ["praat", "volaris"];

/* ==================== APLICACIÓN WEB ==================== */

// GET ?recurso=cronograma&programa=praat  → datos del cronograma
// GET (sin recurso)                       → evaluaciones guardadas de los formatos
function doGet(e) {
  try {
    const p = (e && e.parameter) || {};
    if (p.recurso === "cronograma") {
      const programa = programa_(p.programa);
      const c = leerCronograma_(programa);
      return json_({ ok: true, programa: programa, data: c ? c.data : null, rev: c ? c.rev : 0 });
    }
    return json_({ ok: true, registros: leerFormatos_() });
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  }
}

// POST { recurso: "cronograma", programa, data, rev, clave }  → guarda el cronograma
// POST { id, ..., clave } o { id, eliminar: true, clave }      → guarda o elimina un formato
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const b = JSON.parse(e.postData.contents);
    if (CLAVE_EDICION && b.clave !== CLAVE_EDICION) return json_({ ok: false, clave: true, error: "Clave de edición incorrecta." });
    delete b.clave;
    if (b.recurso === "cronograma") return json_(guardarCronograma_(programa_(b.programa), b.data, b.rev));
    return json_(guardarFormato_(b));
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

/* ==================== CRONOGRAMAS ==================== */

// Para Recordatorio.gs: datos actuales de un programa (o null si aún no hay).
function datosCronograma_(programa) {
  const c = leerCronograma_(programa_(programa));
  return c ? c.data : null;
}

function leerCronograma_(programa) {
  const h = libro_().getSheetByName("_cronograma_" + programa);
  if (!h || h.getLastRow() < 2) return null;
  const valores = h.getRange(1, 1, h.getLastRow(), 1).getValues().map((f) => String(f[0]));
  return { rev: Number(valores[0]) || 0, data: JSON.parse(valores.slice(1).join("")) };
}

function guardarCronograma_(programa, data, revBase) {
  if (!data || !Array.isArray(data.instructores) || !Array.isArray(data.evaluaciones)) return { ok: false, error: "Datos de cronograma inválidos." };
  const actual = leerCronograma_(programa);
  // Si alguien más guardó antes, se devuelve la versión vigente para no sobrescribirla.
  if (actual && revBase != null && Number(revBase) !== actual.rev) return { ok: false, conflicto: true, rev: actual.rev, data: actual.data };
  const rev = (actual ? actual.rev : 0) + 1;
  const texto = JSON.stringify(data);
  const trozos = [];
  for (let i = 0; i < texto.length; i += 40000) trozos.push([texto.slice(i, i + 40000)]);
  const libro = libro_();
  let h = libro.getSheetByName("_cronograma_" + programa);
  if (!h) {
    h = libro.insertSheet("_cronograma_" + programa);
    h.getRange("B1").setValue("Datos internos: no editar. La hoja «Cronograma " + programa.toUpperCase() + "» es la versión legible.");
  }
  h.getRange("A:A").clearContent();
  h.getRange(1, 1, trozos.length + 1, 1).setValues([[rev]].concat(trozos));
  escribirLegible_(libro, programa, data);
  return { ok: true, rev: rev };
}

// Hoja legible (se reescribe en cada guardado) para consultar o respaldar.
function escribirLegible_(libro, programa, data) {
  const nombre = "Cronograma " + (programa === "volaris" ? "Volaris" : "PRAAT");
  let h = libro.getSheetByName(nombre);
  if (!h) h = libro.insertSheet(nombre, 0);
  h.clear();
  const nombres = {};
  data.instructores.forEach((i) => (nombres[i.id] = i.nombre));
  const filas = [["Instructor", "Simulador", "Fecha", "Estado", "Resultado", "Calificación", "Meses a la siguiente", "Evaluador", "Notas"]].concat(
    data.evaluaciones
      .slice()
      .sort((a, b) => (a.fecha < b.fecha ? 1 : -1))
      .map((e) => [nombres[e.instructor] || e.instructor, e.simulador, "'" + e.fecha, e.estado, e.resultado, e.calificacion == null ? "" : e.calificacion, e.siguienteMeses || "", e.evaluador || "", e.notas || ""]),
  );
  h.getRange(1, 1, filas.length, filas[0].length).setValues(filas);
  h.getRange(1, 1, 1, filas[0].length).setFontWeight("bold").setBackground(programa === "volaris" ? "#6E216E" : "#123465").setFontColor("white");
  h.setFrozenRows(1);
  h.getRange(1, 11).setValue("Actualizado: " + Utilities.formatDate(new Date(), "America/Mexico_City", "dd/MM/yyyy HH:mm") + ". Se reescribe sola; edita desde el cronograma.");
}

/* ==================== FORMATOS GUARDADOS ==================== */

const ENCABEZADOS_FORMATOS = ["ID", "Formato", "Programa", "Fecha de evaluación", "Evaluado", "Evaluador", "Detalle", "S", "T", "Guardado", "Actualizado", "Datos (no editar)"];

function hojaFormatos_() {
  const libro = libro_();
  let h = libro.getSheetByName("Evaluaciones guardadas");
  if (!h) {
    h = libro.insertSheet("Evaluaciones guardadas");
    h.appendRow(ENCABEZADOS_FORMATOS);
    h.setFrozenRows(1);
    h.getRange(1, 1, 1, ENCABEZADOS_FORMATOS.length).setFontWeight("bold").setBackground("#150f63").setFontColor("white");
  }
  return h;
}

function leerFormatos_() {
  const h = hojaFormatos_();
  const n = h.getLastRow() - 1;
  if (n < 1) return [];
  return h
    .getRange(2, 12, n, 1)
    .getValues()
    .map((f) => f[0])
    .filter(String)
    .map((s) => JSON.parse(s));
}

function guardarFormato_(r) {
  if (!r.id) return { ok: false, error: "Falta el ID." };
  const h = hojaFormatos_();
  const n = h.getLastRow() - 1;
  const ids = n > 0 ? h.getRange(2, 1, n, 1).getValues().map((f) => String(f[0])) : [];
  const i = ids.indexOf(String(r.id));
  if (r.eliminar) {
    if (i >= 0) h.deleteRow(i + 2);
    return { ok: true };
  }
  const datos = JSON.stringify(r);
  if (datos.length > 49000) return { ok: false, error: "La evaluación es demasiado grande para una celda (firmas muy pesadas)." };
  const fila = [r.id, r.formatoNombre || r.formato, r.programa || "PRAAT", "'" + r.fecha, r.evaluado, r.evaluador, r.detalle || "", r.s || 0, r.t || 0, r.guardado, r.actualizado, datos];
  if (i >= 0) h.getRange(i + 2, 1, 1, fila.length).setValues([fila]);
  else h.appendRow(fila);
  return { ok: true };
}

/* ==================== AUXILIARES ==================== */

// Libro de Google Sheets donde se guarda todo (se crea la primera vez en tu Drive).
function libro_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty("libroDatos");
  if (id) {
    try {
      return SpreadsheetApp.openById(id);
    } catch (e) {}
  }
  const libro = SpreadsheetApp.create(NOMBRE_LIBRO);
  props.setProperty("libroDatos", libro.getId());
  return libro;
}

function programa_(p) {
  const v = String(p || "praat").toLowerCase();
  if (PROGRAMAS_VALIDOS.indexOf(v) < 0) throw Error("Programa desconocido: " + v);
  return v;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// Ejecútala para ver en el registro el enlace a la hoja de Google donde se guarda todo.
function verHojaDeDatos() {
  Logger.log("Hoja de datos: " + libro_().getUrl());
}
