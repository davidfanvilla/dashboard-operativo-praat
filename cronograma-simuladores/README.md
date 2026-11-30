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

- (Solo editor) **＋ Evaluación realizada**: registra una prueba que ya se hizo (también fechas pasadas) con su resultado y, si quieres, la calificación. Si solo conoces el mes, deja el día vacío.
- **＋ Programar evaluación**: agrega una fecha futura.
- **Instructores y simuladores**: «Editar» cambia el nombre y los simuladores; «Eliminar» borra al instructor junto con su historial (pide confirmación).
- **Registrar resultado**: convierte una evaluación programada en realizada. Con resultado aprobatorio se programa la siguiente a 6 meses; con no aprobatorio, a 3 meses. Puedes cambiar el intervalo en «Meses hasta la siguiente».
- **＋ Instructor**: agrega instructores.
- **Calendario**: ‹ › recorre los meses; **Hoy** regresa al mes actual.

## Quién captura y quién consulta

- **Solo el editor (David) captura.** En sus equipos conecta una vez la llave de GitHub (ver abajo); cada cambio que guarda se **publica solo** en `datos.js` del repositorio.
- **Todos los demás solo consultan:** abren el mismo enlace y ven el cronograma actualizado, sin botones de captura (modo consulta). Los cambios aparecen 1 o 2 minutos después de guardarlos.
- El **correo** de los días 1, 10 y 15 lee el mismo `datos.js` publicado.
- **Exportar JSON / Descargar datos.js** quedan como respaldo.

## Conectar GitHub (una vez en cada equipo del editor)

1. En GitHub: foto de perfil → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. **Token name:** `Cronograma PRAAT`. **Expiration:** la más larga que permita. Cuando venza, la página avisa y se repite este paso.
3. **Repository access:** *Only select repositories* → `dashboard-operativo-praat`.
4. **Permissions → Repository permissions → Contents:** *Read and write*.
5. **Generate token** y copia la llave (empieza con `github_pat_`). GitHub solo la muestra una vez.
6. En el cronograma pulsa **Conectar GitHub (editor)** (abajo, en la barra de botones) y pégala. La página publica de inmediato lo que tengas capturado en ese equipo.

La llave se guarda solo en ese navegador y únicamente puede modificar este repositorio. No la compartas. Para quitarla de un equipo, pulsa **GitHub conectado ✓** → aceptar. Si la pierdes o crees que alguien la vio, bórrala en la misma pantalla de GitHub y genera otra.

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
- Las evaluaciones digitales guardadas quedan en el equipo donde se llenaron. Para entregarlas: **Imprimir / PDF** y enviar el PDF. Opcional: con la conexión a Google Sheets ([recordatorios/LEEME.md](recordatorios/LEEME.md)) llegan solas a una hoja de Google.
- **Registrar en el cronograma** solo aparece en los equipos del editor (con la llave de GitHub).
- Mientras llenas, el formato se conserva como borrador en el navegador y la barra indica si hay cambios sin guardar. **Nuevo formato** empieza uno vacío (avisa si hay cambios sin guardar).
- **Imprimir / PDF** imprime en tamaño carta, en 2 páginas, como el original. **Imprimir en blanco** abre el formato vacío.
- Las firmas se pueden dibujar con el mouse, el dedo o un lápiz.
- En el formato del instructor, **Registrar en el cronograma** guarda la supervisión: «6 m» cuenta como aprobatoria y «3 m» como no aprobatoria, y programa la siguiente. Si había una evaluación programada para ese simulador (o «Por confirmar»), se marca como realizada.

## Recordatorio por correo

Los días 1, 10 y 15 de cada mes se envía a la Cap. Liz un correo (Gmail) con las evaluaciones que tocan en ese mes, del programa PRAAT y del programa Volaris. La configuración está en [recordatorios/LEEME.md](recordatorios/LEEME.md).
