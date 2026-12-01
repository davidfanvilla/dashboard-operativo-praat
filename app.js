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
  const newRoles = Boolean(initial.rolesStart && (!d.rolesStart || d.rolesStart < initial.rolesStart));
  if (newRoles) {
    d.rolesStart = initial.rolesStart;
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
const sum = (k) => data.bases.reduce((s, b) => s + b[k], 0),
  cap = (b) => (b.mono + b.bi) * data.blocks * data.duration * data.days,
  weeks = (h, c) => (c ? fmt(h / c, 1) : "—");
// La base se obtiene por matrícula del registro fuente de mantenimiento.
function maintenanceBaseLabel(aircraft) {
  const base = aircraft.base || data.fleetRecords?.find(
    (record) => record.id === aircraft.id
  )?.base;
  const names = {
    QET: "QUET",
    QRO: "QUET",
    PBC: "PBC",
    JJC: "JJC",
  };
  return names[base] || base || "Base no indicada";
}
function render() {
  const h = sum("hours"),
    c = data.bases.reduce((s, b) => s + cap(b), 0),
    g = data.fleetRecords ? data.fleetRecords.filter(r => r.status === "GO").length : data.goMono + data.goBi;
  const kpis = [
    ["♙", TEXTOS.kpis[0], fmt(sum("students"))],
    ["◷", TEXTOS.kpis[1], fmt(h, 1) + " h"],
    ["✈", TEXTOS.kpis[2], fmt(g)],
    ["▱", TEXTOS.kpis[3], fmt(c) + " h"],
    ["▦", TEXTOS.kpis[4], fmt(sum("assigned"))],
    ["ⓘ", TEXTOS.kpis[5], fmt(sum("unconfirmed"))],
    ["⊗", TEXTOS.kpis[6] + " " + data.period, fmt(data.cancellations)],
    ["♙", TEXTOS.kpis[7], fmt(sum("near"))],
  ];
  $("dates").textContent =
    `Mantenimiento: ${data.maintenanceCut || data.cut} | Alumnos y demanda: ${data.cut} | Roles: ${data.roles} | No confirmados: corte ${data.unconfirmedCut} | Cancelaciones: corte ${data.incidents}`;
  $("kpis").innerHTML = kpis
    .map(
      ([icon, title, value], i) =>
        `<article class="kpi"><div class="ktitle"><span class="icon">${icon}</span>${esc(title)}</div><div class="kvalue">${value}</div>${i === 3 ? `<small>${data.blocks} bloques × ${data.duration} h × ${data.days} días × aeronaves en rol</small>` : ""}</article>`,
    )
    .join("");
  const max = Math.max(...data.bases.map((b) => b.hours), 1);
  $("chart").innerHTML = data.bases
    .map(
      (b) =>
        `<div class="bar" data-base="${esc(b.name)}" style="height:${(b.hours / max) * 85}%"><strong>${fmt(b.hours, 1)} h</strong><span>${esc(b.name)}</span></div>`,
    )
    .join("");
  $("shares").innerHTML = data.bases
    .map(
      (b) =>
        `<div data-base="${esc(b.name)}" style="flex:${b.hours || 1}">${esc(b.name)}<br>${fmt(h ? (b.hours / h) * 100 : 0, 1)}%</div>`,
    )
    .join("");
  $("table").innerHTML =
    "<thead><tr>" +
    TEXTOS.columnas
      .map((texto, i) => (i === 8 ? texto + " " + esc(data.period) : texto))
      .map((x) => `<th>${x}</th>`)
      .join("") +
    "</tr></thead><tbody>" +
    data.bases
      .map(
        (b) =>
          `<tr data-base="${esc(b.name)}">` +
          [
            esc(b.name),
            fmt(b.students),
            fmt(b.hours, 1),
            b.mono + b.bi,
            `${b.mono} mono${b.bi ? " / " + b.bi + " bi" : ""}`,
            fmt(cap(b)) + " h",
            fmt(b.assigned),
            fmt(b.unconfirmed),
            fmt(b.cancel),
            fmt(b.instructors),
            esc(TEXTOS.plazoPendiente),
          ]
            .map((x) => `<td>${x}</td>`)
            .join("") +
          "</tr>",
      )
      .join("") +
    `</tbody><tfoot><tr>${["Total", fmt(sum("students")), fmt(h, 1), sum("mono") + sum("bi"), sum("mono") + " mono / " + sum("bi") + " bi", fmt(c) + " h", fmt(sum("assigned")), fmt(sum("unconfirmed")), fmt(data.cancellations), fmt(sum("instructors")), esc(TEXTOS.plazoPendiente)].map((x) => `<td>${x}</td>`).join("")}</tr></tfoot>`;
  $("fleet").innerHTML = [
    ["Flota total", data.totalMono, data.totalBi],
    ["Flota GO", data.goMono, data.goBi],
  ]
    .map(
      ([t, m, b]) =>
        `<div class="fleetcard"><div><b>${t}</b><br><strong>${m + b}</strong> aeronaves</div><div><p>✈ &nbsp;<b>${m}</b> monomotores</p><p>✈ &nbsp;<b>${b}</b> bimotores</p></div></div>`,
    )
    .join("");
  $("students").innerHTML =
    `<div class="bigicon">♧</div><ul><li><b>${fmt(sum("near"))}</b> alumnos tienen 10 h o menos pendientes</li><li>Horas requeridas para ese grupo: <b>${fmt(sum("nearHours"), 1)} h</b></li><li>Distribución:<br>${data.bases.map((b) => `— &nbsp;<b class="base-label" data-base="${esc(b.name)}">${esc(b.name)}</b> &nbsp;${fmt(b.near)} alumnos / ${fmt(b.nearHours, 1)} h`).join("<br>")}</li></ul>`;
  $("maintenance").innerHTML =
    `<div class="bigicon">⚠</div><ul>${data.maintenance.map((m) => {
      const base = maintenanceBaseLabel(m);
      const observation = data.fleetRecords?.find((r) => r.id === m.id)?.note;
      const inService = observation?.startsWith("EN SERVICIO");
      return `<li><b>${esc(m.id)}</b> · <span class="base-label" data-base="${esc(base)}">${esc(base)}</span>: ${fmt(m.hours, 1)} h al próximo servicio (${esc(m.service)})${inService ? ` · <strong>${esc(observation)}</strong>` : ""}</li>`;
    }).join("")}</ul><aside>ⓘ &nbsp;${esc(data.maintenanceNote)}</aside>`;
  const messages = data.bases.map(
    (b) =>
      `<b>${esc(b.name)}</b><br>Alumnos: <b>${fmt(b.students)}</b><br>Horas pendientes: <b>${fmt(b.hours, 1)} h</b><br>Aeronaves en rol: <b>${b.mono + b.bi}</b><br>Instructores: <b>${fmt(b.instructors)}</b><br>Alumnos por instructor: <b>${b.instructors ? fmt(b.students / b.instructors, 1) : "—"}</b><br>Asignaciones: <b>${fmt(b.assigned)}</b><br>Cancelaciones (${esc(data.period)}): <b>${fmt(b.cancel)}</b>`,
  );
  $("messages").innerHTML = messages
    .map(
      (m, i) =>
        `<div class="message" data-base="${esc(data.bases[i].name)}"><span class="badge">${i + 1}</span><span>${m}</span></div>`,
    )
    .join("");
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
    if (!Array.isArray(v) && !["goMono","goBi","totalMono","totalBi","rolesStart"].includes(k)) html += field(k, k, v);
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
  const go = records.filter(r => r.status === "GO").length;
  const aog = records.filter(r => r.status === "AOG").length;
  const ovh = records.filter(r => r.status === "OVH").length;
  $("fleet").innerHTML = '<div class="fleetcard"><div><b>Flota en reporte</b><br><strong>' + records.length + '</strong> aeronaves</div><div><p><b>' + go + '</b> GO</p><p><b>' + aog + '</b> AOG · <b>' + ovh + '</b> OVH</p></div></div><div class="fleetcard"><div><b>GO por base</b><br><strong>' + go + '</strong> aeronaves</div><div>' + data.bases.map(b => '<p><b class="base-label" data-base="' + esc(b.name) + '">' + esc(b.name) + '</b>: ' + records.filter(r=>r.base===b.name && r.status==="GO").length + '</p>').join('') + '</div></div><p class="foot">Corte: ' + esc(data.maintenanceCut) + '. El reporte no distingue monomotor y bimotor.</p>';
  $("report-table").innerHTML = '<thead><tr>' + ['Base','Estado','Matrícula','Remanente (h)','OVH motor (h)','OVH hélice (h)','Fecha de registro','Próximo evento','Observación'].map(t=>'<th>'+t+'</th>').join('') + '</tr></thead><tbody>' + records.map(r=>'<tr data-base="' + esc(r.base) + '">' + [r.base,r.status,r.id,r.hours===null?'No indicado':fmt(r.hours,1),r.engine===null?'—':fmt(r.engine,1),r.propeller===null?'—':fmt(r.propeller,1),r.date,r.service,r.note||'—'].map(v=>'<td>'+esc(v)+'</td>').join('') + '</tr>').join('') + '</tbody>';
  $("role-availability").innerHTML = data.bases.map((b) =>
    `<span class="base-label" data-base="${esc(b.name)}">${esc(b.name)}</span> ${b.available === undefined ? "—" : fmt(b.available)}`
  ).join(" · ");
  $("week-summary").textContent = 'Actualización de mantenimiento al ' + data.maintenanceCut + ': ' + go + ' GO, ' + aog + ' AOG y ' + ovh + ' OVH. Por base: ' + data.bases.map(b => b.name + ': ' + records.filter(r => r.base === b.name && r.status === 'GO').length + ' GO').join('; ') + '. Los indicadores operativos tienen cortes propios en el encabezado. La capacidad teórica usa la flota del rol y no descuenta servicio ni descansos.';
}

render();
