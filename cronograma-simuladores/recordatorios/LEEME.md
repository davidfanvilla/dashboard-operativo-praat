# Google: datos compartidos y recordatorio por correo

Un solo proyecto de Google Apps Script hace dos cosas:

1. **Guarda los datos** de los cronogramas (PRAAT y Volaris) y de los formatos de evaluación en una hoja de Google Sheets. Todos los equipos (computadora, teléfono, tablet), el enlace del correo y el recordatorio ven siempre lo mismo, sin descargar ni subir archivos. Lo hace [Datos.gs](Datos.gs).
2. **Envía el recordatorio** a la Cap. Liz los días **1, 10 y 15 de cada mes**, entre 8 y 9 a. m., con las evaluaciones que tocan en ese mes de los dos programas. Lo hace [Recordatorio.gs](Recordatorio.gs).

## Configuración (una sola vez, unos 10 minutos)

### 1. El código

1. Entra a <https://script.google.com> y abre tu proyecto **Recordatorios PRAAT** (o crea uno nuevo).
2. **Recordatorio.gs:** en el archivo `Código.gs` borra todo y pega el contenido de [Recordatorio.gs](Recordatorio.gs).
   - Escribe el correo de la Cap. Liz en `CORREOS_DESTINO`. Mientras esté vacío, te llega a ti.
3. **Datos.gs:** pulsa **＋** (junto a «Archivos») → **Secuencia de comandos**, ponle de nombre `Datos` y pega el contenido de [Datos.gs](Datos.gs).
   - En `CLAVE_EDICION` escribe una clave entre las comillas, por ejemplo `"praat-sim-2026"`. La página la pide una sola vez en cada equipo para poder guardar. Compártela solo con quien debe capturar.
4. Guarda (ícono de disco).

### 2. Publicarlo como aplicación web

1. **Implementar → Nueva implementación** → en el engrane elige **Aplicación web**.
   - Ejecutar como: **Yo**.
   - Quién tiene acceso: **Cualquier persona**.
2. **Implementar**. Google pide permisos: elige tu cuenta → **Configuración avanzada** → **Ir a Recordatorios PRAAT** → **Seleccionar todo** → **Continuar**.
3. Copia la **URL de la aplicación web** (termina en `/exec`).

### 3. Conectar las páginas

En GitHub abre [cronograma-simuladores/servidor.js](../servidor.js), pulsa el lápiz y pega la URL entre las comillas:

```js
const PRAAT_SERVIDOR_URL = "https://script.google.com/macros/s/…/exec";
```

Pulsa **Commit changes**. En uno o dos minutos las páginas ya guardan en Google Sheets.

### 4. Primera vez en cada equipo

- Abre el cronograma **primero en la computadora donde ya capturaste cosas**. Esa computadora sube sus datos a Google Sheets. Si ya había datos en Google Sheets, te pregunta si quieres reemplazarlos con los de esa computadora.
- Al guardar el primer cambio en cada equipo, la página pide la **clave de edición**.
- Abajo de la página aparece el estado: «Sincronizado con Google Sheets» o «Guardado en Google Sheets · hora».

### 5. Recordatorio

- En Apps Script elige la función **probar** y pulsa **Ejecutar** para recibir un ejemplo.
- Elige **instalar** y pulsa **Ejecutar** para activar los envíos de los días 1, 10 y 15.
- Para ver la hoja donde se guarda todo: ejecuta **verHojaDeDatos**; el enlace aparece en el registro. La hoja se llama «PRAAT · Cronogramas y evaluaciones (datos)» y está en tu Google Drive.

## Si cambias el código de Apps Script después

**Implementar → Administrar implementaciones → ✏️ Editar → Versión: Nueva versión → Implementar.** Así se conserva la misma URL y no hay que tocar `servidor.js`.

## Cómo funciona

- Cada cambio (evaluación, instructor, registro desde un formato) se guarda al momento en Google Sheets.
- Si dos personas guardan casi al mismo tiempo, a la segunda le aparece un aviso: la página carga la versión más reciente y hay que repetir el último cambio. Así no se borra el trabajo de nadie.
- Sin internet, el cambio queda en el equipo y se envía la siguiente vez que se abra la página.
- En la hoja de Google hay pestañas legibles: «Cronograma PRAAT», «Cronograma Volaris» y «Evaluaciones guardadas». Sirven para consultar o respaldar. Las pestañas que empiezan con `_` son internas: no las edites.
- Google Sheets guarda su propio historial de versiones (**Archivo → Historial de versiones**).
- La clave de edición está en el código de Apps Script, que es privado; no aparece en GitHub.

## Que el correo llegue a la bandeja de entrada (y avise)

- **Si te lo envías a ti mismo**, Gmail no manda notificación: los correos que salen de tu propia cuenta no avisan en el teléfono. Para probar la notificación, pon otro correo en `CORREOS_DESTINO`.
- **La primera vez puede caer en Spam**, porque Gmail todavía no conoce al remitente. Quien lo recibe hace esto una sola vez:
  1. En **Spam**, abre el correo y pulsa **No es spam**.
  2. Agrega el correo que lo envía a sus **Contactos**.
  3. Opcional, en Gmail desde computadora: en la búsqueda escribe `from:correo-que-envia@gmail.com`, pulsa el ícono de filtros → **Crear filtro** → marca **No enviar nunca a Spam** y **Marcar siempre como importante**.
- En Outlook o el correo institucional: **No es correo no deseado** → **Agregar a remitentes seguros**.

## Opciones del recordatorio (al inicio de Recordatorio.gs)

| Dato | Para qué |
| --- | --- |
| `CORREOS_DESTINO` | Correo(s) que reciben el recordatorio |
| `COPIA` | Correo opcional que recibe copia |
| `DESTINATARIO` | Nombre en el saludo |
| `DIAS_DE_ENVIO` | Días del mes. Si los cambias, vuelve a ejecutar **instalar** |
| `HORA_DE_ENVIO` | Hora aproximada. Si la cambias, vuelve a ejecutar **instalar** |
| `PROGRAMAS` | Cronogramas que se incluyen en el correo |

Para detener los envíos: ejecuta **desinstalar**.
