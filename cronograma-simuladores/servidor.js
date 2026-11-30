// CONEXIÓN CON GOOGLE SHEETS (aplicación web de Google Apps Script).
// ▶ Pega entre las comillas la URL de la aplicación web (termina en /exec).
//   Instrucciones: recordatorios/LEEME.md. Vacío = cada equipo guarda solo en su navegador.
const PRAAT_SERVIDOR_URL = "";

// La usan los cronogramas (PRAAT y Volaris) y los formatos de evaluación.
const Servidor = {
  url: PRAAT_SERVIDOR_URL.trim(),
  KEY_CLAVE: "praat-clave-edicion",
  clave() {
    try {
      return localStorage.getItem(this.KEY_CLAVE) || "";
    } catch {
      return "";
    }
  },
  // La clave de edición se pide una sola vez en cada equipo.
  pedirClave(mensaje) {
    const c = prompt(mensaje || "Escribe la clave de edición para guardar cambios (se pide una sola vez en este equipo):");
    if (!c) return false;
    localStorage.setItem(this.KEY_CLAVE, c.trim());
    return true;
  },
  async get(params) {
    const r = await fetch(this.url + "?" + new URLSearchParams({ ...params, t: Date.now() }));
    const j = await r.json();
    if (!j.ok) throw Error(j.error || "Error de Google Sheets");
    return j;
  },
  async post(body) {
    for (let intento = 0; intento < 2; intento++) {
      const r = await fetch(this.url, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ ...body, clave: this.clave() }),
      });
      const j = await r.json();
      if (j.ok || j.conflicto) return j;
      if (j.clave && intento === 0 && this.pedirClave(this.clave() ? "La clave de edición no es correcta. Escríbela de nuevo:" : undefined)) continue;
      throw Error(j.error || "Google Sheets no aceptó el cambio");
    }
  },
  leerCronograma(programa) {
    return this.get({ recurso: "cronograma", programa });
  },
  guardarCronograma(programa, data, rev) {
    return this.post({ recurso: "cronograma", programa, data, rev });
  },
};
