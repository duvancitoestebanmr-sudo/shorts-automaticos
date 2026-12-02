// Paso único: autoriza a la app a subir videos a tu canal y muestra el YT_REFRESH_TOKEN.
// Uso: npm run autorizar-youtube   (con YT_CLIENT_ID y YT_CLIENT_SECRET en .env)
import { appendFile } from "node:fs/promises";
import http from "node:http";
import { clienteOAuth } from "./youtube";

const auth = clienteOAuth();
const url = auth.generateAuthUrl({
  access_type: "offline",
  prompt: "consent",
  scope: ["https://www.googleapis.com/auth/youtube.upload"],
});

console.log("\n1. Abre este enlace en tu navegador e inicia sesión con la cuenta de tu canal:\n");
console.log(url);
console.log("\n2. Acepta los permisos. Esta ventana esperará la respuesta...\n");

const servidor = http.createServer(async (req, res) => {
  const u = new URL(req.url ?? "/", "http://localhost:53682");
  if (u.pathname !== "/callback") return void res.end();
  const codigo = u.searchParams.get("code");
  if (!codigo) {
    res.end("No llegó el código de autorización.");
    return;
  }
  const { tokens } = await auth.getToken(codigo);
  res.end("Listo. Ya puedes cerrar esta pestaña y volver a la terminal.");
  servidor.close();
  if (!tokens.refresh_token) {
    console.log("Google no devolvió un refresh token. Quita el acceso de la app en tu cuenta de Google y repite.");
    return;
  }
  // Se guarda directo en .env para que no quede a la vista en la terminal
  await appendFile(".env", `\nYT_REFRESH_TOKEN=${tokens.refresh_token}\n`);
  console.log("3. Listo: guardé YT_REFRESH_TOKEN en tu archivo .env.");
  console.log("   Cuando configuremos GitHub, cópialo de ahí como secreto del repositorio.\n");
});
servidor.listen(53682);
