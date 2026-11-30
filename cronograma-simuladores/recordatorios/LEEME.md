# Recordatorio por WhatsApp a la Cap. Liz

Cada 8 días le llega a la Cap. Liz un WhatsApp con las evaluaciones a instructores de simulador:

- **Vencidas**: fecha pasada sin resultado registrado.
- **Este mes**.
- **Próximas**: dentro de los días de aviso del cronograma (45).
- **Sin fecha programada**.
- El enlace al cronograma.

Lo envía GitHub automáticamente con [.github/workflows/recordatorio-whatsapp.yml](../../.github/workflows/recordatorio-whatsapp.yml). El programa corre todos los días a las 8:07 a. m. y solo envía si ya pasaron 8 días desde el último envío. Para el envío usa CallMeBot, un servicio gratuito.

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
2. En unos segundos le llega el mensaje. Ese envío cuenta como el primero: el siguiente sale 8 días después.
3. Si falla, GitHub manda un correo. Abre la ejecución para ver el motivo. Por ejemplo, «APIKey is invalid» significa que la clave o el teléfono no coinciden con los que se registraron en CallMeBot.

## Qué datos usa

Usa los datos **publicados** en `cronograma-simuladores/datos.js`. Lo que se captura en el cronograma se guarda primero en el navegador. Para que entre en el recordatorio hay que usar **Descargar datos.js** y subirlo a GitHub (ver el README del cronograma).

## Cambiar algo

En el archivo del workflow:

- **Nombre** en el saludo: `DESTINATARIO`.
- **Cada cuántos días** se envía: `CADA_DIAS`.
- **Hora**: `cron`. Está en hora UTC: `7 14` son las 8:07 a. m. en CDMX.

El texto del mensaje se arma en [recordatorio.js](recordatorio.js), en la función `mensaje()`.

La fecha del último envío queda en [estado.json](estado.json); no hace falta tocarlo.
