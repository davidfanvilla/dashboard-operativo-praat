// DATOS PUBLICADOS DEL CRONOGRAMA. Los actualiza la página automáticamente
// al guardar (o reemplaza este archivo con el de «Descargar datos.js»).
//
// Fechas: "AAAA-MM" cuando solo se conoce el mes; "AAAA-MM-DD" con día.
// estado: "Programada" | "Realizada" | "Cancelada"
// resultado: "Pendiente" | "Aprobatoria" | "No aprobatoria" | "No registrado"
// siguienteMeses: meses hasta la siguiente evaluación (vacío = según regla).
const DATOS_INICIALES = {
  "version": 1,
  "actualizado": "2026-12-01",
  "reglas": {
    "aprobatoria": 6,
    "noAprobatoria": 3,
    "avisoDias": 45
  },
  "simuladores": [
    "Cirrus",
    "Red Bird",
    "A-320",
    "B737",
    "B787"
  ],
  "instructores": [
    {
      "id": "sergio-damian",
      "nombre": "Cap. Sergio Damián",
      "simuladores": [
        "Cirrus"
      ]
    },
    {
      "id": "bernardo",
      "nombre": "Cap. Bernardo Muñoz",
      "simuladores": [
        "Cirrus",
        "Por confirmar"
      ]
    },
    {
      "id": "marco-gusman",
      "nombre": "Cap. Marco Guzmán",
      "simuladores": [
        "Red Bird"
      ]
    },
    {
      "id": "corona",
      "nombre": "Cap. Corona",
      "simuladores": [
        "B737",
        "B787",
        "Red Bird"
      ]
    }
  ],
  "evaluaciones": [
    {
      "id": "ev-001",
      "instructor": "sergio-damian",
      "simulador": "Cirrus",
      "fecha": "2026-12",
      "estado": "Programada",
      "resultado": "Pendiente",
      "siguienteMeses": null,
      "evaluador": "",
      "notas": "Primero en la secuencia de estandarización."
    },
    {
      "id": "ev-002",
      "instructor": "bernardo",
      "simulador": "Cirrus",
      "fecha": "2026-12",
      "estado": "Realizada",
      "resultado": "Aprobatoria",
      "siguienteMeses": null,
      "evaluador": "",
      "calificacion": null,
      "notas": "Segundo en la secuencia. Si no es aprobatoria, siguiente a 3 meses; si es aprobatoria, a 6 meses."
    },
    {
      "id": "ev-003",
      "instructor": "marco-gusman",
      "simulador": "Red Bird",
      "fecha": "2026-11",
      "estado": "Realizada",
      "resultado": "Aprobatoria",
      "siguienteMeses": 6,
      "evaluador": "Cap. Liz Abadie",
      "notas": "Evaluado en noviembre de 2026."
    },
    {
      "id": "ev-mwuwlfy4",
      "instructor": "marco-gusman",
      "simulador": "Cirrus",
      "fecha": "2026-11",
      "estado": "Realizada",
      "resultado": "Aprobatoria",
      "siguienteMeses": 6,
      "evaluador": "Cap. Liz Abadie",
      "notas": "Generada automáticamente: 6 meses después de la evaluación de nov 2026 (aprobatoria)."
    },
    {
      "id": "ev-mwxxs0dj",
      "instructor": "marco-gusman",
      "simulador": "Cirrus",
      "fecha": "2027-05",
      "estado": "Programada",
      "resultado": "Pendiente",
      "siguienteMeses": null,
      "evaluador": "",
      "notas": "Generada automáticamente: 6 meses después de la evaluación de nov 2026 (aprobatoria)."
    },
    {
      "id": "ev-mwxxsf98",
      "instructor": "marco-gusman",
      "simulador": "Red Bird",
      "fecha": "2027-05",
      "estado": "Programada",
      "resultado": "Pendiente",
      "siguienteMeses": null,
      "evaluador": "",
      "notas": "Generada automáticamente: 6 meses después de la evaluación de nov 2026 (aprobatoria)."
    },
    {
      "id": "ev-mx4wu6n2",
      "instructor": "bernardo",
      "simulador": "Cirrus",
      "fecha": "2026-12-01",
      "estado": "Realizada",
      "resultado": "Aprobatoria",
      "siguienteMeses": null,
      "evaluador": "Cap. Liz Abadie",
      "calificacion": null,
      "notas": "En sesión con el alumno Saul Aaron Bernal González en su sesión 21 de simulador, tipo de vuelo IFR"
    },
    {
      "id": "ev-mx4wu6n3",
      "instructor": "bernardo",
      "simulador": "Cirrus",
      "fecha": "2027-06-01",
      "estado": "Programada",
      "resultado": "Pendiente",
      "siguienteMeses": null,
      "evaluador": "",
      "calificacion": null,
      "notas": "Generada automáticamente: 6 meses después de la evaluación de 1 dic 2026 (aprobatoria)."
    }
  ],
  "guardadoEn": "2026-12-01T16:27:44.790Z"
};
