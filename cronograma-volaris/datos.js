// DATOS PUBLICADOS DEL CRONOGRAMA. Los actualiza la página automáticamente
// al guardar (o reemplaza este archivo con el de «Descargar datos.js»).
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
      "id": "ivan-orozco",
      "nombre": "Cap. Iván Orozco",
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
      "fecha": "2027-04-30",
      "estado": "Programada",
      "resultado": "Pendiente",
      "siguienteMeses": null,
      "evaluador": "",
      "calificacion": null,
      "notas": "Generada automáticamente: 6 meses después de la evaluación de 30 oct 2026 (aprobatoria)."
    },
    {
      "id": "ev-mx3izcst",
      "instructor": "ivan-orozco",
      "simulador": "A-320",
      "fecha": "2026-12",
      "estado": "Realizada",
      "resultado": "No registrado",
      "siguienteMeses": null,
      "evaluador": "",
      "calificacion": null,
      "notas": ""
    },
    {
      "id": "ev-mx3izowl",
      "instructor": "eduardo-carballido",
      "simulador": "A-320",
      "fecha": "2026-12-30",
      "estado": "Programada",
      "resultado": "Pendiente",
      "siguienteMeses": null,
      "evaluador": "",
      "calificacion": null,
      "notas": ""
    },
    {
      "id": "ev-mx3t2hqw",
      "instructor": "ivan-orozco",
      "simulador": "A-320",
      "fecha": "2026-11",
      "estado": "Programada",
      "resultado": "Pendiente",
      "siguienteMeses": null,
      "evaluador": "",
      "calificacion": null,
      "notas": ""
    }
  ],
  "guardadoEn": "2026-11-30T21:54:10.904Z"
};
