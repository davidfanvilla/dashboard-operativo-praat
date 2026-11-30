# Recordatorio por Telegram a la Cap. Liz

Los días **1, 10 y 15 de cada mes**, a las 8:07 a. m., la Cap. Liz recibe por Telegram las evaluaciones a instructores de simulador que **tocan en ese mes** (programadas o sugeridas por la regla de 6/3 meses), con el enlace al cronograma. Las que ya se registraron como realizadas no aparecen. Si en el mes no hay ninguna, el mensaje lo indica.

Lo envía GitHub automáticamente con [.github/workflows/recordatorio-telegram.yml](../../.github/workflows/recordatorio-telegram.yml), a través de un bot oficial de Telegram (gratis).

## Configuración (una sola vez)

### 1. Crear el bot (desde tu Telegram)

1. En Telegram busca **@BotFather**: es el oficial y tiene palomita azul.
2. Mándale `/newbot`.
3. Te pide un nombre, por ejemplo `Recordatorios PRAAT`.
4. Luego te pide un usuario que termine en `bot`, por ejemplo `praat_evaluaciones_bot`.
5. Te responde con un **token** parecido a `1234567890:AAH…`. Ese es el `TELEGRAM_TOKEN`. No lo compartas.

### 2. Quien va a recibir los mensajes le escribe al bot

Abre el enlace que te dio BotFather (`t.me/praat_evaluaciones_bot`) y pulsa **Iniciar**. Para la prueba lo haces tú; después lo hace la Cap. Liz.

### 3. Guardar los datos en GitHub (privados)

En **Settings → Secrets and variables → Actions → New repository secret**:

| Name | Secret |
| --- | --- |
| `TELEGRAM_TOKEN` | El token que dio BotFather |
| `TELEGRAM_CHAT_ID` | El número de chat (ver paso 4) |

### 4. Obtener el número de chat y probar

1. Ve a **Actions → Recordatorio Telegram de evaluaciones → Run workflow**.
   - Si todavía no guardaste `TELEGRAM_CHAT_ID`, la ejecución muestra en su registro los chats que le escribieron al bot, por ejemplo `David (@usuario): 987654321`.
   - Copia ese número al secreto `TELEGRAM_CHAT_ID`.
2. Vuelve a pulsar **Run workflow**. El mensaje llega en segundos. Después se envía solo los días 1, 10 y 15.

Para que le llegue a la Cap. Liz, ella pulsa **Iniciar** en el bot y tú repites el paso 4 para cambiar `TELEGRAM_CHAT_ID` por el número de chat de ella.

Si falla, GitHub manda un correo. «Unauthorized» significa que el token está mal; «chat not found» significa que el número de chat está mal o esa persona no ha pulsado **Iniciar**.

## Qué datos usa

Usa los datos **publicados** en `cronograma-simuladores/datos.js`. Lo que se captura en el cronograma se guarda primero en el navegador. Para que entre en el recordatorio hay que usar **Descargar datos.js** y subirlo a GitHub (ver el README del cronograma).

## Cambiar algo

En el archivo del workflow:

- **Nombre** en el saludo: `DESTINATARIO`.
- **Días y hora**: `cron`. Está en hora UTC: `"7 14 1,10,15 * *"` son las 8:07 a. m. en CDMX los días 1, 10 y 15. Para cambiar los días, edita `1,10,15`.

El texto se arma en [recordatorio.js](recordatorio.js), en la función `mensaje()`.

La fecha del último envío queda en [estado.json](estado.json); no hace falta tocarlo.
