// Paso único: convierte un token temporal de Facebook en el token PERMANENTE de tu página.
// Antes, en .env: FB_APP_ID, FB_APP_SECRET y FB_USER_TOKEN (el temporal del Explorador de la API Graph).
// Uso: npm run autorizar-facebook            (si tienes varias páginas: -- "Nombre de la página")
import { readFile, writeFile } from "node:fs/promises";

const VERSION = process.env.FB_GRAPH_VERSION ?? "v24.0";
const GRAPH = `https://graph.facebook.com/${VERSION}`;

async function obtener(url: string) {
  const r = await fetch(url);
  const datos = (await r.json()) as Record<string, unknown> & { error?: { message?: string } };
  if (!r.ok || datos.error) throw new Error(datos.error?.message ?? `Facebook respondió ${r.status}`);
  return datos;
}

async function main() {
  const { FB_APP_ID: app, FB_APP_SECRET: secreto, FB_USER_TOKEN: temporal } = process.env;
  if (!app || !secreto || !temporal) throw new Error("Faltan FB_APP_ID, FB_APP_SECRET o FB_USER_TOKEN en .env.");

  // 1. Token de usuario de larga duración
  const largo = await obtener(
    `${GRAPH}/oauth/access_token?grant_type=fb_exchange_token&client_id=${app}&client_secret=${secreto}&fb_exchange_token=${temporal}`,
  );
  // 2. Las páginas que administras: su token derivado de uno largo no vence
  const cuentas = await obtener(`${GRAPH}/me/accounts?fields=id,name,access_token&access_token=${largo.access_token}`);
  const paginas = cuentas.data as { id: string; name: string; access_token: string }[];
  if (!paginas?.length) throw new Error("No encontré páginas. Revisa que diste permiso sobre tu página.");
  const nombre = process.argv[2];
  const pagina = nombre ? paginas.find((p) => p.name === nombre) : paginas.length === 1 ? paginas[0] : null;
  if (!pagina) {
    console.log("Tienes varias páginas. Vuelve a ejecutar con el nombre exacto de una:");
    for (const p of paginas) console.log(`  - ${p.name}`);
    return;
  }

  // 3. Guardar en .env (y quitar el token temporal, que ya no sirve)
  const env = (await readFile(".env", "utf8"))
    .split(/\r?\n/)
    .filter((l) => !/^(FB_USER_TOKEN|FB_PAGE_ID|FB_PAGE_TOKEN)=/.test(l) && l.trim() !== "");
  env.push(`FB_PAGE_ID=${pagina.id}`, `FB_PAGE_TOKEN=${pagina.access_token}`);
  await writeFile(".env", env.join("\n") + "\n");
  console.log(`Listo: guardé el token permanente de la página "${pagina.name}" en .env.`);
}

main().catch((e) => {
  console.error(`ERROR: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
});
