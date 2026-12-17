// Encuesta de palabras. Sin dependencias ni build.
(function () {
  "use strict";

  const DATOS = PREGUNTAS;
  const Q = DATOS.preguntas;
  const N = Q.length;
  const AYUDA = {
    acciones: "Se lo avisás a Cheqo con un botón. ¿Qué tendría que decir?",
    estados: "¿Cómo dirías que está ese cheque?",
    datos: "¿Cómo lo llamás vos?",
    lugares: "¿Qué nombre le pondrías en el menú?"
  };
  const CLAVE = "palabras-cheqo:v1";
  const TIMEOUT_MS = (typeof CONFIG !== "undefined" && CONFIG.timeoutMs) || 12000;
  const ENDPOINT = (typeof CONFIG !== "undefined" && CONFIG.endpoint) || "";

  // ---------- Estado guardado en el celular ----------
  function azar32() {
    const a = new Uint32Array(1);
    (window.crypto || window.msCrypto).getRandomValues(a);
    return a[0];
  }
  function nuevoId() {
    const b = new Uint8Array(16);
    (window.crypto || window.msCrypto).getRandomValues(b);
    return Array.prototype.map.call(b, (x) => ("0" + x.toString(16)).slice(-2)).join("");
  }
  function estadoNuevo() {
    return {
      v: 1, sid: nuevoId(), seed: azar32(), rev: 0, confirmed: 0,
      step: "inicio", max: 0, name: "", role: "", manejan: "",
      answers: {}, comment: "", finished: false
    };
  }
  let memoria = null; // por si el navegador no deja usar localStorage
  function leer() {
    try {
      const t = window.localStorage.getItem(CLAVE);
      if (t) {
        const s = JSON.parse(t);
        if (s && s.v === 1 && typeof s.sid === "string" && s.answers && typeof s.answers === "object") return s;
      }
    } catch (e) { /* sigue con uno nuevo */ }
    return memoria;
  }
  function guardar() {
    memoria = S;
    try { window.localStorage.setItem(CLAVE, JSON.stringify(S)); } catch (e) { /* queda en memoria */ }
  }
  let S = leer() || estadoNuevo();
  guardar();

  // Cada cambio de datos sube la revisión; el servidor ignora revisiones más viejas.
  function cambio(delay) {
    S.rev += 1;
    guardar();
    programar(delay == null ? 400 : delay);
    avisarEstado();
  }

  // ---------- Envío a la planilla ----------
  const envio = { timer: null, enCurso: false, fallas: 0 };

  function programar(ms) {
    if (!ENDPOINT) return;
    clearTimeout(envio.timer);
    envio.timer = setTimeout(enviar, ms);
  }
  function cuerpo() {
    return JSON.stringify({
      sid: S.sid, rev: S.rev, role: S.role, manejan: S.manejan, name: S.name,
      answers: S.answers, comment: S.comment, finished: !!S.finished
    });
  }
  async function enviar() {
    if (!ENDPOINT || envio.enCurso || S.rev <= S.confirmed) { avisarEstado(); return; }
    envio.enCurso = true;
    const rev = S.rev;
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const corte = setTimeout(() => ctrl && ctrl.abort(), TIMEOUT_MS);
    avisarEstado();
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: cuerpo(),
        redirect: "follow",
        signal: ctrl ? ctrl.signal : undefined
      });
      const j = await res.json();
      if (!j || j.ok !== true) throw new Error("rechazado");
      S.confirmed = Math.max(S.confirmed, rev);
      guardar();
      envio.fallas = 0;
    } catch (e) {
      envio.fallas += 1;
    } finally {
      clearTimeout(corte);
      envio.enCurso = false;
    }
    if (S.rev > S.confirmed) programar(envio.fallas ? Math.min(60000, 2000 * Math.pow(2, envio.fallas - 1)) : 0);
    avisarEstado();
  }
  function estadoEnvio() {
    if (!ENDPOINT) return "apagado";
    if (S.confirmed >= S.rev) return "guardado";
    return envio.fallas > 0 ? "fallo" : "enviando";
  }
  function reintentarYa() {
    if (ENDPOINT && S.rev > S.confirmed && !envio.enCurso) programar(0);
  }
  window.addEventListener("online", reintentarYa);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) reintentarYa(); });

  let escuchaEstado = null;
  function avisarEstado() { if (escuchaEstado) escuchaEstado(); }

  // ---------- Mezcla estable por persona ----------
  function hash(txt) {
    let h = 2166136261;
    for (let i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function mulberry(a) {
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function opcionesMezcladas(q) {
    const azar = mulberry((S.seed ^ hash(q.id)) >>> 0);
    const lista = q.opciones.slice();
    for (let i = lista.length - 1; i > 0; i--) {
      const j = Math.floor(azar() * (i + 1));
      const t = lista[i]; lista[i] = lista[j]; lista[j] = t;
    }
    return lista;
  }

  // ---------- Pequeños ayudantes de DOM ----------
  function el(tag, props, hijos) {
    const e = document.createElement(tag);
    if (props) for (const k in props) {
      const v = props[k];
      if (v === false || v == null) continue;
      if (k === "class") e.className = v;
      else if (k === "text") e.textContent = v;
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : v);
    }
    (hijos || []).forEach((h) => { if (h) e.appendChild(typeof h === "string" ? document.createTextNode(h) : h); });
    return e;
  }
  const ICONOS = {
    atras: ["m12 19-7-7 7-7", "M19 12H5"],
    tilde: ["M20 6 9 17l-5-5"],
    info: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z", "M12 16v-4", "M12 8h.01"],
    atencion: ["m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3", "M12 9v4", "M12 17h.01"],
    problema: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z", "M12 8v4", "M12 16h.01"]
  };
  function icono(nombre) {
    const ns = "http://www.w3.org/2000/svg";
    const s = document.createElementNS(ns, "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("class", "ic");
    s.setAttribute("aria-hidden", "true");
    ICONOS[nombre].forEach((d) => { const p = document.createElementNS(ns, "path"); p.setAttribute("d", d); s.appendChild(p); });
    return s;
  }
  function alerta(tono, texto, extra) {
    const ic = { hecho: "tilde", info: "info", atencion: "atencion", problema: "problema" }[tono];
    return el("div", { class: "alerta alerta-" + tono }, [icono(ic), el("div", null, [el("p", { text: texto }), extra])]);
  }
  function opcion(nombre, valor, texto, marcada, onchange) {
    const input = el("input", { type: "radio", name: nombre, value: valor, onchange: onchange });
    if (marcada) input.checked = true;
    return el("label", { class: "opt" }, [input, el("span", { class: "opt-t", "data-t": texto, text: texto })]);
  }

  // ---------- Navegación ----------
  const main = document.getElementById("principal");
  const barraProg = document.getElementById("prog");
  const textoProg = document.getElementById("progreso-texto");
  const anuncio = document.getElementById("anuncio");
  let volverAlFin = false;

  function contestadas() { return Q.filter((q) => respuestaValida(q.id)).length; }
  function respuestaValida(id) {
    const r = S.answers[id];
    if (!r) return false;
    return r.o === "otra" ? !!(r.t && r.t.trim()) : true;
  }
  function permitido(paso) {
    if (paso === "inicio") return true;
    if (!S.role) return false;
    if (paso === "fin") return contestadas() === N;
    if (typeof paso === "number") {
      if (paso < 1 || paso > N) return false;
      // se puede ir a cualquier pregunta ya vista o a la siguiente sin responder
      for (let i = 0; i < paso - 1; i++) if (!respuestaValida(Q[i].id)) return false;
      return true;
    }
    return false;
  }
  function pasoDeHash() {
    const h = location.hash.replace(/^#/, "");
    if (h === "inicio" || h === "fin") return h;
    const n = parseInt(h, 10);
    return n >= 1 && n <= N && String(n) === h ? n : null;
  }
  function hashDe(paso) { return "#" + paso; }

  function ir(paso, opciones) {
    if (!permitido(paso)) paso = permitido(S.step) ? S.step : "inicio";
    S.step = paso;
    guardar();
    const nuevo = hashDe(paso);
    if (location.hash !== nuevo) {
      if (opciones && opciones.reemplazar) history.replaceState(null, "", nuevo);
      else history.pushState(null, "", nuevo);
    }
    dibujar(paso, opciones && opciones.aviso);
  }
  window.addEventListener("popstate", () => {
    const p = pasoDeHash();
    dibujar(p != null && permitido(p) ? (S.step = p, guardar(), p) : S.step);
  });

  function dibujar(paso, aviso) {
    escuchaEstado = null;
    main.textContent = "";
    barraProg.hidden = typeof paso !== "number";
    textoProg.textContent = typeof paso === "number" ? paso + " de " + N : "";
    if (typeof paso === "number") {
      barraProg.firstElementChild.style.width = ((paso - 1) / N) * 100 + "%";
      dibujarPregunta(Q[paso - 1], paso, aviso);
    } else if (paso === "fin") dibujarFin();
    else dibujarInicio(aviso);
    const t = main.querySelector("h1");
    if (t) { t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); }
    window.scrollTo(0, 0);
    anuncio.textContent = typeof paso === "number" ? "Pregunta " + paso + " de " + N : "";
  }

  // ---------- Bienvenida ----------
  function dibujarInicio(aviso) {
    const errRol = el("p", { class: "error", id: "err-rol", hidden: true, role: "alert" }, [icono("problema"), "Elegí una opción para seguir."]);
    const grupoRol = el("div", { role: "radiogroup", "aria-labelledby": "t-rol", class: "opciones" });
    DATOS.roles.forEach((r) => grupoRol.appendChild(opcion("rol", r.id, r.texto, S.role === r.id, () => {
      S.role = r.id; errRol.hidden = true; cambio();
    })));
    const grupoMan = el("div", { role: "radiogroup", "aria-labelledby": "t-man", class: "opciones" });
    DATOS.manejan.forEach((m) => grupoMan.appendChild(opcion("manejan", m.id, m.texto, S.manejan === m.id, () => {
      S.manejan = m.id; cambio();
    })));
    const nombre = el("input", {
      id: "nombre", type: "text", maxlength: "60", autocomplete: "name", value: S.name,
      oninput: (e) => { S.name = e.target.value.slice(0, 60); cambio(800); }
    });
    const hayProgreso = contestadas() > 0;
    const form = el("form", { class: "pantalla", novalidate: true, onsubmit: (e) => {
      e.preventDefault();
      if (!S.role) { errRol.hidden = false; grupoRol.querySelector("input").focus(); return; }
      const sig = hayProgreso ? Math.min(N, contestadas() + 1) : 1;
      ir(contestadas() === N ? "fin" : sig);
    } }, [
      el("h1", { class: "titulo", text: "Palabras de Cheqo" }),
      aviso ? alerta("info", aviso) : null,
      el("p", { text: "Cheqo es una aplicación para llevar el control de los cheques de un negocio. Estamos eligiendo las palabras que usa, y queremos que sean las que usás vos." }),
      el("p", { text: "Son " + N + " preguntas cortas. No hay respuestas correctas ni incorrectas: elegí la palabra que usarías vos." }),
      el("section", { class: "caja", "aria-labelledby": "t-guardamos" }, [
        el("h2", { id: "t-guardamos", class: "seccion", text: "Qué guardamos" }),
        el("p", { text: "Las palabras que elijas o escribas, el comentario que dejes al final, tu rol, quién maneja los cheques y tu nombre si lo escribís. No te pedimos CUIT, teléfono, mail ni datos de tus cheques." }),
        el("p", { text: "Si cerrás la página, podés volver y seguir donde estabas, en este mismo celular." })
      ]),
      el("div", { class: "campo" }, [
        el("label", { for: "nombre", text: "Tu nombre (si querés)" }),
        nombre
      ]),
      el("div", { class: "campo" }, [
        el("p", { id: "t-rol", class: "etiqueta", text: "¿Qué hacés en la empresa?" }),
        grupoRol, errRol
      ]),
      el("div", { class: "campo" }, [
        el("p", { id: "t-man", class: "etiqueta", text: "¿Quién maneja los cheques en tu empresa? (si querés contarnos)" }),
        grupoMan
      ]),
      el("div", { class: "acciones acciones-fin" }, [
        el("button", { type: "submit", class: "btn btn-pri", text: hayProgreso ? "Seguir donde lo dejé" : "Empezar" })
      ])
    ]);
    main.appendChild(form);
  }

  // ---------- Una pregunta ----------
  function dibujarPregunta(q, n, aviso) {
    const previa = S.answers[q.id] || null;
    const campoOtra = el("input", {
      id: "otra", type: "text", maxlength: "60", autocomplete: "off", value: previa && previa.o === "otra" ? previa.t : "",
      "aria-describedby": "ayuda-otra",
      oninput: (e) => {
        S.answers[q.id] = { o: "otra", t: e.target.value.slice(0, 60) };
        cambio(800); refrescar();
      }
    });
    const cajaOtra = el("div", { class: "campo-otra", id: "caja-otra" }, [
      el("label", { for: "otra", text: "¿Qué palabra usarías?" }),
      campoOtra,
      el("p", { id: "ayuda-otra", class: "chico", text: "Escribila como querrías leerla en la pantalla." })
    ]);
    const siguiente = el("button", { type: "submit", class: "btn btn-pri", text: n === N ? "Ver mi resumen" : "Siguiente" });
    if (volverAlFin) siguiente.textContent = "Volver al resumen";

    function refrescar() {
      const r = S.answers[q.id];
      cajaOtra.hidden = !(r && r.o === "otra");
      siguiente.disabled = !respuestaValida(q.id);
    }
    function elegir(o) {
      return function () {
        S.answers[q.id] = o === "otra" ? { o: "otra", t: campoOtra.value.slice(0, 60) } : { o: o, t: "" };
        cambio(300);
        refrescar();
        if (o === "otra") campoOtra.focus();
      };
    }
    const sel = previa ? previa.o : null;
    const grupo = el("div", { role: "radiogroup", "aria-labelledby": "situacion", class: "opciones" });
    opcionesMezcladas(q).forEach((o) => grupo.appendChild(opcion("r", o.id, o.texto, sel === o.id, elegir(o.id))));
    const otra = opcion("r", "otra", "Uso otra palabra", sel === "otra", elegir("otra"));
    otra.classList.add("aparte");
    grupo.appendChild(otra);
    grupo.appendChild(cajaOtra);
    grupo.appendChild(opcion("r", "nose", "No sé", sel === "nose", elegir("nose")));

    const form = el("form", { class: "pantalla", novalidate: true, onsubmit: (e) => {
      e.preventDefault();
      if (!respuestaValida(q.id)) return;
      if (n > S.max) { S.max = n; guardar(); }
      if (volverAlFin) { volverAlFin = false; ir("fin"); }
      else ir(n === N ? "fin" : n + 1);
    } }, [
      el("h1", { id: "situacion", class: "situacion", text: q.situacion }),
      el("p", { class: "ayuda", text: AYUDA[q.grupo] }),
      grupo,
      el("div", { class: "acciones" }, [
        el("button", { type: "button", class: "btn btn-sec", onclick: () => ir(n === 1 ? "inicio" : n - 1) }, [icono("atras"), "Atrás"]),
        siguiente
      ])
    ]);
    if (aviso) main.appendChild(el("div", { class: "pantalla pantalla-aviso" }, [alerta("info", aviso)]));
    main.appendChild(form);
    refrescar();
  }

  // ---------- Final ----------
  function palabraElegida(q) {
    const r = S.answers[q.id];
    if (!r) return "Sin responder";
    if (r.o === "otra") return "Otra: " + r.t;
    if (r.o === "nose") return "No sé";
    const op = q.opciones.find((o) => o.id === r.o);
    return op ? op.texto : "";
  }

  function dibujarFin() {
    if (!S.finished) { S.finished = true; cambio(0); }
    const estado = el("div", { id: "estado", role: "status" });
    const enlace = el("a", { class: "btn btn-pri", id: "wa", target: "_blank", rel: "noopener" });
    function pintarEnlace() {
      enlace.textContent = "";
      enlace.appendChild(document.createTextNode("Enviar por WhatsApp"));
      enlace.href = armarEnlaceWhatsApp(S, DATOS);
    }
    function pintarEstado() {
      estado.textContent = "";
      const e = estadoEnvio();
      if (e === "guardado") estado.appendChild(alerta("hecho", "Tus respuestas llegaron y quedaron guardadas. Gracias."));
      else if (e === "enviando") estado.appendChild(alerta("info", "Estamos guardando tus respuestas…"));
      else if (e === "fallo") estado.appendChild(alerta("atencion", "Todavía no pudimos guardar tus respuestas. Seguimos intentando. Para que no se pierdan, mandalas también por WhatsApp."));
      else estado.appendChild(alerta("atencion", "Tus respuestas están en este celular, pero no se enviaron. Para que lleguen, mandalas por WhatsApp."));
    }
    escuchaEstado = pintarEstado;

    const lista = el("ol", { class: "resumen" });
    Q.forEach((q, i) => {
      lista.appendChild(el("li", null, [
        el("span", { class: "res-n", text: String(i + 1) }),
        el("span", { class: "res-t" }, [el("span", { class: "chico", text: q.corto }), el("strong", { text: palabraElegida(q) })]),
        el("button", {
          type: "button", class: "enlace", "aria-label": "Cambiar la respuesta " + (i + 1) + ": " + q.corto,
          onclick: () => { volverAlFin = true; ir(i + 1); }
        }, ["Cambiar"])
      ]));
    });

    const comentario = el("textarea", {
      id: "comentario", rows: "4", maxlength: "500",
      oninput: (e) => { S.comment = e.target.value.slice(0, 500); cambio(800); pintarEnlace(); }
    });
    comentario.value = S.comment;

    const borrar = el("div", { class: "reiniciar" });
    function pintarBorrar(confirmando) {
      borrar.textContent = "";
      if (!confirmando) borrar.appendChild(el("button", { type: "button", class: "enlace", onclick: () => pintarBorrar(true) }, ["Empezar de nuevo"]));
      else {
        borrar.appendChild(el("p", { text: "Se borran tus respuestas de este celular y empezás de cero. Lo que ya enviaste queda guardado." }));
        borrar.appendChild(el("div", { class: "acciones" }, [
          el("button", { type: "button", class: "btn btn-sec", onclick: () => pintarBorrar(false) }, ["No, me quedo"]),
          el("button", { type: "button", class: "btn btn-sec", onclick: () => {
            S = estadoNuevo(); guardar(); volverAlFin = false; ir("inicio", { reemplazar: true });
          } }, ["Sí, empezar de nuevo"])
        ]));
      }
    }
    pintarBorrar(false);

    main.appendChild(el("div", { class: "pantalla" }, [
      el("h1", { class: "titulo", text: "Listo, terminaste" }),
      el("p", { text: "Gracias por tu tiempo. Revisá tus respuestas, y si querés cambiar alguna, tocá «Cambiar»." }),
      estado,
      el("h2", { class: "seccion", text: "Tus respuestas" }),
      lista,
      el("div", { class: "campo" }, [
        el("label", { for: "comentario", text: "¿Algo más que quieras contarnos? (si querés)" }),
        comentario
      ]),
      el("div", { class: "envio" }, [
        enlace,
        el("p", { class: "chico", text: "Se abre WhatsApp con tus respuestas ya escritas. Elegí el chat de la persona que te mandó este link y tocá enviar." })
      ]),
      borrar
    ]));
    pintarEnlace();
    pintarEstado();
    if (ENDPOINT && S.rev > S.confirmed) programar(0);
  }

  // ---------- Arranque ----------
  const hashInicial = pasoDeHash();
  let paso = S.step;
  if (hashInicial != null && permitido(hashInicial)) paso = hashInicial;
  if (!permitido(paso)) paso = "inicio";
  const retomado = paso !== "inicio" && contestadas() > 0;
  S.step = paso; guardar();
  history.replaceState(null, "", hashDe(paso));
  dibujar(paso, retomado ? "Seguimos donde lo dejaste." : null);
  if (ENDPOINT && S.rev > S.confirmed) programar(500);
})();
