/**
 * Palabras de Cheqo: recibe las respuestas de la encuesta y las guarda en esta planilla.
 *
 * - doPost: valida, y guarda UNA fila por sesión en la hoja "Respuestas".
 * - doGet: solo dice que funciona. Nunca devuelve respuestas guardadas.
 * - reconstruirResumen: arma la hoja "Resumen" (menú "Palabras de Cheqo" de la planilla).
 *
 * La tabla de preguntas se genera desde preguntas.js: no la edites a mano
 * (node herramientas/sincronizar-codigo-gs.mjs).
 */

// BEGIN TABLA
const TABLA = {
  "roles": {
    "dueno": "Dueño o dueña",
    "admin": "Administrativo o contador",
    "otro": "Otro"
  },
  "manejan": {
    "yo": "Yo",
    "equipo": "Una persona de mi equipo",
    "estudio": "Mi contador o estudio contable",
    "varios": "Entre varias personas"
  },
  "orden": [
    "q01",
    "q02",
    "q03",
    "q04",
    "q05",
    "q06",
    "q07",
    "q08",
    "q09",
    "q10",
    "q11",
    "q12",
    "q13",
    "q14",
    "q15",
    "q16",
    "q17",
    "q18",
    "q19",
    "q20",
    "q21"
  ],
  "preguntas": {
    "q01": {
      "corto": "Llevar al banco",
      "situacion": "Llevaste al banco un cheque que te dieron.",
      "opciones": {
        "a": "Depositar",
        "b": "Marcar depositado",
        "c": "Ya lo deposité"
      }
    },
    "q02": {
      "corto": "Sacó la plata de tu cuenta",
      "situacion": "El banco ya sacó de tu cuenta la plata de un cheque tuyo.",
      "opciones": {
        "a": "Confirmar débito",
        "b": "Marcar debitado",
        "c": "Ya se debitó"
      }
    },
    "q03": {
      "corto": "Entró la plata",
      "situacion": "La plata de un cheque que te dieron ya entró en tu cuenta.",
      "opciones": {
        "a": "Confirmar acreditación",
        "b": "Marcar acreditado",
        "c": "Ya se acreditó",
        "d": "Ya lo cobré"
      }
    },
    "q04": {
      "corto": "Falta de fondos",
      "situacion": "El banco devolvió un cheque por falta de fondos.",
      "opciones": {
        "a": "Registrar rechazo",
        "b": "Marcar rechazado",
        "c": "Vino rebotado"
      }
    },
    "q05": {
      "corto": "Cheque tuyo ya firmado",
      "situacion": "Tenías anotado un cheque tuyo para pagar, y ya lo firmaste.",
      "opciones": {
        "a": "Emitir",
        "b": "Registrar",
        "c": "Ya lo hice",
        "d": "Ya lo entregué"
      }
    },
    "q06": {
      "corto": "Pagar con lo que te dieron",
      "situacion": "Le debés plata a un proveedor y, en lugar de plata, le pasás lo que te dio un cliente a vos.",
      "opciones": {
        "a": "Endosar",
        "b": "Pagar con este cheque",
        "c": "Entregar a otro",
        "d": "Transferir"
      }
    },
    "q07": {
      "corto": "Adelantar la plata",
      "situacion": "Tenés un cheque con fecha más adelante. Alguien te da la plata hoy, pero menos de lo que dice el cheque.",
      "opciones": {
        "a": "Vender",
        "b": "Descontar",
        "c": "Cambiar",
        "d": "Negociar"
      }
    },
    "q08": {
      "corto": "Esperar la fecha",
      "situacion": "Tenés un cheque con fecha más adelante. Donde tenés tu cuenta lo cuidan por vos y lo cobran recién cuando llega esa fecha.",
      "opciones": {
        "a": "Dejar en custodia",
        "b": "Guardar en el banco",
        "c": "Depositar a futuro"
      }
    },
    "q09": {
      "corto": "E-cheq que te sobra",
      "situacion": "Te llega un e-cheq de alguien con quien nunca hiciste negocios, y te lo querés sacar de encima.",
      "opciones": {
        "a": "Repudiar",
        "b": "Rechazar",
        "c": "No aceptar",
        "d": "Devolver"
      }
    },
    "q10": {
      "corto": "Cheque tuyo sin uso",
      "situacion": "Un cheque tuyo que ya no se va a usar.",
      "opciones": {
        "a": "Anular",
        "b": "Cancelar",
        "c": "Dar de baja"
      }
    },
    "q11": {
      "corto": "Sumar a la aplicación",
      "situacion": "Tenés papeles de pago en la mano y querés que la aplicación los tenga, para seguirlos de cerca.",
      "opciones": {
        "a": "Cargar",
        "b": "Agregar",
        "c": "Registrar",
        "d": "Nuevo cheque"
      }
    },
    "q12": {
      "corto": "Sin hacer nada todavía",
      "situacion": "Un cheque que ya tenés, pero con el que todavía no hiciste ningún trámite.",
      "opciones": {
        "a": "Registrado",
        "b": "En cartera",
        "c": "En mano",
        "d": "Sin depositar"
      }
    },
    "q13": {
      "corto": "Llegó el día y no se movió",
      "situacion": "Ya llegó el día que figura en el cheque y todavía no se movió la plata.",
      "opciones": {
        "a": "Con fecha pasada",
        "b": "Vencido",
        "c": "Atrasado",
        "d": "Sin confirmar"
      }
    },
    "q14": {
      "corto": "Ya no se puede cobrar",
      "situacion": "Pasó el plazo del banco y ya no se puede cobrar.",
      "opciones": {
        "a": "Caducado",
        "b": "Vencido",
        "c": "Prescripto"
      }
    },
    "q15": {
      "corto": "Quien escribió el cheque",
      "situacion": "La persona o empresa que escribió el cheque y puso su nombre abajo.",
      "opciones": {
        "a": "Emisor",
        "b": "Librador",
        "c": "Firmante",
        "d": "Titular"
      }
    },
    "q16": {
      "corto": "Con quién quedó el cheque",
      "situacion": "La persona o empresa a la que le pasaste un cheque, y que hoy lo conserva.",
      "opciones": {
        "a": "Tenedor",
        "b": "Beneficiario",
        "c": "Quien lo tiene"
      }
    },
    "q17": {
      "corto": "A quién le cobrás o le pagás",
      "situacion": "La lista de personas y negocios a los que les cobrás y a los que les pagás.",
      "opciones": {
        "a": "Clientes y proveedores",
        "b": "Contactos",
        "c": "Empresas",
        "d": "Terceros"
      }
    },
    "q18": {
      "corto": "Cuánta plata",
      "situacion": "Cuánta plata dice el cheque.",
      "opciones": {
        "a": "Monto",
        "b": "Importe",
        "c": "Valor"
      }
    },
    "q19": {
      "corto": "Desde qué día",
      "situacion": "El día desde el que ya podés ir a buscar la plata del cheque.",
      "opciones": {
        "a": "Fecha de pago",
        "b": "Fecha de cobro",
        "c": "Vencimiento"
      }
    },
    "q20": {
      "corto": "Lo que falta atender",
      "situacion": "La pantalla donde aparecen las cosas que todavía necesitan algo de vos.",
      "opciones": {
        "a": "Pendientes",
        "b": "Para hacer",
        "c": "Por resolver",
        "d": "Tareas"
      }
    },
    "q21": {
      "corto": "Lo que mandaste en imagen",
      "situacion": "Las imágenes que mandaste por WhatsApp y que todavía hay que mirar una por una para dejarlas cargadas.",
      "opciones": {
        "a": "Fotos para revisar",
        "b": "Cheques para revisar",
        "c": "Fotos recibidas"
      }
    }
  }
};
// END TABLA

