# Producción automática: 2 Shorts 3D al día

Cada video pasa por 4 pasos:

1. **Guion**: Claude (`claude-opus-5-5`) elige el siguiente tema de `produccion/temas.json`. Si la lista está vacía, propone uno nuevo que no repita nada de `produccion/historial.json`. Luego escribe el guion: gancho emocional, datos y pregunta final.
2. **Voz**: ElevenLabs narra con la voz de Orozco y devuelve el tiempo exacto de cada palabra, que se usa para los subtítulos.
3. **Video 3D**: Remotion arma las escenas con el kit (`src/auto/`). Hay 6 entornos (parque, calle, casa, cocina, espacio, noche), 3 personajes (perro, gato, persona) y 5 tipos de escena (gancho, escena, lista, comparación, cierre).
4. **YouTube**: se sube como **privado**. Tú lo revisas en YouTube Studio y lo publicas.

---

## Paso 1. Claves que tienes que crear (una sola vez)

Copia `.env.example` como `.env` y llénalo con lo siguiente. El archivo `.env` es secreto: nunca lo subas ni lo compartas.

### a) Anthropic (guiones): `ANTHROPIC_API_KEY`
1. Entra a <https://platform.claude.com>, crea la cuenta y agrega un método de pago en *Billing*.
2. En *API Keys*, crea una clave y pégala en `.env`.

Cada guion cuesta unos pocos centavos de dólar.

### b) ElevenLabs (voz): `ELEVENLABS_API_KEY`
1. En <https://elevenlabs.io>, ve a tu perfil → *API Keys* → *Create API Key*.
2. Dale permiso de **Text to Speech**.

Cada video gasta unos 700 créditos, unos **42.000 al mes** con 2 videos diarios. Revisa que tu plan alcance.

### c) YouTube (subida): `YT_CLIENT_ID` y `YT_CLIENT_SECRET`
1. Entra a <https://console.cloud.google.com> y crea un proyecto, por ejemplo "Shorts automáticos".
2. En *APIs y servicios* → *Biblioteca*, activa **YouTube Data API v3**.
3. En *Pantalla de consentimiento de OAuth*:
   - Elige tipo **Externo**.
   - Llena el nombre de la app y tu correo.
   - En *Usuarios de prueba*, agrega el correo de la cuenta de tu canal.
4. En *Credenciales* → *Crear credenciales* → **ID de cliente de OAuth**:
   - Tipo: **App de escritorio**.
   - Copia el ID y el secreto en `.env`.
5. En la terminal, dentro de `olfato-perro`, ejecuta:
   ```powershell
   npm run autorizar-youtube
   ```
   Abre el enlace que aparece, entra con la cuenta del canal y acepta. El token queda guardado solo en `.env`.

**Importante:** mientras la app esté en modo "Prueba", Google vence el token cada 7 días y hay que repetir el comando del punto 5. Para que no venza, en la pantalla de consentimiento pulsa **Publicar app**. No necesitas pasar la verificación de Google para usarla tú.

**Límite de YouTube:** los videos que sube una app que Google no ha auditado quedan **privados**. Eso calza con revisar antes de publicar.

---

## Paso 2. Probar en tu PC

```powershell
npm run producir -- --solo-guion
```
Solo escribe un guion en `produccion/videos/...`. Sirve para revisar el tono.

```powershell
npm run producir -- --sin-subir
```
Produce el video completo sin subirlo.

```powershell
npm run producir
```
Hace todo, incluida la subida como privado.

---

## Paso 3. Pasarlo a la nube (GitHub Actions)

1. Crea una cuenta en <https://github.com> y un **repositorio privado**.
2. Sube este proyecto. Claude puede hacerlo por ti cuando Git esté instalado.
3. En el repositorio, ve a *Settings* → *Secrets and variables* → *Actions* → *New repository secret*, y crea estos 5 secretos con los valores de tu `.env`:
   - `ANTHROPIC_API_KEY`
   - `ELEVENLABS_API_KEY`
   - `YT_CLIENT_ID`
   - `YT_CLIENT_SECRET`
   - `YT_REFRESH_TOKEN`
4. Listo. El flujo `.github/workflows/producir.yml` corre todos los días a las **6:00 a. m.** y a las **4:00 p. m.** (hora de Colombia).
   - Para correrlo a mano: pestaña *Actions* → *Producir video diario* → *Run workflow*. Ahí también puedes escribir un tema.
   - El video queda además como artefacto descargable durante 7 días.

---

## Tu rutina diaria (2 minutos)

Cada video se sube **programado**: el de la mañana sale a las **12:00 p. m.** y el de la tarde a las **7:00 p. m.** (hora de Colombia).

1. YouTube Studio → *Contenido*: verás los videos nuevos como **Programados**.
2. Míralos antes de su hora. Si están bien, no hagas nada: se publican solos.
3. Si uno tiene un error o un dato dudoso, bórralo antes de que salga.

## Ajustes

- **Temas:** edita `produccion/temas.json`. Se usan en orden.
- **Voz:** cambia `voiceId` en `produccion/config.json`.
- **Hora en que se publican:** cambia `horas` dentro de `publicacion` en `produccion/config.json`. Para volver a dejarlos privados sin programar, pon `"programar": false`.
- **Hora en que se hacen:** cambia las líneas `cron` del archivo del flujo (están en hora UTC; Colombia = UTC−5). Deja al menos 2 horas antes de la publicación para revisarlos.
- **Estilo del guion:** está en el texto `SISTEMA` de `scripts/guion.ts`.
