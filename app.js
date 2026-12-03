// FUNCIONAMIENTO. Edita datos.js y textos.js para cambiar contenido.
const initial = DATOS_INICIALES;
const $ = (id) => document.getElementById(id),
  key = "praat-dashboard-" + (initial.edition || "v1"),
  clone = (x) => JSON.parse(JSON.stringify(x)),
  fmt = (n, d = 0) =>
    Number(n).toLocaleString("en-US", {
      minimumFractionDigits: d,
      maximumFractionDigits: d,
    }),
  esc = (x) =>
    String(x).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
function aplicarTextos() {
  document.title = TEXTOS.pagina;
  document.querySelectorAll("[data-texto]").forEach((el) => {
    el.textContent = TEXTOS[el.dataset.texto];
  });
}
aplicarTextos();
let data = clone(initial),
  savedAt = null;
try {
  const s = JSON.parse(localStorage.getItem(key));
  if (s) {
    validate(s.data);
    data = s.data;
    savedAt = s.savedAt;
  }
} catch {}
function validate(d) {
  if (initial.edition && d?.edition !== initial.edition) throw Error("Este JSON corresponde a otra edición. Consúltalo en el historial; no reemplaza el reporte actual.");
  if (d && Array.isArray(d.bases)) {
    d.bases.forEach((b, i) => {
      if (b.instructors === undefined)
        b.instructors = initial.bases[i]?.instructors ?? 0;
    });
    if (d.trainingNote === undefined) d.trainingNote = initial.trainingNote;
  }
  if (
    !d ||
    !Array.isArray(d.bases) ||
    d.bases.length !== 3 ||
    !Array.isArray(d.maintenance)
  )
    throw Error("El archivo no tiene la estructura del dashboard.");
  if (!d.maintenanceCut || d.maintenanceCut < initial.maintenanceCut) {
    for (const field of ["maintenanceCut", "sourceReport", "fleetRecords", "maintenance", "maintenanceNote"]) {
      d[field] = clone(initial[field]);
    }
  }
  // Incorpora los nuevos cortes cuando la copia guardada es anterior.
  const publishedRoleRevision = initial.rolesRevision || initial.rolesStart;
  const newRoles = Boolean(initial.rolesStart && (
    !d.rolesStart || d.rolesStart < initial.rolesStart ||
    (d.rolesStart === initial.rolesStart && (d.rolesRevision || d.rolesStart) < publishedRoleRevision)
  ));
  if (newRoles) {
    d.rolesStart = initial.rolesStart;
    d.rolesRevision = publishedRoleRevision;
    d.roles = initial.roles;
  }
  const newUnconfirmed = !d.unconfirmedCut || d.unconfirmedCut < initial.unconfirmedCut;
  const newCancellations = d.incidents < initial.incidents;
  if (newUnconfirmed) d.unconfirmedCut = initial.unconfirmedCut;
  if (newCancellations) {
    d.incidents = initial.incidents;
    d.period = initial.period;
    d.cancellations = initial.cancellations;
  }
  d.bases.forEach((base, index) => {
    const published = initial.bases.find((item) => item.name === base.name) || initial.bases[index];
    if (newRoles) {
      base.assigned = published.assigned;
      base.available = published.available;
    }
    if (newUnconfirmed) base.unconfirmed = published.unconfirmed;
    if (newCancellations) base.cancel = published.cancel;
  });
  for (const k of [
    "cut",
    "roles",
    "incidents",
    "period",
    "maintenanceNote",
    "trainingNote",
  ])
    if (typeof d[k] !== "string") throw Error("Falta el campo " + k);
  for (const k of [
    "blocks",
    "duration",
    "days",
    "totalMono",
    "totalBi",
    "goMono",
    "goBi",
    "cancellations",
  ])
    if (!Number.isFinite(d[k]) || d[k] < 0) throw Error("Valor inválido: " + k);
  d.bases.forEach((b) => {
    if (typeof b.name !== "string") throw Error("Base inválida");
    for (const k of [
      "students",
      "instructors",
      "hours",
      "mono",
      "bi",
      "assigned",
      "unconfirmed",
      "cancel",
      "near",
      "nearHours",
    ])
      if (!Number.isFinite(b[k]) || b[k] < 0)
        throw Error("Valor inválido: " + k);
    if (b.available !== undefined && (!Number.isInteger(b.available) || b.available < 0))
      throw Error("Bloques disponibles inválidos.");
    if (b.near > b.students)
      throw Error(
        "Los alumnos próximos a completar no pueden superar el total de alumnos.",
      );
  });
  d.maintenance.forEach((m) => {
    if (
      typeof m.id !== "string" ||
      typeof m.service !== "string" ||
      !Number.isFinite(m.hours) ||
      m.hours < 0
    )
      throw Error("Mantenimiento inválido.");
  });
}
const sum = (key) => data.bases.reduce((total, base) => total + base[key], 0);
const roleAircraft = (base) => base.mono + base.bi;
const capacity = (base) => roleAircraft(base) * data.blocks * data.duration * data.days;

