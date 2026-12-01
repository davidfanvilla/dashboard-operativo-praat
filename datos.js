// EDICIÓN SEMANAL. El corte de mantenimiento se actualiza por separado.
const DATOS_INICIALES = {
  "cut": "2026-11-05",
  "roles": "30 nov–06 dic 2026",
  "incidents": "2026-11-30",
  "unconfirmedCut": "2026-11-29",
  "period": "1–30 nov 2026",
  "blocks": 5,
  "duration": 2,
  "days": 7,
  "totalMono": 19,
  "totalBi": 4,
  "goMono": 10,
  "goBi": 2,
  "cancellations": 111,
  "trainingNote": "IFR/NOC y bimotor se vuelan únicamente en Querétaro. Cap. Carreto y Cap. Castillo, incluidos en los 7 instructores de esa base, también vuelan VFR: su disponibilidad se comparte entre las tres modalidades. No realizan nocturnos toda la semana. Para iniciar bimotor, el alumno debe completar 155 h visuales y 15 h IFR/NOC.",
  "maintenanceNote": "XB-PDL figura GO con observación «EN SERVICIO E4». El reporte registra 50 h para su próximo evento E1. La liberación queda por confirmar. Los menores remanentes entre las aeronaves GO sin observación de servicio son XB-NCK (6.3 h al E2), XB-PMJ (6.5 h al E1) y XB-OWB (8.0 h al E3). La nota técnica mantiene el registro de 50.4 h de XB-NTP para su próximo servicio.",
  "bases": [
    {
      "name": "QET",
      "instructors": 7,
      "students": 329,
      "hours": 7613.4,
      "mono": 6,
      "bi": 2,
      "assigned": 148,
      "unconfirmed": 17,
      "cancel": 45,
      "near": 175,
      "nearHours": 1086.7,
      "available": 6
    },
    {
      "name": "PBC",
      "instructors": 3,
      "students": 67,
      "hours": 1816.3,
      "mono": 2,
      "bi": 0,
      "assigned": 46,
      "unconfirmed": 24,
      "cancel": 46,
      "near": 36,
      "nearHours": 227.1,
      "available": 6
    },
    {
      "name": "JJC",
      "instructors": 2,
      "students": 32,
      "hours": 1449,
      "mono": 2,
      "bi": 0,
      "assigned": 49,
      "unconfirmed": 32,
      "cancel": 20,
      "near": 8,
      "nearHours": 50.7,
      "available": 4
    }
  ],
  "maintenance": [
    {
      "id": "XB-NCK",
      "hours": 6.3,
      "service": "E2"
    },
    {
      "id": "XB-PMJ",
      "hours": 6.5,
      "service": "E1"
    },
    {
      "id": "XB-OWB",
      "hours": 8,
      "service": "E3"
    },
    {
      "id": "XB-OGV",
      "hours": 11.5,
      "service": "E2"
    },
    {
      "id": "XB-PBH",
      "hours": 12.3,
      "service": "E4"
    },
    {
      "id": "XB-OHB",
      "hours": 19.1,
      "service": "E3"
    },
    {
      "id": "XB-NTP",
      "hours": 26.8,
      "service": "E2"
    },
    {
      "id": "XB-PDM",
      "hours": 31.7,
      "service": "E4"
    },
    {
      "id": "XB-NAP",
      "hours": 32.3,
      "service": "E2"
    },
    {
      "id": "XB-PLH",
      "hours": 40.1,
      "service": "E3"
    },
    {
      "id": "XB-RHP",
      "hours": 48.5,
      "service": "E3"
    },
    {
      "id": "XB-ODC",
      "hours": 48.6,
      "service": "25 HRS"
    },
    {
      "id": "XB-PDL",
      "hours": 50,
      "service": "E1"
    }
  ],
  "edition": "2026-11-19",
  "maintenanceCut": "2026-12-01",
  "sourceReport": "PRAAT-MNT-CR-003/26 · 01/12/2026",
  "fleetRecords": [
    {
      "base": "QET",
      "status": "AOG",
      "id": "XB-GOJ",
      "hours": 9.9,
      "service": "E4",
      "date": "15/11/2026",
      "note": "ALTERNADOR",
      "engine": 19.7,
      "propeller": 119.7
    },
    {
      "base": "QET",
      "status": "AOG",
      "id": "XB-NAN",
      "hours": null,
      "service": "—",
      "date": "—",
      "note": "Documentación pendiente para AWC y trabajos de mantenimiento",
      "engine": null,
      "propeller": null
    },
    {
      "base": "QET",
      "status": "GO",
      "id": "XB-NAP",
      "hours": 32.3,
      "service": "E2",
      "date": "30/11/2026",
      "note": "",
      "engine": 922.7,
      "propeller": 722.7
    },
    {
      "base": "QET",
      "status": "GO",
      "id": "XB-NCK",
      "hours": 6.3,
      "service": "E2",
      "date": "29/11/2026",
      "note": "",
      "engine": 1341.8,
      "propeller": 1141.8
    },
    {
      "base": "QET",
      "status": "GO",
      "id": "XB-NTP",
      "hours": 26.8,
      "service": "E2",
      "date": "30/11/2026",
      "note": "",
      "engine": 340.1,
      "propeller": 140.1
    },
    {
      "base": "QET",
      "status": "GO",
      "id": "XB-ODC",
      "hours": 48.6,
      "service": "25 HRS",
      "date": "29/11/2026",
      "note": "",
      "engine": 2199,
      "propeller": 1952.3
    },
    {
      "base": "QET",
      "status": "GO",
      "id": "XB-OGV",
      "hours": 11.5,
      "service": "E2",
      "date": "30/11/2026",
      "note": "",
      "engine": 1918.6,
      "propeller": 1718.6
    },
    {
      "base": "QET",
      "status": "GO",
      "id": "XB-OHB",
      "hours": 19.1,
      "service": "E3",
      "date": "30/11/2026",
      "note": "",
      "engine": 708.4,
      "propeller": 508.4
    },
    {
      "base": "QET",
      "status": "GO",
      "id": "XB-PDL",
      "hours": 50,
      "service": "E1",
      "date": "30/11/2026",
      "note": "EN SERVICIO E4",
      "engine": 860.7,
      "propeller": 660.7
    },
    {
      "base": "QET",
      "status": "GO",
      "id": "XB-PLH",
      "hours": 40.1,
      "service": "E3",
      "date": "30/11/2026",
      "note": "",
      "engine": 1522.7,
      "propeller": 1245.8
    },
    {
      "base": "QET",
      "status": "AOG",
      "id": "XB-PMV",
      "hours": null,
      "service": "—",
      "date": "—",
      "note": "Documentación pendiente para AWC y trabajos de mantenimiento",
      "engine": null,
      "propeller": null
    },
    {
      "base": "QET",
      "status": "GO",
      "id": "XB-RHP",
      "hours": 48.5,
      "service": "E3",
      "date": "29/11/2026",
      "note": "",
      "engine": 1377.5,
      "propeller": 177.5
    },
    {
      "base": "QET",
      "status": "AOG",
      "id": "XB-SUV",
      "hours": null,
      "service": "—",
      "date": "—",
      "note": "Documentación pendiente para AWC",
      "engine": null,
      "propeller": null
    },
    {
      "base": "PBC",
      "status": "GO",
      "id": "XB-PBH",
      "hours": 12.3,
      "service": "E4",
      "date": "30/11/2026",
      "note": "",
      "engine": 1632.2,
      "propeller": 1432.2
    },
    {
      "base": "PBC",
      "status": "GO",
      "id": "XB-PMJ",
      "hours": 6.5,
      "service": "E1",
      "date": "30/11/2026",
      "note": "",
      "engine": 237,
      "propeller": 37
    },
    {
      "base": "PBC",
      "status": "AOG",
      "id": "XB-ITD",
      "hours": null,
      "service": "25 hrs",
      "date": "11/05/2026",
      "note": "Documentación pendiente para AWC",
      "engine": null,
      "propeller": null
    },
    {
      "base": "JJC",
      "status": "GO",
      "id": "XB-OWB",
      "hours": 8,
      "service": "E3",
      "date": "30/11/2026",
      "note": "",
      "engine": 326.5,
      "propeller": 1276.2
    },
    {
      "base": "JJC",
      "status": "GO",
      "id": "XB-PDM",
      "hours": 31.7,
      "service": "E4",
      "date": "24/11/2026",
      "note": "",
      "engine": 1268.5,
      "propeller": 1068.5
    },
    {
      "base": "JJC",
      "status": "AOG",
      "id": "XB-AWN",
      "hours": null,
      "service": "—",
      "date": "—",
      "note": "Documentación pendiente para AWC",
      "engine": null,
      "propeller": null
    },
    {
      "base": "JJC",
      "status": "AOG",
      "id": "XB-FOJ",
      "hours": null,
      "service": "—",
      "date": "—",
      "note": "Aeronave a nombre de otro propietario",
      "engine": null,
      "propeller": null
    },
    {
      "base": "JJC",
      "status": "AOG",
      "id": "XB-KHN",
      "hours": null,
      "service": "—",
      "date": "—",
      "note": "Aeronave a nombre de otro propietario",
      "engine": null,
      "propeller": null
    },
    {
      "base": "JJC",
      "status": "AOG",
      "id": "XB-BZB",
      "hours": null,
      "service": "—",
      "date": "—",
      "note": "Aeronave a nombre de otro propietario",
      "engine": null,
      "propeller": null
    },
    {
      "base": "JJC",
      "status": "AOG",
      "id": "XB-IKT",
      "hours": null,
      "service": "—",
      "date": "—",
      "note": "Aeronave a nombre de otro propietario",
      "engine": null,
      "propeller": null
    }
  ],
  "rolesStart": "2026-11-30"
};
