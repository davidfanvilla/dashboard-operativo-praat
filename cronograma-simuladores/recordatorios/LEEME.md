# Recordatorio por correo (Gmail)

Los días **1, 10 y 15 de cada mes**, entre 8 y 9 a. m., la Cap. Liz recibe un correo con las evaluaciones a instructores de simulador que **tocan en ese mes**, de los programas **PRAAT** y **Volaris**, con el enlace a cada cronograma. Lee lo publicado en GitHub (`datos.js` de cada cronograma), que la página actualiza sola cada vez que el editor guarda un cambio.

Lo envía tu cuenta de Google con [Recordatorio.gs](Recordatorio.gs) (Google Apps Script).

## Configuración (una sola vez)

1. Entra a <https://script.google.com> → **Nuevo proyecto** (o abre «Recordatorios PRAAT»).
2. Borra lo que aparece y pega todo [Recordatorio.gs](Recordatorio.gs). Guarda.
3. En `CORREOS_DESTINO` escribe el correo de la Cap. Liz (vacío = te llega a ti).
4. Elige **probar** → **Ejecutar**. Acepta los permisos: tu cuenta → **Configuración avanzada** → **Ir a Recordatorios PRAAT** → **Seleccionar todo** → **Continuar**.
5. Elige **instalar** → **Ejecutar** para activar los envíos de los días 1, 10 y 15.

Para cambiar el correo después: edita `CORREOS_DESTINO` y guarda.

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

## Opcional: evaluaciones digitales a una hoja de Google

Sin esto, cada evaluación digital que se guarda en los formatos queda en el equipo donde se llenó (se entrega imprimiendo o guardando en PDF). Si quieres que lleguen solas a una hoja de Google:

1. En el mismo proyecto de Apps Script: **＋** → **Secuencia de comandos** → nombre `Datos` → pega [Datos.gs](Datos.gs). En `CLAVE_EDICION` escribe una clave (la página la pide una vez en cada equipo que guarde).
2. **Implementar → Nueva implementación → Aplicación web**. Ejecutar como **Yo**; acceso **Cualquier persona**. Copia la URL (`/exec`).
3. Pega la URL en `cronograma-simuladores/servidor.js` (`PRAAT_SERVIDOR_URL`).
4. Para ver la hoja: ejecuta **verHojaDeDatos**; el enlace sale en el registro.
