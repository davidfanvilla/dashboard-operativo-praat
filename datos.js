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
  "maintenanceNote": "El reporte destaca a XB-OHB con 6.3 h para el E3. XB-NCK también registra 6.3 h para el E2, con lectura del 29 de noviembre. XB-OGV figura GO «EN SERVICIO E2» y XB-PBH figura GO «EN SERVICIO E4». Al overhaul de hélice de XB-PMJ le quedan 31.7 h. El reporte anota excesos de 50.4 h para XB-NTP y 52.3 h para XB-OGV, a considerar en su próximo servicio.",
  "bases": [
    {
      "name": "QET",
      "instructors": 7,
      "students": 329,
      "hours": 7613.4,
      "mono": 6,
      "bi": 2,
      "assigned": 143,
      "unconfirmed": 17,
      "cancel": 45,
      "near": 175,
      "nearHours": 1086.7,
      "available": 11
    },
    {
      "name": "PBC",
      "instructors": 3,
      "students": 67,
      "hours": 1816.3,
      "mono": 2,
      "bi": 0,
      "assigned": 39,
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
      "assigned": 41,
      "unconfirmed": 32,
      "cancel": 20,
      "near": 8,
      "nearHours": 50.7,
      "available": 6
    }
  ],
  "maintenance": [
    {
      "id": "XB-NCK",
      "hours": 6.3,
      "service": "E2"
    },
    {
      "id": "XB-OHB",
      "hours": 6.3,
      "service": "E3"
    },
    {
      "id": "XB-NTP",
      "hours": 13.9,
      "service": "E2"
    },
    {
      "id": "XB-NAP",
      "hours": 20.1,
      "service": "E2"
    },
    {
      "id": "XB-PDM",
      "hours": 20.4,
      "service": "E4"
    },
    {
      "id": "XB-PLH",
      "hours": 33.8,
      "service": "E3"
    },
    {
      "id": "XB-RHP",
      "hours": 42.6,
      "service": "E3"
    },
    {
      "id": "XB-PDL",
      "hours": 48.5,
      "service": "E1"
    },
    {
      "id": "XB-ODC",
      "hours": 48.6,
      "service": "25 HRS"
    },
    {
      "id": "XB-OGV",
      "hours": 50,
      "service": "E3"
    },
    {
      "id": "XB-PBH",
      "hours": 50,
      "service": "E1"
    },
    {
      "id": "XB-PMJ",
      "hours": 50,
      "service": "E2"
    },
    {
      "id": "XB-OWB",
      "hours": 50,
      "service": "E4"
    }
  ],
  "edition": "2026-11-19",
  "maintenanceCut": "2026-12-03",
  "sourceReport": "PRAAT-MNT-CR-003/26 · 03/12/2026",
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
      "hours": 20.1,
      "service": "E2",
      "date": "02/12/2026",
      "note": "",
      "engine": 910.5,
      "propeller": 710.5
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
      "hours": 13.9,
      "service": "E2",
      "date": "02/12/2026",
      "note": "",
      "engine": 327.2,
      "propeller": 127.2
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
      "hours": 50,
      "service": "E3",
      "date": "03/12/2026",
      "note": "EN SERVICIO E2",
      "engine": 1904.8,
      "propeller": 1704.8
    },
    {
      "base": "QET",
      "status": "GO",
      "id": "XB-OHB",
      "hours": 6.3,
      "service": "E3",
      "date": "02/12/2026",
      "note": "",
      "engine": 695.6,
      "propeller": 495.6
    },
    {
      "base": "QET",
      "status": "GO",
      "id": "XB-PDL",
      "hours": 48.5,
      "service": "E1",
      "date": "02/12/2026",
      "note": "",
      "engine": 859.2,
      "propeller": 659.2
    },
    {
      "base": "QET",
      "status": "GO",
      "id": "XB-PLH",
      "hours": 33.8,
      "service": "E3",
      "date": "02/12/2026",
      "note": "",
      "engine": 1516.4,
      "propeller": 1239.5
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
      "hours": 42.6,
      "service": "E3",
      "date": "02/12/2026",
      "note": "",
      "engine": 1371.6,
      "propeller": 171.6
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
      "hours": 50,
      "service": "E1",
      "date": "03/12/2026",
      "note": "EN SERVICIO E4",
      "engine": 1622,
      "propeller": 1422
    },
    {
      "base": "PBC",
      "status": "GO",
      "id": "XB-PMJ",
      "hours": 50,
      "service": "E2",
      "date": "02/12/2026",
      "note": "",
      "engine": 231.7,
      "propeller": 31.7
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
      "hours": 50,
      "service": "E4",
      "date": "02/12/2026",
      "note": "",
      "engine": 318.5,
      "propeller": 1268.2
    },
    {
      "base": "JJC",
      "status": "GO",
      "id": "XB-PDM",
      "hours": 20.4,
      "service": "E4",
      "date": "02/12/2026",
      "note": "",
      "engine": 1257.2,
      "propeller": 1057.2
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
  "rolesStart": "2026-11-30",
  "rolesRevision": "2026-12-02"
};
