// Proyección del consumo de horas a partir del rol y del reporte de mantenimiento.
const projectionBases = ["QET", "PBC", "JJC"];
const projectionDayMs = 86_400_000;
const projectionStorageKey = key + "-rol-proyeccion-" + ROL_PARA_PROYECCION.start +
  (ROL_PARA_PROYECCION.revision ? "-" + ROL_PARA_PROYECCION.revision : "");
const projectionDateFormat = new Intl.DateTimeFormat("es-MX", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});
const projectionWeekdayFormat = new Intl.DateTimeFormat("es-MX", {
  weekday: "short", day: "numeric", month: "short", timeZone: "UTC",
});
const projectionDate = (day) => projectionDateFormat.format(day * projectionDayMs);

function parseProjectionDay(iso) {
  if (typeof iso !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const time = Date.parse(iso + "T00:00:00Z");
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === iso
    ? time / projectionDayMs
    : null;
}

function readProjectionRole() {
  try {
    const saved = JSON.parse(localStorage.getItem(projectionStorageKey));
    if (parseProjectionDay(saved?.start) !== null && saved.blocks &&
      Object.values(saved.blocks).every((days) => Array.isArray(days) && days.length === 7 &&
        days.every((blocks) => Number.isInteger(blocks) && blocks >= 0 && blocks <= 12))) {
      return saved;
    }
  } catch {}
  return clone(ROL_PARA_PROYECCION);
}

let projectionRole = readProjectionRole();

function estimateService(record, maintenance, blocks, startDay, hoursPerBlock, plannedDay) {
  const hours = maintenance?.hours ?? record.hours;
  const weeklyBlocks = blocks.reduce((total, day) => total + day, 0);
  const pending = (reference, priority = 3) => ({ hours, weeklyBlocks, reference, priority, day: null });
  if (record.status !== "GO") return pending(record.status, 4);
  if (/^EN SERVICIO\b/i.test(record.note || "")) return pending(record.note + " · regreso por confirmar");
  if (!Number.isFinite(hours)) return pending("Remanente pendiente");
  const reading = String(record.date).match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  const readingDay = reading ? parseProjectionDay([reading[3], reading[2], reading[1]].join("-")) : null;
  if (readingDay === null) return pending("Fecha de lectura pendiente");
  if (hours === 0) return { hours, weeklyBlocks, day: readingDay, reference: "Agotado al corte", priority: 0 };
  const serviceInRole = plannedDay !== null && plannedDay > readingDay &&
    plannedDay >= startDay && plannedDay <= startDay + 6;
  if (weeklyBlocks === 0 && !serviceInRole) return pending("Sin bloques asignados para proyectar");

  // La lectura se trata como cierre de su día, para no contar dos veces esas horas.
  const missingDays = Math.max(0, startDay - readingDay - 1);
  const firstOffset = Math.max(0, readingDay - startDay + 1);
  let remaining = hours;
  const stopOffset = serviceInRole ? plannedDay - startDay : 7;
  for (let offset = firstOffset; offset < stopOffset; offset++) {
    remaining -= blocks[offset] * hoursPerBlock;
    if (remaining <= 1e-9) {
      let reference = missingDays ? "En rol · lectura anterior al rol" : "En el rol cargado";
      if (serviceInRole) reference += " · servicio previsto " + projectionDate(plannedDay);
      return { hours, weeklyBlocks, day: startDay + offset, reference, priority: 1 };
    }
  }

  if (serviceInRole) {
    const reference = "Servicio programado · " + fmt(remaining, 1) + " h remanentes estimadas" +
      (missingDays ? " · lectura anterior al rol" : "");
    return { hours, weeklyBlocks, day: plannedDay, reference, priority: 1 };
  }

  // Fuera del rol, se usa el promedio diario de la semana cargada.
  const days = Math.ceil(remaining / (weeklyBlocks * hoursPerBlock / 7));
  const endDay = Math.max(startDay + 6, readingDay);
  const ref = missingDays ? "Ritmo semanal · lectura anterior al rol" : "Extrapolación del ritmo semanal";
  return { hours, weeklyBlocks, day: endDay + days, reference: ref, priority: 2 };
}

function renderServiceProjection() {
  const startDay = parseProjectionDay(projectionRole.start);
  const hoursPerBlock = 2 * Number($("projection-rate").value) / 100;
  const maintenance = new Map(data.maintenance.map((item) => [item.id, item]));
  const serviceStarts = projectionRole.serviceStarts || {};
  const projected = (data.fleetRecords || []).filter((record) => record.status === "GO").map((record) => ({
    record, service: maintenance.get(record.id)?.service ?? record.service,
    ...estimateService(record, maintenance.get(record.id), projectionRole.blocks[record.id] || Array(7).fill(0),
      startDay, hoursPerBlock, parseProjectionDay(serviceStarts[record.id])),
  }));
  projected.sort((a, b) => a.priority - b.priority || a.day - b.day || a.record.id.localeCompare(b.record.id));
  $("projection-period").textContent = "Rol: " + projectionDate(startDay) + " al " + projectionDate(startDay + 6);
  renderProjectionGroups("projection-results", projected, (item) => item.record.base, 6,
    ({record, service, hours, weeklyBlocks, day, reference}) =>
    '<tr><th scope="row">' + esc(record.id) + '</th><td>' + esc(service) + '</td>' +
    '<td>' + (hours == null ? "—" : fmt(hours, 1) + " h") +
    (hours != null && /^\d{2}\/\d{2}\/\d{4}$/.test(record.date) ? '<br><small>' + esc(record.date) + '</small>' : "") + '</td>' +
    '<td>' + fmt(weeklyBlocks) + '</td><td>' + (day === null ? "—" : esc(projectionDate(day))) + '</td>' +
    '<td>' + esc(reference) + '</td></tr>'
  );
}

function renderProjectionGroups(prefix, items, baseOf, columns, rowHtml) {
  for (const base of projectionBases) {
    const rows = items.filter((item) => baseOf(item) === base);
    $(prefix + "-" + base).innerHTML = rows.length
      ? '<tr class="projection-base"><th scope="rowgroup" colspan="' + columns + '">' + base + '</th></tr>' +
        rows.map(rowHtml).join("")
      : "";
  }
}

function renderProjectionDays(iso) {
  const startDay = parseProjectionDay(iso);
  if (startDay === null) return;
  $("projection-days").innerHTML = '<tr><th scope="col">Matrícula</th>' +
    Array.from({ length: 7 }, (_, index) => '<th scope="col">' +
      esc(projectionWeekdayFormat.format((startDay + index) * projectionDayMs)) + '</th>').join("") + '<th scope="col">Servicio en rol</th></tr>';
}

function renderProjectionEditor() {
  $("projection-start").value = projectionRole.start;
  renderProjectionDays(projectionRole.start);
  const aircraft = (data.fleetRecords || []).filter((record) => record.status === "GO");
  renderProjectionGroups("projection-blocks", aircraft, (record) => record.base, 9, (record) => {
    const id = esc(record.id);
    const days = projectionRole.blocks[record.id] || Array(7).fill(0);
    const inputs = days.map((count, index) =>
      '<td><input type="number" min="0" max="12" step="1" required aria-label="' + id +
      ' · día ' + (index + 1) + '" value="' + count + '"></td>').join("");
    const planned = projectionRole.serviceStarts?.[record.id] || "";
    return '<tr data-aircraft="' + id + '"><th scope="row">' + id + '</th>' + inputs +
      '<td><input type="date" aria-label="' + id + ' · servicio en rol" value="' + esc(planned) + '"></td></tr>';
  });
}

function saveProjectionRole(status) {
  try {
    localStorage.setItem(projectionStorageKey, JSON.stringify(projectionRole));
    $("projection-status").textContent = status;
  } catch {
    $("projection-status").textContent = "Rol aplicado en esta sesión.";
  }
  renderServiceProjection();
}

$("projection-start").onchange = (event) => {
  renderProjectionDays(event.target.value);
  for (const input of $("projection-editor-table").querySelectorAll('tbody input[type="date"]')) input.value = "";
};
$("projection-rate").onchange = renderServiceProjection;
$("projection-form").onsubmit = (event) => {
  event.preventDefault();
  const start = $("projection-start").value;
  if (parseProjectionDay(start) === null) return;
  const rows = Array.from($("projection-editor-table").querySelectorAll("tr[data-aircraft]"));
  const blocks = Object.fromEntries(rows.map((row) => [
    row.dataset.aircraft, Array.from(row.querySelectorAll('input[type="number"]'), (cell) => cell.valueAsNumber),
  ]));
  const serviceStarts = Object.fromEntries(rows.map((row) => [
    row.dataset.aircraft, row.querySelector('input[type="date"]').value,
  ]));
  const firstDay = parseProjectionDay(start);
  for (const [aircraft, date] of Object.entries(serviceStarts)) {
    if (!date) continue;
    const day = parseProjectionDay(date);
    if (day === null || day < firstDay || day > firstDay + 6) {
      $("projection-status").textContent = "La fecha de servicio de " + aircraft + " debe estar en la semana del rol.";
      return;
    }
  }
  projectionRole = { start, blocks, serviceStarts };
  saveProjectionRole("Rol aplicado.");
};
$("projection-reset").onclick = () => {
  projectionRole = clone(ROL_PARA_PROYECCION);
  renderProjectionEditor();
  saveProjectionRole("Rol publicado restaurado.");
};
renderProjectionEditor();
renderServiceProjection();