function renderBaseTable(id, headings, columnValues, totals = []) {
  const headingRow = headings.map((title) => '<th scope="col">' + esc(title) + '</th>').join("");
  const cells = (values) => values.map((value) => '<td>' + esc(value) + '</td>').join("");
  const body = data.bases.map((base) =>
    '<tr data-base="' + esc(base.name) + '"><th scope="row">' + esc(base.name) + '</th>' +
    cells(columnValues(base)) + '</tr>'
  ).join("");
  const footer = totals.length ? '<tfoot><tr><th scope="row">Total</th>' + cells(totals) + '</tr></tfoot>' : "";
  $(id).innerHTML = '<thead><tr>' + headingRow + '</tr></thead><tbody>' + body + '</tbody>' + footer;
}

function render() {
  const goByBase = new Map();
  let g = 0, aog = 0, ovh = 0, inService = 0;
  for (const record of data.fleetRecords || []) {
    if (record.status === "GO") {
      goByBase.set(record.base, (goByBase.get(record.base) || 0) + 1);
      g++;
      if (/^EN SERVICIO\b/i.test(record.note || "")) inService++;
    }
    if (record.status === "AOG") aog++;
    if (record.status === "OVH") ovh++;
  }
  if (!data.fleetRecords) g = data.goMono + data.goBi;

  const statuses = [];
  if (inService) statuses.push(fmt(inService) + " GO en servicio");
  if (aog) statuses.push(fmt(aog) + " AOG");
  if (ovh) statuses.push(fmt(ovh) + " OVH");
  const kpis = [
    [TEXTOS.kpis[2], g, statuses.join(" · ")],
    [TEXTOS.kpis[4], sum("assigned"), data.roles],
    [TEXTOS.kpis[5], sum("unconfirmed"), "Corte " + data.unconfirmedCut],
    [TEXTOS.kpis[6], data.cancellations, data.period],
  ];

  $("dates").textContent = "Mantenimiento: " + (data.maintenanceCut || data.cut) +
    " · Roles: " + data.roles + " · Alumnos y demanda: " + data.cut;
  $("kpis").innerHTML = kpis.map(([title, value, context]) =>
    '<article class="kpi"><div class="ktitle">' + esc(title) + '</div><div class="kvalue">' +
    fmt(value) + '</div>' + (context ? '<small>' + esc(context) + '</small>' : '') + '</article>'
  ).join("");

  const showBlocks = (base) => base.available === undefined ? "—" : fmt(base.available);
  renderBaseTable("table",
    ["Base", "Aeronaves GO", TEXTOS.columnas[6], "Bloques disponibles", TEXTOS.columnas[7], TEXTOS.columnas[8], TEXTOS.columnas[9]],
    (base) => [
      data.fleetRecords ? fmt(goByBase.get(base.name) || 0) : "—",
      fmt(base.assigned), showBlocks(base), fmt(base.unconfirmed), fmt(base.cancel), fmt(base.instructors)
    ],
    [fmt(g), fmt(sum("assigned")), data.bases.every((base) => base.available !== undefined) ? fmt(sum("available")) : "—",
      fmt(sum("unconfirmed")), fmt(data.cancellations), fmt(sum("instructors"))]
  );

  renderBaseTable("training-table",
    ["Base", TEXTOS.columnas[1], TEXTOS.columnas[2], "Alumnos por instructor", TEXTOS.columnas[3], TEXTOS.columnas[5]],
    (base) => [
      fmt(base.students), fmt(base.hours, 1) + " h", base.instructors ? fmt(base.students / base.instructors, 1) : "—",
      roleAircraft(base) + " (" + base.mono + " mono" + (base.bi ? " / " + base.bi + " bi" : "") + ")", fmt(capacity(base)) + " h"
    ],
    [fmt(sum("students")), fmt(sum("hours"), 1) + " h", sum("instructors") ? fmt(sum("students") / sum("instructors"), 1) : "—",
      sum("mono") + sum("bi"), fmt(data.bases.reduce((total, base) => total + capacity(base), 0)) + " h"]
  );

  $("students").innerHTML = '<p><strong>' + fmt(sum("near")) + '</strong> alumnos tienen 10 h o menos pendientes (' +
    fmt(sum("nearHours"), 1) + ' h en total).</p><ul>' + data.bases.map((base) =>
      '<li><b class="base-label" data-base="' + esc(base.name) + '">' + esc(base.name) + '</b> · ' +
      fmt(base.near) + ' alumnos / ' + fmt(base.nearHours, 1) + ' h</li>').join("") + '</ul>';
  $("maintenance-note").textContent = data.maintenanceNote;
  $("training").textContent = data.trainingNote;
  renderWeeklyReport();
  if (typeof renderServiceProjection === "function") renderServiceProjection();

  const warnings = [];
  if (sum("cancel") !== data.cancellations)
    warnings.push(
      `La referencia indica ${data.cancellations} cancelaciones totales; el desglose por base suma ${sum("cancel")}. Diferencia pendiente de conciliar: ${fmt(data.cancellations - sum("cancel"))}.`,
    );
  if (!data.fleetRecords && g !== sum("mono") + sum("bi"))
    warnings.push(
      "Las aeronaves GO y las aeronaves en rol son distintas; la capacidad usa las aeronaves en rol.",
    );
  $("warning").textContent = warnings.join(" ");
  $("saved").textContent = savedAt
    ? "Último guardado local: " +
      new Date(savedAt).toLocaleString("es-MX") +
      "."
    : "Datos publicados de esta edición; los indicadores anteriores conservan sus fechas.";
}
function toast(t) {
  $("toast").textContent = t;
  $("toast").style.display = "block";
  setTimeout(() => ($("toast").style.display = "none"), 3500);
}
function save(d) {
  validate(d);
  const time = new Date().toISOString();
  localStorage.setItem(key, JSON.stringify({ data: d, savedAt: time }));
  data = d;
  savedAt = time;
  render();
  toast("Cambios guardados en este navegador");
}
const labels = { ...ETIQUETAS_EDITOR, incidents: "Corte de cancelaciones", unconfirmedCut: "Corte de no confirmados", available: "Bloques disponibles en el rol" };
function field(path, k, v) {
  const numeric = typeof v === "number";
  return `<label class="field">${esc(labels[k] || k)}<input name="${path}" type="${numeric ? "number" : ["cut", "incidents", "unconfirmedCut"].includes(k) ? "date" : "text"}" ${numeric ? 'min="0" step="' + (["hours", "nearHours", "duration"].includes(k) ? "0.1" : "1") + '"' : ""} value="${esc(v)}" required></label>`;
}
function openEditor() {
  let html = "<fieldset><legend>General, flota y programación</legend>";
  for (const [k, v] of Object.entries(data))
    if (!Array.isArray(v) && !["goMono","goBi","totalMono","totalBi","rolesStart","rolesRevision"].includes(k)) html += field(k, k, v);
  html += "</fieldset>";
  data.bases.forEach(
    (b, i) =>
      (html += `<fieldset><legend>${esc(b.name)}</legend>${Object.entries(b)
        .map(([k, v]) => field(`bases.${i}.${k}`, k, v))
        .join("")}</fieldset>`),
  );
  html +=
    "<fieldset><legend>Próximos servicios de mantenimiento</legend>" +
    data.maintenance
      .map((m, i) =>
        Object.entries(m)
          .map(([k, v]) => field(`maintenance.${i}.${k}`, k, v))
          .join(""),
      )
      .join("") +
    "</fieldset>";
  $("fields").innerHTML = html;
  $("editor").showModal();
}
$("edit").onclick = openEditor;
$("close").onclick = $("cancel").onclick = () => $("editor").close();
$("form").onsubmit = (e) => {
  e.preventDefault();
  const draft = clone(data);
  for (const input of $("fields").querySelectorAll("input")) {
    const keys = input.name.split(".");
    let obj = draft;
    for (const k of keys.slice(0, -1)) obj = obj[k];
    obj[keys.at(-1)] =
      input.type === "number" ? Number(input.value) : input.value.trim();
  }
  try {
    save(draft);
    $("editor").close();
  } catch (e) {
    toast(e.message);
  }
};
$("reset").onclick = () => {
  if (
    confirm(
      "¿Cargar los datos publicados en datos.js? Se reemplazarán los cambios locales de este navegador.",
    )
  ) {
    try {
      save(clone(initial));
      $("editor").close();
    } catch (e) {
      toast(e.message);
    }
  }
};
$("export").onclick = () => {
  const blob = new Blob(
    [JSON.stringify({ schema: "praat-v1", data, savedAt }, null, 2)],
    { type: "application/json" },
  );
  const url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = "PRAAT-datos-" + data.cut + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
$("import").onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    if (file.size > 1000000) throw Error("El archivo es demasiado grande.");
    const parsed = JSON.parse(await file.text());
    const d = parsed.data || parsed;
    validate(d);
    save(d);
  } catch (e) {
    toast("No se importó: " + e.message);
  }
  e.target.value = "";
};
$("full").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    toast("Utiliza F11 para pantalla completa.");
  }
};

/** Reporte semanal: el estado GO se toma del PDF, no del rol histórico. */
function renderWeeklyReport() {
  if (!data.fleetRecords) return;
  const records = data.fleetRecords;
  $("report-table").innerHTML = '<thead><tr>' + ['Base','Estado','Matrícula','Remanente (h)','OVH motor (h)','OVH hélice (h)','Fecha de registro','Próximo evento','Observación'].map(t=>'<th>'+t+'</th>').join('') + '</tr></thead><tbody>' + records.map(r=>'<tr data-base="' + esc(r.base) + '">' + [r.base,r.status,r.id,r.hours===null?'No indicado':fmt(r.hours,1),r.engine===null?'—':fmt(r.engine,1),r.propeller===null?'—':fmt(r.propeller,1),r.date,r.service,r.note||'—'].map(v=>'<td>'+esc(v)+'</td>').join('') + '</tr>').join('') + '</tbody>';
}

render();
