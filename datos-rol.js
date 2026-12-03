// Bloques asignados de 2 h por matrícula. El primer valor corresponde a start.
// Excluye cancelaciones, descansos, servicio, cupos libres y el vuelo de verificación de XB-ODC.
const ROL_PARA_PROYECCION = {
  start: "2026-11-30",
  revision: "2026-12-02",
  serviceStarts: {
    "XB-PDL": "2026-12-01",
    "XB-OGV": "2026-12-03",
    "XB-PMJ": "2026-12-02",
    "XB-OWB": "2026-12-02",
    "XB-PBH": "2026-12-03",
    "XB-OHB": "2026-12-04",
    "XB-NCK": "2026-12-05",
    "XB-PDM": "2026-12-06",
  },
  blocks: {
    "XB-NCK": [0, 0, 0, 0, 2, 0, 0],
    "XB-OGV": [5, 4, 4, 0, 0, 4, 5],
    "XB-OHB": [4, 4, 5, 4, 0, 1, 4],
    "XB-PDL": [5, 0, 1, 3, 4, 0, 2],
    "XB-PLH": [4, 0, 4, 4, 4, 4, 4],
    "XB-NTP": [0, 4, 4, 4, 4, 0, 0],
    "XB-NAP": [4, 4, 4, 4, 2, 4, 0],
    "XB-RHP": [0, 4, 4, 3, 4, 4, 0],
    "XB-ODC": [0, 0, 0, 0, 0, 0, 0],
    "XB-PBH": [3, 3, 4, 0, 0, 2, 4],
    "XB-PMJ": [1, 4, 0, 5, 3, 5, 5],
    "XB-OWB": [2, 4, 0, 5, 2, 5, 5],
    "XB-PDM": [0, 3, 3, 4, 3, 5, 0],
  },
};
