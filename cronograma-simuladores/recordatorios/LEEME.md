# Recordatorio por correo (Gmail) a la Cap. Liz

Los días **1, 10 y 15 de cada mes**, entre 8 y 9 a. m., la Cap. Liz recibe un correo con las evaluaciones a instructores de simulador que **tocan en ese mes** (programadas o sugeridas por la regla de 6/3 meses), en dos secciones: **Programa PRAAT** y **Programa Volaris**, cada una con un botón para abrir su cronograma. Las que ya se registraron como realizadas no aparecen. Si en el mes no hay ninguna, el correo lo indica.

Lo envía tu propia cuenta de Google con [Recordatorio.gs](Recordatorio.gs), un script de Google Apps Script. No hay contraseñas ni claves guardadas en GitHub.

## Configuración (una sola vez, unos 5 minutos)

1. Entra a <https://script.google.com> con la cuenta de Google desde la que se enviarán los correos y pulsa **Nuevo proyecto**.
2. Ponle nombre arriba, por ejemplo «Recordatorios PRAAT».
3. Borra lo que aparece en el editor y pega todo el contenido de [Recordatorio.gs](Recordatorio.gs). Guarda (ícono de disco).
4. **Correo de la Cap. Liz:** casi al inicio está `const CORREOS_DESTINO = [""];`. Escribe su correo entre las comillas, por ejemplo `["liz@ejemplo.com"]`.
   - Mientras esté vacío, los recordatorios te llegan a ti, con un aviso de que falta su correo.
5. **Probar:** en la barra de arriba elige la función **probar** y pulsa **Ejecutar**.
   - La primera vez Google pide permisos: **Revisar permisos** → tu cuenta → **Configuración avanzada** → **Ir a Recordatorios PRAAT** → **Permitir**.
   - Te llega (o le llega a la Cap. Liz) un correo «Evaluaciones de instructores de simulador · mes».
6. **Activar los envíos automáticos:** elige la función **instalar** y pulsa **Ejecutar**. Desde ese momento se envía solo los días 1, 10 y 15.

Para cambiar el correo después, edita `CORREOS_DESTINO`, guarda, y listo (no hace falta volver a instalar).

## Que llegue a la bandeja de entrada (y avise)

- **Si te lo envías a ti mismo**, Gmail no manda notificación: los correos que salen de tu propia cuenta no avisan en el teléfono. Para probar la notificación, pon otro correo en `CORREOS_DESTINO`.
- El script envía con **GmailApp** (como un correo normal de tu Gmail, que queda en «Enviados»). Si actualizas el script desde una versión anterior, Google vuelve a pedir permisos la primera vez.
- **La primera vez puede caer en Spam**, porque Gmail todavía no conoce al remitente. Quien lo recibe hace esto una sola vez:
  1. En **Spam**, abre el correo y pulsa **No es spam** (o «Informar que no es spam»).
  2. Agrega el correo que lo envía a sus **Contactos**.
  3. Opcional, en Gmail desde computadora: en la búsqueda escribe `from:correo-que-envia@gmail.com`, pulsa el ícono de filtros → **Crear filtro** → marca **No enviar nunca a Spam** y **Marcar siempre como importante** → **Crear filtro**.
- En Outlook o el correo institucional: **No es correo no deseado** → **Agregar a remitentes seguros**.
- Para que avise en el teléfono, la app de Gmail debe tener activadas las notificaciones (Configuración → la cuenta → Notificaciones → «Todo» o «Solo alta prioridad», con el filtro de «importante» del paso 3).

## Opciones (al inicio del script)

| Dato | Para qué |
| --- | --- |
| `CORREOS_DESTINO` | Correo(s) que reciben el recordatorio |
| `COPIA` | Correo opcional que recibe copia (por ejemplo el tuyo) |
| `DESTINATARIO` | Nombre en el saludo |
| `DIAS_DE_ENVIO` | Días del mes. Si los cambias, vuelve a ejecutar **instalar** |
| `HORA_DE_ENVIO` | Hora aproximada. Si la cambias, vuelve a ejecutar **instalar** |

Para detener los envíos: ejecuta **desinstalar**.

## Qué datos usa

Lee los datos **publicados** de los dos cronogramas (`cronograma-simuladores/datos.js` y `cronograma-volaris/datos.js` en GitHub Pages). Para agregar o quitar un programa, edita la lista `PROGRAMAS` al inicio del script. Lo que se captura en el cronograma se guarda primero en el navegador. Para que entre en el recordatorio hay que usar **Descargar datos.js** y subirlo a GitHub (ver el README del cronograma).
