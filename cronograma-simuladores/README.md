# Cronograma de evaluación a los instructores de simulador · PRAAT

[Ver cronograma](https://davidfanvilla.github.io/dashboard-operativo-praat/cronograma-simuladores/)

Usa el mismo estilo y encabezado que el [Dashboard Operativo](../) (`../style.css` y `../referencia.png`). Los ajustes propios están en `estilo.css`.

## Qué archivo editar

| Quiero cambiar… | Archivo |
| --- | --- |
| Instructores, simuladores, evaluaciones pasadas y futuras | [datos.js](datos.js) |
| Regla de meses (aprobatoria 6, no aprobatoria 3) y aviso de próximas | [datos.js](datos.js), sección `reglas` |
| Títulos y notas | [index.html](index.html) |
| Colores y tamaños propios | [estilo.css](estilo.css) |
| Cálculos y comportamiento | [app.js](app.js) |

## Uso diario

- **＋ Evaluación realizada**: registra una prueba que ya se hizo (también fechas pasadas) con su resultado y, si quieres, la calificación. Si solo conoces el mes, deja el día vacío.
- **＋ Programar evaluación**: agrega una fecha futura.
- **Instructores y simuladores**: «Editar» cambia el nombre y los simuladores; «Eliminar» borra al instructor junto con su historial (pide confirmación).
- **Registrar resultado**: convierte una evaluación programada en realizada. Con resultado aprobatorio se programa la siguiente a 6 meses; con no aprobatorio, a 3 meses. Puedes cambiar el intervalo en «Meses hasta la siguiente».
- **＋ Instructor**: agrega instructores.
- **Calendario**: ‹ › recorre los meses; **Hoy** regresa al mes actual.

## Dónde se guarda la información

- Lo que registras en la página se guarda **solo en ese navegador**.
- Para que quede publicado para todos y no se pierda: **Descargar datos.js** → en GitHub abre la carpeta `cronograma-simuladores` → **Add file → Upload files** → sube el `datos.js` descargado (reemplaza al actual) → **Commit changes**. Espera a **Actions → pages-build-deployment** y recarga.
- **Exportar JSON / Importar JSON** sirven como respaldo o para pasar los datos a otro equipo.
- **Cargar datos publicados** reemplaza los cambios locales por los de GitHub. Exporta un JSON antes si quieres conservarlos.
- GitHub guarda cada versión de `datos.js`, así que el historial de cambios queda en **History** del archivo.

## Formato de datos.js

- `fecha`: `"2026-11"` (solo mes) o `"2026-11-20"` (con día).
- `estado`: `"Programada"`, `"Realizada"` o `"Cancelada"`.
- `resultado`: `"Pendiente"`, `"Aprobatoria"`, `"No aprobatoria"` o `"No registrado"`.
- `siguienteMeses`: número de meses hasta la siguiente; `null` usa la regla.
- `instructor` usa el `id` del instructor (por ejemplo `"sergio-damian"`).
- Conserva comillas, comas, llaves y corchetes.

## Formatos de evaluación

En [formatos/](formatos/) están los dos formatos para llenar en línea o imprimir:

- **Lista de verificación de desempeño · Instructor de simulador** (`supervision-instructor.html`).
- **Evaluación de vuelo · Alumno** (`evaluacion-alumno.html`).

Los archivos Word originales están sin cambios en `formatos/originales/`. Las versiones web copian su contenido tal cual; si cambias un Word, actualiza también el texto en el bloque `FORMATO` del HTML correspondiente.

- **Guardar evaluación** guarda el formato terminado (con marcas, observaciones y firmas). Se pide al menos el nombre del evaluado y la fecha. Si después la abres y corriges, vuelve a pulsar **Guardar evaluación** y se actualiza la misma evaluación.
- **Evaluaciones guardadas** (en la página de formatos) lista todo lo guardado: **Abrir** para revisar o corregir, **Imprimir**, **Eliminar**, y **Exportar / Importar respaldo**.
- Sin configurar nada, se guardan solo en el navegador del equipo donde se llenaron. Para que se guarden en Google Sheets y se vean desde cualquier equipo, sigue [formatos/apps-script/LEEME.md](formatos/apps-script/LEEME.md) (una sola vez) y pega la URL en `formatos/config.js`.
- Mientras llenas, el formato se conserva como borrador en el navegador y la barra indica si hay cambios sin guardar. **Nuevo formato** empieza uno vacío (avisa si hay cambios sin guardar).
- **Imprimir / PDF** imprime en tamaño carta, en 2 páginas, como el original. **Imprimir en blanco** abre el formato vacío.
- Las firmas se pueden dibujar con el mouse, el dedo o un lápiz.
- En el formato del instructor, **Registrar en el cronograma** guarda la supervisión: «6 m» cuenta como aprobatoria y «3 m» como no aprobatoria, y programa la siguiente. Si había una evaluación programada para ese simulador (o «Por confirmar»), se marca como realizada.

## Recordatorio por correo

Los días 1, 10 y 15 de cada mes se envía a la Cap. Liz un correo (Gmail) con las evaluaciones que tocan en ese mes, del programa PRAAT y del programa Volaris. La configuración está en [recordatorios/LEEME.md](recordatorios/LEEME.md).
