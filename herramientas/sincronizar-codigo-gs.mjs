// Copia las preguntas de preguntas.js a la tabla de apps-script/Code.gs.
// Uso (desde la carpeta del proyecto): node herramientas/sincronizar-codigo-gs.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const datos = createRequire(import.meta.url)(join(raiz, "preguntas.js"));

const tabla = { roles: {}, manejan: {}, orden: [], preguntas: {} };
datos.roles.forEach((r) => (tabla.roles[r.id] = r.texto));
datos.manejan.forEach((m) => (tabla.manejan[m.id] = m.texto));
datos.preguntas.forEach((q) => {
  tabla.orden.push(q.id);
  tabla.preguntas[q.id] = { corto: q.corto, situacion: q.situacion, opciones: Object.fromEntries(q.opciones.map((o) => [o.id, o.texto])) };
});

const ruta = join(raiz, "apps-script", "Code.gs");
const codigo = readFileSync(ruta, "utf8");
const nuevo = codigo.replace(
  /\/\/ BEGIN TABLA[\s\S]*?\/\/ END TABLA/,
  "// BEGIN TABLA\nconst TABLA = " + JSON.stringify(tabla, null, 2) + ";\n// END TABLA"
);
writeFileSync(ruta, nuevo);
console.log("Code.gs actualizado: " + tabla.orden.length + " preguntas.");
