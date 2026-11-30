// DATOS PUBLICADOS DEL CRONOGRAMA · PROGRAMA VOLARIS. Edita aquí o reemplaza este
// archivo con el que descarga el botón «Descargar datos.js» de la pestaña Volaris.
//
// Fechas: "AAAA-MM" cuando solo se conoce el mes; "AAAA-MM-DD" con día.
// estado: "Programada" | "Realizada" | "Cancelada"
// resultado: "Pendiente" | "Aprobatoria" | "No aprobatoria" | "No registrado"
// siguienteMeses: meses hasta la siguiente evaluación (vacío = según regla).
const DATOS_INICIALES = {
  "version": 1,
  "programa": "Volaris",
  "actualizado": "2026-11-30",
  "reglas": {
    "aprobatoria": 6,
    "noAprobatoria": 3,
    "avisoDias": 45
  },
  "simuladores": ["A-320"],
  "instructores": [
    { "id": "gustavo-angeles", "nombre": "Cap. Gustavo Angeles", "simuladores": ["A-320"] },
    { "id": "ivan-orozco", "nombre": "Cap. Iván Orozco", "simuladores": ["A-320"] },
    { "id": "eduardo-carballido", "nombre": "Cap. Eduardo Carballido", "simuladores": ["A-320"] }
  ],
  "evaluaciones": []
};