const HOJA_RESPUESTAS = 'Respuestas';
const HOJA_RESUMEN = 'Resumen';
const MAX_CUERPO = 20000;     // caracteres del pedido
const MAX_FILAS = 5000;       // tope de sesiones guardadas
const MAX_NOMBRE = 60;
const MAX_PALABRA = 60;
const MAX_COMENTARIO = 500;
const MAX_REV = 1000000;
const FORMATO_SID = /^[a-f0-9]{16,64}$/;

// ---------- Entrada ----------

function doGet() {
  return respuestaJson({ ok: true, mensaje: 'La encuesta está conectada.' });
}

function doPost(e) {
  try {
    const crudo = e && e.postData && e.postData.contents;
    if (typeof crudo !== 'string' || crudo.length === 0) return respuestaJson({ ok: false, error: 'vacio' });
    if (crudo.length > MAX_CUERPO) return respuestaJson({ ok: false, error: 'muy_grande' });
    let datos;
    try { datos = JSON.parse(crudo); } catch (err) { return respuestaJson({ ok: false, error: 'json' }); }
    const v = validar(datos);
    if (!v.ok) return respuestaJson({ ok: false, error: v.error });

    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      return respuestaJson(guardar(v.dato));
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return respuestaJson({ ok: false, error: 'interno' });
  }
}

