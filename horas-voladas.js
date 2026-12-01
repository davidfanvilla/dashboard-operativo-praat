// Registro mensual de horas efectivas. Las cantidades se guardan en centésimas de hora.
(() => {
  const bases = ["QET", "PBC", "JJC"];
  const storageKey = "praat-horas-voladas-v1";
  const get = (id) => document.getElementById("flight-" + id);
  const hours = (units) => fmt(units / 100, 2) + " h";
  const stamp = new Date();
  const today = stamp.getFullYear() + "-" + String(stamp.getMonth() + 1).padStart(2, "0") +
    "-" + String(stamp.getDate()).padStart(2, "0");
  const aircraftPattern = /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/;
  const fleet = new Map((DATOS_INICIALES.fleetRecords || []).map(({id, base}) => [id, base]));
  const chart = get("chart");
  let months = {};
  try { months = JSON.parse(localStorage.getItem(storageKey)) || {}; }
  catch { get("status").textContent = "El registro guardado no se pudo leer."; }

  function daysInMonth(month) {
    const [year, number] = month.split("-").map(Number);
    return new Date(Date.UTC(year, number, 0)).getUTCDate();
  }

  function readMonth() {
    return months[get("month").value] || { entries: [], closed: null };
  }

  function commitMonth(month, message) {
    const next = { ...months, [get("month").value]: month };
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      get("status").textContent = "No se pudo guardar en este navegador.";
      return false;
    }
    months = next;
    render();
    get("status").textContent = message;
    return true;
  }

  function totalsFor(entries, byBase) {
    const totals = new Map();
    for (const row of entries) {
      const key = byBase ? row.base + "/" + row.aircraft : row.aircraft;
      const total = totals.get(key) ?? { base: byBase ? row.base : "", aircraft: row.aircraft, units: 0 };
      total.units += row.units;
      totals.set(key, total);
    }
    return [...totals.values()].sort((a, b) => b.units - a.units || a.aircraft.localeCompare(b.aircraft));
  }

  function leadersFor(entries) {
    const groups = [["Todas las bases", ""], ...bases.map((base) => [base, base])];
    return groups.map(([label, base]) => {
      const totals = totalsFor(base ? entries.filter((row) => row.base === base) : entries, false);
      const units = totals[0]?.units ?? 0;
      return { label, base, units, aircraft: totals.filter((total) => total.units === units).map((total) => total.aircraft) };
    });
  }

  function seriesFor(entries, month) {
    const series = new Map();
    for (const {date, base, aircraft, units} of entries) {
      const key = base + "/" + aircraft;
      if (!series.has(key)) series.set(key, {base, aircraft, days: Array(daysInMonth(month) + 1).fill(0)});
      series.get(key).days[Number(date.slice(-2))] += units;
    }
    for (const {days} of series.values()) {
      for (let day = 1; day < days.length; day++) days[day] += days[day - 1];
    }
    return [...series.values()].sort((a, b) => bases.indexOf(a.base) - bases.indexOf(b.base) || a.aircraft.localeCompare(b.aircraft));
  }

  function drawChart(series, month, end) {
    const width = chart.clientWidth, height = chart.clientHeight;
    if (!width || !height) return;
    const ctx = chart.getContext("2d");
    if (!ctx) return;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    chart.width = width * scale;
    chart.height = height * scale;
    ctx.scale(scale, scale);
    const left = 45, right = width - 14, top = 16, bottom = height - 33;
    const dayCount = daysInMonth(month);
    const maxHours = Math.max(...series.map(({days}) => days[end])) / 100;
    const increment = Math.max(1, Math.ceil(maxHours / 4));
    const limit = 4 * increment;
    const x = (day) => left + day / dayCount * (right - left);
    const y = (h) => bottom - h / limit * (bottom - top);
    ctx.font = "12px Arial";
    ctx.fillStyle = "#46536a";
    ctx.strokeStyle = "#dce5ec";
    ctx.textAlign = "right";
    for (let tick = 0; tick <= 4; tick++) {
      const value = tick * increment;
      ctx.beginPath();
      ctx.moveTo(left, y(value));
      ctx.lineTo(right, y(value));
      ctx.stroke();
      ctx.fillText(value + " h", left - 6, y(value) + 4);
    }
    ctx.textAlign = "center";
    const ticks = width < 480 ? [1, 10, 20, dayCount] : [1, 5, 10, 15, 20, 25, dayCount];
    for (const day of ticks) ctx.fillText(String(day), x(day), bottom + 16);
    ctx.fillText("Día del mes", (left + right) / 2, height - 3);

    const dashes = [[], [7, 4], [3, 3], [10, 3, 2, 3], [13, 5], [5, 3, 1, 3]];
    const baseIndex = new Map();
    for (const {base, aircraft, days} of series) {
      const index = baseIndex.get(base) || 0;
      baseIndex.set(base, index + 1);
      const label = [...get("legend").children].find((item) => item.dataset.series === base + "/" + aircraft);
      ctx.strokeStyle = label ? window.getComputedStyle(label).color : "#123465";
      ctx.lineWidth = 2;
      ctx.setLineDash(dashes[index % dashes.length]);
      ctx.beginPath();
      ctx.moveTo(x(0), y(0));
      for (let day = 1; day <= end; day++) ctx.lineTo(x(day), y(days[day] / 100));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = ctx.strokeStyle;
      ctx.beginPath();
      ctx.arc(x(end), y(days[end] / 100), 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function renderChart() {
    const {entries} = readMonth();
    const base = get("base-filter").value;
    const candidates = entries.filter((row) => !base || row.base === base);
    const available = [...new Set(candidates.map((row) => row.aircraft))].sort();
    const aircraft = get("aircraft-filter");
    const previous = aircraft.value;
    aircraft.innerHTML = '<option value="">Todas</option>' +
      available.map((id) => '<option>' + esc(id) + '</option>').join("");
    aircraft.value = available.includes(previous) ? previous : "";
    const rows = candidates.filter((row) => !aircraft.value || row.aircraft === aircraft.value);
    get("plot").hidden = rows.length === 0;
    get("empty").hidden = rows.length > 0;
    get("empty").textContent = entries.length ? "Sin horas registradas para esta selección." :
      "Captura las horas efectivas para ver la curva acumulada del mes.";
    if (!rows.length) return;
    const month = get("month").value;
    const series = seriesFor(rows, month);
    const end = Math.max(...entries.map((row) => Number(row.date.slice(-2))));
    get("legend").innerHTML = series.map(({base, aircraft}) =>
      '<li data-base="' + base + '" data-series="' + base + "/" + esc(aircraft) + '">' +
      esc(aircraft) + " · " + base + '</li>').join("");
    drawChart(series, month, end);
  }

  function render() {
    const month = get("month").value;
    const {entries, closed} = readMonth();
    const leaders = leadersFor(entries);
    get("ranking-title").textContent = closed ? "Líderes del cierre mensual" : "Líderes con las horas registradas";
    get("leaders").innerHTML = leaders.map(({label, base, units, aircraft}) =>
      '<div data-base="' + base + '"><dt>' + esc(label) + '</dt><dd>' +
      (aircraft.length ? '<strong>' + aircraft.map(esc).join(", ") + '</strong> · ' + hours(units) : "Sin horas registradas") +
      '</dd></div>').join("");
    get("close").disabled = !entries.length;
    get("close").textContent = closed ? "Reabrir mes" : "Cerrar mes";
    get("download").disabled = !entries.length;
    get("month-status").textContent = closed ? "Cierre guardado el " + closed : "";
    get("entry-details").hidden = Boolean(closed);
    get("date").min = month + "-01";
    get("date").max = month + "-" + daysInMonth(month);
    if (!get("date").value.startsWith(month + "-")) get("date").value = today.startsWith(month) ? today : month + "-01";

    const totals = totalsFor(entries, true);
    get("totals").innerHTML = '<thead><tr><th scope="col">Base</th><th scope="col">Matrícula</th>' +
      '<th scope="col">Total del mes</th></tr></thead><tbody>' +
      totals.map(({base, aircraft, units}) => '<tr data-base="' + base + '"><th scope="row">' + base +
        '</th><td>' + esc(aircraft) + '</td><td>' + hours(units) + '</td></tr>').join("") + '</tbody>';
    const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date) || a.aircraft.localeCompare(b.aircraft));
    get("log").innerHTML = '<thead><tr><th scope="col">Fecha</th><th scope="col">Base</th><th scope="col">Matrícula</th>' +
      '<th scope="col">Horas</th></tr></thead><tbody>' + sorted.map(({date, base, aircraft, units}) =>
        '<tr><td>' + date + '</td><td>' + base + '</td><td>' + esc(aircraft) + '</td><td>' + hours(units) +
        (closed ? '' : ' <button type="button" data-edit-flight="' + date + '/' + base + '/' + esc(aircraft) + '">Corregir</button>') +
        '</td></tr>').join("") + '</tbody>';
    renderChart();
  }

  function entryAircraft() {
    return get("aircraft").value.trim().toUpperCase();
  }

  get("aircraft-list").innerHTML = [...fleet.keys()].sort().map((id) => '<option value="' + esc(id) + '"></option>').join("");
  get("aircraft").onchange = () => { get("entry-base").value = fleet.get(entryAircraft()) || get("entry-base").value; };
  get("month").value = today.slice(0, 7);
  get("month").onchange = () => {
    if (!get("month").value) { get("month").value = today.slice(0, 7); }
    get("status").textContent = "";
    render();
  };
  get("base-filter").onchange = renderChart;
  get("aircraft-filter").onchange = renderChart;
  get("form").onsubmit = (event) => {
    event.preventDefault();
    const month = readMonth();
    if (month.closed) return;
    const date = get("date").value, aircraft = entryAircraft(), base = get("entry-base").value;
    const units = Math.round(get("hours-input").valueAsNumber * 100);
    if (!aircraftPattern.test(aircraft) || !bases.includes(base) ||
      !date.startsWith(get("month").value + "-") || !Number.isInteger(units) || units < 0 || units > 2400) {
      get("status").textContent = "Revisa la fecha, la matrícula, la base y las horas registradas.";
      return;
    }
    const entries = month.entries.filter((row) => row.date !== date || row.base !== base || row.aircraft !== aircraft);
    if (units > 0) entries.push({date, base, aircraft, units});
    if (commitMonth({ ...month, entries }, units > 0 ? "Captura guardada." : "Captura retirada.")) get("hours-input").value = "";
  };
  get("log").onclick = (event) => {
    const editKey = event.target.closest("[data-edit-flight]")?.dataset.editFlight;
    if (!editKey || readMonth().closed) return;
    const row = readMonth().entries.find(({date, base, aircraft}) => date + "/" + base + "/" + aircraft === editKey);
    if (!row) return;
    get("date").value = row.date;
    get("entry-base").value = row.base;
    get("aircraft").value = row.aircraft;
    get("hours-input").value = row.units / 100;
    get("entry-details").open = true;
    get("hours-input").focus();
  };
  get("close").onclick = () => {
    const month = readMonth();
    if (!month.entries.length) return;
    commitMonth({ ...month, closed: month.closed ? null : today },
      month.closed ? "Mes reabierto para correcciones." : "Mes cerrado. Los líderes están disponibles arriba.");
  };
  get("download").onclick = () => {
    const {entries} = readMonth();
    const lines = entries.map(({date, base, aircraft, units}) =>
      [date, base, aircraft, (units / 100).toFixed(2)].join(","));
    const url = URL.createObjectURL(new Blob(["Fecha,Base,Matricula,Horas\r\n" + lines.join("\r\n") + "\r\n"], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "PRAAT-horas-voladas-" + get("month").value + ".csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  new ResizeObserver(renderChart).observe(chart);
  render();
})();
