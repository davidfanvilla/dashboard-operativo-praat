# Recordatorio por WhatsApp a la Cap. Liz

Los días **1, 10 y 15 de cada mes**, a las 8:07 a. m., le llega a la Cap. Liz un WhatsApp con las evaluaciones a instructores de simulador que **tocan en ese mes** (programadas o sugeridas por la regla de 6/3 meses), con el enlace al cronograma. Las que ya se registraron como realizadas no aparecen. Si en el mes no hay ninguna, el mensaje lo indica.

Lo envía GitHub automáticamente con [.github/workflows/recordatorio-whatsapp.yml](../../.github/workflows/recordatorio-whatsapp.yml). Para el envío usa CallMeBot, un servicio gratuito.

## Configuración (una sola vez)

### 1. La Cap. Liz activa CallMeBot en su teléfono

1. Abre <https://www.callmebot.com/blog/free-api-whatsapp-messages/> y guarda en sus contactos el número que indica la página.
2. Le manda por WhatsApp a ese contacto el mensaje exacto: `I allow callmebot to send me messages`
3. Recibe la respuesta «API Activated for your phone number. Your APIKEY is …». Ese número es la **APIKEY**. Si no llega en 2 minutos, hay que intentarlo otra vez al día siguiente.

### 2. Guardar la clave y el teléfono en GitHub (privados, no quedan visibles)

En el repositorio: **Settings → Secrets and variables → Actions → New repository secret**. Crea dos secretos:

| Nombre | Valor |
| --- | --- |
| `CALLMEBOT_APIKEY` | La APIKEY que recibió la Cap. Liz |
| `WHATSAPP_TELEFONO` | Su número con código de país, por ejemplo `+525512345678` |

### 3. Probar

1. **Actions → Recordatorio WhatsApp de evaluaciones → Run workflow → Run workflow**.
2. En unos segundos le llega el mensaje. Después se envía solo los días 1, 10 y 15.
3. Si falla, GitHub manda un correo. Abre la ejecución para ver el motivo. Por ejemplo, «APIKey is invalid» significa que la clave o el teléfono no coinciden con los que se registraron en CallMeBot.

## Qué datos usa

Usa los datos **publicados** en `cronograma-simuladores/datos.js`. Lo que se captura en el cronograma se guarda primero en el navegador. Para que entre en el recordatorio hay que usar **Descargar datos.js** y subirlo a GitHub (ver el README del cronograma).

## Cambiar algo

En el archivo del workflow:

- **Nombre** en el saludo: `DESTINATARIO`.
- **Días y hora**: `cron`. Está en hora UTC: `"7 14 1,10,15 * *"` son las 8:07 a. m. en CDMX los días 1, 10 y 15. Para cambiar los días, edita `1,10,15`.

El texto del mensaje se arma en [recordatorio.js](recordatorio.js), en la función `mensaje()`.

La fecha del último envío queda en [estado.json](estado.json); no hace falta tocarlo.
