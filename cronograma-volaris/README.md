# Cronograma de evaluación a los instructores de simulador · Programa Volaris

[Ver cronograma Volaris](https://davidfanvilla.github.io/dashboard-operativo-praat/cronograma-volaris/)

Es la pestaña «Programa Volaris» del cronograma. Funciona igual que el del PRAAT (misma regla: aprobatoria → 6 meses, no aprobatoria → 3 meses), pero tiene **sus propios datos** y los colores de Volaris.

| Archivo | Para qué |
| --- | --- |
| [datos.js](datos.js) | Instructores y evaluaciones del programa Volaris |
| [volaris.css](volaris.css) | Colores y encabezado Volaris |
| `logo-volaris.png` | Logo de Volaris. Súbelo con ese nombre a esta carpeta y aparece en el encabezado |
| `../cronograma-simuladores/app.js` | Funcionamiento, compartido con el cronograma PRAAT |

- Con Google Sheets conectado (ver `../cronograma-simuladores/recordatorios/LEEME.md`), lo que se captura se guarda al momento, en su propia pestaña de la hoja, separado del PRAAT. Sin conectar, se guarda solo en el navegador; para publicarlo: **Descargar datos.js** y súbelo a esta carpeta.
- El recordatorio por correo de la Cap. Liz (días 1, 10 y 15) incluye también las evaluaciones de Volaris. Ver `../cronograma-simuladores/recordatorios/LEEME.md`.
- Los formatos de evaluación son los mismos del PRAAT. Abiertos desde esta pestaña, «Registrar en el cronograma» guarda en el cronograma Volaris.
- La foto del encabezado es un A320 de Volaris de [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:N505VL_Volaris_2011_Airbus_A320-233_-_cn_4798_%22Guatemala%22_(33497950982).jpg), autor Tomás Del Coro, licencia [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/deed.es). El crédito aparece sobre la foto; conservarlo es condición de la licencia. Para usar otra foto, cambia la dirección del `<img>` dentro de `<figure class="vh-foto">` en `index.html`.
