// DATOS PUBLICADOS DEL CRONOGRAMA. Los actualiza la página automáticamente
// al guardar (o reemplaza este archivo con el de «Descargar datos.js»).
//
// Fechas: "AAAA-MM" cuando solo se conoce el mes; "AAAA-MM-DD" con día.
// estado: "Programada" | "Realizada" | "Cancelada"
// resultado: "Pendiente" | "Aprobatoria" | "No aprobatoria" | "En capacitación" | "No registrado"
// «En capacitación»: instructor nuevo; no genera fecha automática (se evalúa ya como instructor).
// siguienteMeses: meses hasta la siguiente evaluación (vacío = según regla).
const DATOS_INICIALES = {
  "version": 1,
  "programa": "Volaris",
  "actualizado": "2026-12-02",
  "reglas": {
    "aprobatoria": 6,
    "noAprobatoria": 3,
    "avisoDias": 45
  },
  "simuladores": [
    "A-320"
  ],
  "instructores": [
    {
      "id": "gustavo-angeles",
      "nombre": "Cap. Gustavo Angeles",
      "simuladores": [
        "A-320"
      ]
    },
    {
      "id": "eduardo-carballido",
      "nombre": "Cap. Eduardo Carballido",
      "simuladores": [
        "A-320"
      ]
    },
    {
      "id": "ivan-orozco",
      "nombre": "Cap. Ivan Orozco",
      "simuladores": [
        "A-320"
      ]
    }
  ],
  "evaluaciones": [
    {
      "id": "ev-mx3iyr0p",
      "instructor": "gustavo-angeles",
      "simulador": "A-320",
      "fecha": "2026-10-30",
      "estado": "Realizada",
      "resultado": "Aprobatoria",
      "siguienteMeses": null,
      "evaluador": "",
      "calificacion": null,
      "notas": ""
    },
    {
      "id": "ev-mx3iyr0r",
      "instructor": "gustavo-angeles",
      "simulador": "A-320",
      "fecha": "2027-04",
      "estado": "Programada",
      "resultado": "Pendiente",
      "siguienteMeses": null,
      "evaluador": "",
      "calificacion": null,
      "notas": "Generada automáticamente: 6 meses después de la evaluación de 30 oct 2026 (aprobatoria)."
    },
    {
      "id": "ev-mx3izowl",
      "instructor": "eduardo-carballido",
      "simulador": "A-320",
      "fecha": "2026-12",
      "estado": "Realizada",
      "resultado": "Aprobatoria",
      "siguienteMeses": 6,
      "evaluador": "Cap. Liz Abadie",
      "calificacion": null,
      "notas": "Se encuentra en capacitación, se evaluara en 6 meses"
    },
    {
      "id": "ev-mx3t5rl5",
      "instructor": "ivan-orozco",
      "simulador": "A-320",
      "fecha": "2026-12",
      "estado": "Programada",
      "resultado": "Pendiente",
      "siguienteMeses": null,
      "evaluador": "",
      "calificacion": null,
      "notas": ""
    },
    {
      "id": "ev-mx6b958z",
      "instructor": "eduardo-carballido",
      "simulador": "A-320",
      "fecha": "2027-06",
      "estado": "Realizada",
      "resultado": "En capacitación",
      "siguienteMeses": null,
      "evaluador": "",
      "calificacion": null,
      "notas": "Generada automáticamente: 6 meses después de la evaluación de dic 2026 (aprobatoria)."
    },
    {
      "id": "ev-mx6bevbp",
      "instructor": "eduardo-carballido",
      "simulador": "A-320",
      "fecha": "2026-12-02",
      "estado": "Realizada",
      "resultado": "En capacitación",
      "siguienteMeses": null,
      "evaluador": "",
      "calificacion": null,
      "notas": ""
    }
  ],
  "guardadoEn": "2026-12-02T16:03:33.026Z"
};
