// Arma el texto que se manda por WhatsApp. Corto a propósito: un renglón por pregunta.
const MENSAJE_LIMITES = { nombre: 30, palabra: 22, comentario: 120, total: 1000 };

function recortar(texto, max) {
  const t = String(texto || "").replace(/\s+/g, " ").trim();
  return t.length > max ? t.slice(0, max - 1).trimEnd() + "…" : t;
}

function armarMensaje(estado, datos) {
  const L = MENSAJE_LIMITES;
  const lineas = ["Palabras de Cheqo"];
  const rol = datos.roles.find((r) => r.id === estado.role);
  if (rol) lineas.push("Soy: " + rol.corto);
  const nombre = recortar(estado.name, L.nombre);
  if (nombre) lineas.push("Nombre: " + nombre);
  datos.preguntas.forEach((q, i) => {
    const r = (estado.answers || {})[q.id];
    let palabra = "-";
    if (r) {
      if (r.o === "otra") palabra = "Otra: " + (recortar(r.t, L.palabra) || "-");
      else if (r.o === "nose") palabra = "No sé";
      else {
        const op = q.opciones.find((o) => o.id === r.o);
        if (op) palabra = op.texto;
      }
    }
    lineas.push(i + 1 + " " + palabra);
  });
  const comentario = recortar(estado.comment, L.comentario);
  if (comentario) lineas.push("Comentario: " + comentario);
  return lineas.join("\n");
}

function armarEnlaceWhatsApp(estado, datos) {
  // Sin número a propósito: la persona elige el chat.
  return "https://wa.me/?text=" + encodeURIComponent(armarMensaje(estado, datos));
}

if (typeof module !== "undefined") module.exports = { armarMensaje, armarEnlaceWhatsApp, MENSAJE_LIMITES };