function respuestaJson(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// ---------- Validación ----------

function tiene(obj, k) { return Object.prototype.hasOwnProperty.call(obj, k); }

function esObjeto(x) { return x !== null && typeof x === 'object' && !Array.isArray(x); }

function limpiarTexto(t, max, conSaltos) {
  if (typeof t !== 'string') return null;
  // saca caracteres de control (menos salto de línea en el comentario)
  let s = t.replace(conSaltos ? /[\u0000-\u0009\u000B-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g, ' ');
  s = s.replace(/[ ]{2,}/g, ' ').trim();
  if (s.length > max) return null;
  return s;
}

function validar(d) {
  if (!esObjeto(d)) return { ok: false, error: 'formato' };
  const permitidas = { sid: 1, rev: 1, role: 1, manejan: 1, name: 1, answers: 1, comment: 1, finished: 1 };
  for (const k in d) if (!permitidas[k]) return { ok: false, error: 'campo_desconocido' };

  if (typeof d.sid !== 'string' || !FORMATO_SID.test(d.sid)) return { ok: false, error: 'sid' };
  if (typeof d.rev !== 'number' || d.rev % 1 !== 0 || d.rev < 1 || d.rev > MAX_REV) return { ok: false, error: 'rev' };

  if (d.role !== '' && !tiene(TABLA.roles, d.role)) return { ok: false, error: 'rol' };
  if (d.manejan !== '' && !tiene(TABLA.manejan, d.manejan)) return { ok: false, error: 'manejan' };

  const nombre = limpiarTexto(d.name, MAX_NOMBRE, false);
  if (nombre === null) return { ok: false, error: 'nombre' };
  const comentario = limpiarTexto(d.comment, MAX_COMENTARIO, true);
  if (comentario === null) return { ok: false, error: 'comentario' };
  if (typeof d.finished !== 'boolean') return { ok: false, error: 'finished' };

  if (!esObjeto(d.answers)) return { ok: false, error: 'respuestas' };
  const respuestas = {};
  for (const qid in d.answers) {
    if (!tiene(TABLA.preguntas, qid)) return { ok: false, error: 'pregunta_desconocida' };
    const q = TABLA.preguntas[qid];
    const r = d.answers[qid];
    if (!esObjeto(r) || typeof r.o !== 'string') return { ok: false, error: 'respuesta' };
    if (r.o === 'otra') {
      const t = limpiarTexto(r.t === undefined ? '' : r.t, MAX_PALABRA, false);
      if (t === null) return { ok: false, error: 'palabra' };
      respuestas[qid] = { o: 'otra', t: t };
    } else if (r.o === 'nose') {
      respuestas[qid] = { o: 'nose', t: '' };
    } else if (tiene(q.opciones, r.o)) {
      respuestas[qid] = { o: r.o, t: '' };
    } else {
      return { ok: false, error: 'opcion_desconocida' };
    }
  }
  return {
    ok: true,
    dato: { sid: d.sid, rev: d.rev, role: d.role, manejan: d.manejan, name: nombre, comment: comentario, finished: d.finished, answers: respuestas }
  };
}

// ---------- Fórmulas: todo lo que viene de afuera se vuelve texto ----------

function neutralizar(valor) {
  if (typeof valor !== 'string') return valor;
  return /^[=+\-@\t\r]/.test(valor) ? "'" + valor : valor;
}

// ---------- Hoja "Respuestas" ----------

function encabezados() {
  const h = ['Sesión', 'Primera vez', 'Última vez', 'Revisión', 'Terminó', 'Nombre', 'Rol', 'Quién maneja los cheques'];
  TABLA.orden.forEach(function (qid, i) {
    const q = TABLA.preguntas[qid];
    h.push((i + 1) + ' · ' + q.corto);
    h.push((i + 1) + ' · palabra propia');
  });
  h.push('Comentario');
  h.push('Datos (no tocar)');
  return h;
}

function hojaRespuestas() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let hoja = libro.getSheetByName(HOJA_RESPUESTAS);
  const enc = encabezados();
  if (!hoja) {
    hoja = libro.insertSheet(HOJA_RESPUESTAS);
    hoja.getRange(1, 1, 1, enc.length).setValues([enc]).setFontWeight('bold');
    hoja.setFrozenRows(1);
    hoja.setFrozenColumns(1);
  }
  return hoja;
}

function textoDeOpcion(qid, r) {
  if (!r) return '';
  if (r.o === 'otra') return 'Otra palabra';
  if (r.o === 'nose') return 'No sé';
  return TABLA.preguntas[qid].opciones[r.o];
}

function armarFila(d, primera, ahora) {
  const fila = [
    d.sid, primera, ahora, d.rev, d.finished ? 'Sí' : 'No',
    neutralizar(d.name),
    d.role ? TABLA.roles[d.role] : '',
    d.manejan ? TABLA.manejan[d.manejan] : ''
  ];
  TABLA.orden.forEach(function (qid) {
    const r = d.answers[qid];
    fila.push(textoDeOpcion(qid, r));
    fila.push(r && r.o === 'otra' ? neutralizar(r.t) : '');
  });
  fila.push(neutralizar(d.comment));
  // lo que leen las cuentas del Resumen: ids y textos tal cual, sin depender de las etiquetas
  fila.push(JSON.stringify({ r: d.role, m: d.manejan, a: d.answers, c: d.comment }));
  return fila;
}

function guardar(d) {
  const hoja = hojaRespuestas();
  const ahora = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm');
  const ultima = hoja.getLastRow();
  let fila = -1;
  if (ultima >= 2) {
    const sids = hoja.getRange(2, 1, ultima - 1, 4).getValues();
    for (let i = 0; i < sids.length; i++) {
      if (sids[i][0] === d.sid) {
        fila = i + 2;
        // una revisión vieja que llega tarde no pisa a una más nueva
        if (Number(sids[i][3]) > d.rev) return { ok: true, rev: Number(sids[i][3]), vieja: true };
        break;
      }
    }
  }
  if (fila === -1 && ultima - 1 >= MAX_FILAS) return { ok: false, error: 'lleno' };
  let primera = ahora;
  if (fila !== -1) primera = hoja.getRange(fila, 2).getValue() || ahora;
  const valores = armarFila(d, primera, ahora);
  if (fila === -1) fila = ultima + 1;
  const rango = hoja.getRange(fila, 1, 1, valores.length);
  rango.setNumberFormat('@'); // texto plano: nada se interpreta como fórmula
  rango.setValues([valores]);
  return { ok: true, rev: d.rev };
}

// ---------- Hoja "Resumen" ----------

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Palabras de Cheqo').addItem('Actualizar el resumen', 'reconstruirResumen').addToUi();
}

