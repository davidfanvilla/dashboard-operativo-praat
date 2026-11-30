// EDICIÓN SEMANAL. El corte de mantenimiento se actualiza por separado.
const DATOS_INICIALES = {
  "cut": "2026-11-05",
  "roles": "23–29 nov 2026",
  "incidents": "2026-11-22",
  "unconfirmedCut": "2026-11-22",
  "period": "1–22 nov 2026",
  "blocks": 5,
  "duration": 2,
  "days": 7,
  "totalMono": 19,
  "totalBi": 4,
  "goMono": 10,
  "goBi": 2,
  "cancellations": 71,
  "trainingNote": "IFR/NOC y bimotor se vuelan únicamente en Querétaro. Cap. Carreto y Cap. Castillo, incluidos en los 7 instructores de esa base, también vuelan VFR: su disponibilidad se comparte entre las tres modalidades. No realizan nocturnos toda la semana. Para iniciar bimotor, el alumno debe completar 155 h visuales y 15 h IFR/NOC.",
  "maintenanceNote": "Los menores remanentes entre las aeronaves GO son XB-PDL (5.1 h al E4) y XB-NCK (6.3 h al E2). XB-ODC figura GO en QET. El reporte indica 48.6 h remanentes y «25 HRS» como próximo evento. XB-PLH y XB-RHP figuran GO sin observación de servicio. La nota técnica mantiene el registro de 50.4 h de XB-NTP para su próximo servicio.",
  "bases": [
    {
      "name": "QET",
      "instructors": 7,
      "students": 329,
      "hours": 7613.4,
      "mono": 6,
      "bi": 2,
      "assigned": 159,
      "unconfirmed": 23,
      "cancel": 28,
      "near": 175,
      "nearHours": 1086.7,
      "available": 0
    },
    {
      "name": "PBC",
      "instructors": 3,
      "students": 67,
      "hours": 1816.3,
      "mono": 2,
      "bi": 0,
      "assigned": 30,
      "unconfirmed": 28,
      "cancel": 28,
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
      "assigned": 20,
      "unconfirmed": 43,
      "cancel": 15,
      "near": 8,
      "nearHours": 50.7,
      "available": 4
    }
  ],
  "maintenance": [
    {
      "id": "XB-PDL",
      "hours": 5.1,
      "service": "E4"
    },
    {
      "id": "XB-NCK",
      "hours": 6.3,
      "service": "E2"
    },
    {
      "id": "XB-PMJ",
      "hours": 10.1,
      "service": "E1"
    },
    {
      "id": "XB-OWB",
      "hours": 12,
      "service": "E3"
    },
    {
      "id": "XB-PBH",
      "hours": 16,
      "service": "E4"
    },
    {
      "id": "XB-OGV",
      "hours": 21.5,
      "service": "E2"
    },
    {
      "id": "XB-OHB",
      "hours": 26,
      "service": "E3"
    },
    {
      "id": "XB-NTP",
      "hours": 30.6,
      "service": "E2"
    },
    {
      "id": "XB-PDM",
      "hours": 31.7,
      "service": "E4"
    },
    {
      "id": "XB-NAP",
      "hours": 39.6,
      "service": "E2"
    },
    {
      "id": "XB-PLH",
      "hours": 45.6,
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
    }
  ],
  "edition": "2026-11-19",
  "maintenanceCut": "2026-11-30",
  "sourceReport": "PRAAT-MNT-CR-003/26 · 30/11/2026",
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
      "hours": 39.6,
      "service": "E2",
      "date": "25/11/2026",
      "note": "",
      "engine": 930,
      "propeller": 730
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
      "hours": 30.6,
      "service": "E2",
      "date": "25/11/2026",
      "note": "",
      "engine": 343.9,
      "propeller": 143.9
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
      "hours": 21.5,
      "service": "E2",
      "date": "25/11/2026",
      "note": "",
      "engine": 1928.6,
      "propeller": 1728.6
    },
    {
      "base": "QET",
      "status": "GO",
      "id": "XB-OHB",
      "hours": 26,
      "service": "E3",
      "date": "29/11/2026",
      "note": "",
      "engine": 715.3,
      "propeller": 515.3
    },
    {
      "base": "QET",
      "status": "GO",
      "id": "XB-PDL",
      "hours": 5.1,
      "service": "E4",
      "date": "29/11/2026",
      "note": "",
      "engine": 865.1,
      "propeller": 665.1
    },
    {
      "base": "QET",
      "status": "GO",
      "id": "XB-PLH",
      "hours": 45.6,
      "service": "E3",
      "date": "29/11/2026",
      "note": "",
      "engine": 1528.2,
      "propeller": 1251.3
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
      "hours": 16,
      "service": "E4",
      "date": "26/11/2026",
      "note": "",
      "engine": 1635.9,
      "propeller": 1435.9
    },
    {
      "base": "PBC",
      "status": "GO",
      "id": "XB-PMJ",
      "hours": 10.1,
      "service": "E1",
      "date": "25/11/2026",
      "note": "",
      "engine": 240.6,
      "propeller": 40.6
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
      "hours": 12,
      "service": "E3",
      "date": "29/11/2026",
      "note": "",
      "engine": 330.5,
      "propeller": 1280.2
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
  "rolesStart": "2026-11-23"
};