function leerSesiones() {
  const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA_RESPUESTAS);
  const sesiones = [];
  if (!hoja || hoja.getLastRow() < 2) return sesiones;
  const ultimaCol = encabezados().length;
  const filas = hoja.getRange(2, 1, hoja.getLastRow() - 1, ultimaCol).getValues();
  filas.forEach(function (f) {
    try {
      const j = JSON.parse(f[ultimaCol - 1]);
      if (esObjeto(j) && esObjeto(j.a)) sesiones.push({ rol: j.r || '', manejan: j.m || '', a: j.a, c: j.c || '', terminó: f[4] === 'Sí' });
    } catch (err) { /* fila rara: se ignora */ }
  });
  return sesiones;
}

function reconstruirResumen() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let hoja = libro.getSheetByName(HOJA_RESUMEN);
  if (!hoja) hoja = libro.insertSheet(HOJA_RESUMEN);
  hoja.clear();
  const sesiones = leerSesiones();
  const roles = Object.keys(TABLA.roles);
  const filas = [];
  const negritas = [];
  function agregar(fila, negrita) {
    filas.push(fila);
    if (negrita) negritas.push(filas.length);
  }
  const ancho = 3 + roles.length + 1;
  function rellenar(f) { f = f.slice(); while (f.length < ancho) f.push(''); return f; }

  agregar(rellenar(['Resumen de la encuesta']), true);
  agregar(rellenar(['Personas que empezaron', sesiones.length]));
  agregar(rellenar(['Personas que terminaron', sesiones.filter(function (s) { return s.terminó; }).length]));
  roles.forEach(function (r) {
    agregar(rellenar(['  ' + TABLA.roles[r], sesiones.filter(function (s) { return s.rol === r; }).length]));
  });
  agregar(rellenar(['  Sin rol', sesiones.filter(function (s) { return !tiene(TABLA.roles, s.rol); }).length]));
  agregar(rellenar(['']));

  TABLA.orden.forEach(function (qid, i) {
    const q = TABLA.preguntas[qid];
    agregar(rellenar([(i + 1) + '. ' + q.situacion]), true);
    agregar(rellenar(['Opción', 'Total'].concat(roles.map(function (r) { return TABLA.roles[r]; })).concat(['Sin rol'])), true);
    const claves = Object.keys(q.opciones).concat(['otra', 'nose']);
    claves.forEach(function (k) {
      const nombre = k === 'otra' ? 'Otra palabra' : k === 'nose' ? 'No sé' : q.opciones[k];
      const eligieron = sesiones.filter(function (s) { return s.a[qid] && s.a[qid].o === k; });
      const fila = [neutralizar(nombre), eligieron.length];
      roles.forEach(function (r) { fila.push(eligieron.filter(function (s) { return s.rol === r; }).length); });
      fila.push(eligieron.filter(function (s) { return !tiene(TABLA.roles, s.rol); }).length);
      agregar(fila);
    });
    const libres = sesiones.filter(function (s) { return s.a[qid] && s.a[qid].o === 'otra' && s.a[qid].t; });
    if (libres.length) {
      agregar(rellenar(['Palabras propias:']), true);
      libres.forEach(function (s) {
        agregar(rellenar(['  ' + neutralizar(s.a[qid].t), '', (tiene(TABLA.roles, s.rol) ? TABLA.roles[s.rol] : 'Sin rol')]));
      });
    }
    agregar(rellenar(['']));
  });

  agregar(rellenar(['Comentarios']), true);
  sesiones.forEach(function (s) {
    if (s.c) agregar(rellenar(['  ' + neutralizar(s.c), '', (tiene(TABLA.roles, s.rol) ? TABLA.roles[s.rol] : 'Sin rol')]));
  });

  hoja.getRange(1, 1, filas.length, 1).setNumberFormat('@'); // la primera columna lleva textos de afuera: texto plano
  hoja.getRange(1, 1, filas.length, ancho).setValues(filas);
  negritas.forEach(function (n) { hoja.getRange(n, 1, 1, ancho).setFontWeight('bold'); });
  hoja.setColumnWidth(1, 420);
  return filas.length;
}
