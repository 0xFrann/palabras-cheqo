// Preguntas de la encuesta. Cada pregunta y cada opción tienen un id estable:
// no los cambies después de publicar, porque la planilla guarda esos ids.
// "Uso otra palabra" y "No sé" no están acá: la página los agrega siempre al final.
// Después de tocar este archivo, corré: node herramientas/sincronizar-codigo-gs.mjs
const PREGUNTAS = {
  roles: [
    { id: "dueno", texto: "Dueño o dueña", corto: "Dueño" },
    { id: "admin", texto: "Administrativo o contador", corto: "Administrativo o contador" },
    { id: "otro", texto: "Otro", corto: "Otro" }
  ],
  manejan: [
    { id: "yo", texto: "Yo" },
    { id: "equipo", texto: "Una persona de mi equipo" },
    { id: "estudio", texto: "Mi contador o estudio contable" },
    { id: "varios", texto: "Entre varias personas" }
  ],
  preguntas: [
    // Acciones
    { id: "q01", grupo: "acciones", corto: "Llevar al banco", situacion: "Llevaste al banco un cheque que te dieron.",
      opciones: [{ id: "a", texto: "Depositar" }, { id: "b", texto: "Marcar depositado" }, { id: "c", texto: "Ya lo deposité" }] },
    { id: "q02", grupo: "acciones", corto: "Sacó la plata de tu cuenta", situacion: "El banco ya sacó de tu cuenta la plata de un cheque tuyo.",
      opciones: [{ id: "a", texto: "Confirmar débito" }, { id: "b", texto: "Marcar debitado" }, { id: "c", texto: "Ya se debitó" }] },
    { id: "q03", grupo: "acciones", corto: "Entró la plata", situacion: "La plata de un cheque que te dieron ya entró en tu cuenta.",
      opciones: [{ id: "a", texto: "Confirmar acreditación" }, { id: "b", texto: "Marcar acreditado" }, { id: "c", texto: "Ya se acreditó" }, { id: "d", texto: "Ya lo cobré" }] },
    { id: "q04", grupo: "acciones", corto: "Falta de fondos", situacion: "El banco devolvió un cheque por falta de fondos.",
      opciones: [{ id: "a", texto: "Registrar rechazo" }, { id: "b", texto: "Marcar rechazado" }, { id: "c", texto: "Vino rebotado" }] },
    { id: "q05", grupo: "acciones", corto: "Cheque tuyo ya firmado", situacion: "Habías anotado un cheque que ibas a hacer más adelante. Ahora ya está escrito y firmado.",
      opciones: [{ id: "a", texto: "Emitir" }, { id: "b", texto: "Registrar" }, { id: "c", texto: "Ya lo hice" }, { id: "d", texto: "Ya lo entregué" }] },
    { id: "q06", grupo: "acciones", corto: "Pagar con lo que te dieron", situacion: "Le debés a un proveedor y le das un cheque que te había dado un cliente.",
      opciones: [{ id: "a", texto: "Endosar" }, { id: "b", texto: "Pagar con este cheque" }, { id: "c", texto: "Entregar a otro" }, { id: "d", texto: "Transferir" }] },
    { id: "q07", grupo: "acciones", corto: "Adelantar la plata", situacion: "Tenés un cheque con fecha más adelante. Alguien te da la plata hoy, pero menos de lo que dice el cheque.",
      opciones: [{ id: "a", texto: "Vender" }, { id: "b", texto: "Descontar" }, { id: "c", texto: "Cambiar" }, { id: "d", texto: "Negociar" }] },
    { id: "q08", grupo: "acciones", corto: "Esperar la fecha", situacion: "Llevás al banco un cheque con fecha más adelante, para que lo tengan ellos hasta ese día.",
      opciones: [{ id: "a", texto: "Dejar en custodia" }, { id: "b", texto: "Guardar en el banco" }, { id: "c", texto: "Depositar a futuro" }] },
    { id: "q09", grupo: "acciones", corto: "E-cheq que no querés", situacion: "Te mandaron un e-cheq y no lo querés.",
      opciones: [{ id: "a", texto: "Repudiar" }, { id: "b", texto: "Rechazar" }, { id: "c", texto: "No aceptar" }, { id: "d", texto: "Devolver" }] },
    { id: "q10", grupo: "acciones", corto: "Cheque tuyo sin uso", situacion: "Un cheque tuyo ya no se va a usar.",
      opciones: [{ id: "a", texto: "Anular" }, { id: "b", texto: "Cancelar" }, { id: "c", texto: "Dar de baja" }] },
    { id: "q11", grupo: "acciones", corto: "Que quede en Cheqo", situacion: "Te dieron un cheque y querés que quede en Cheqo.",
      opciones: [{ id: "a", texto: "Cargar" }, { id: "b", texto: "Agregar" }, { id: "c", texto: "Registrar" }, { id: "d", texto: "Nuevo cheque" }] },
    // Cómo está el cheque
    { id: "q12", grupo: "estados", corto: "Sin hacer nada todavía", situacion: "Te dieron un cheque. Lo tenés vos y todavía no hiciste nada con él.",
      opciones: [{ id: "a", texto: "Registrado" }, { id: "b", texto: "En cartera" }, { id: "c", texto: "En mano" }, { id: "d", texto: "Sin depositar" }] },
    { id: "q13", grupo: "estados", corto: "Llegó el día y no se movió", situacion: "Ya llegó el día que figura en el cheque y todavía no se movió la plata.",
      opciones: [{ id: "a", texto: "Con fecha pasada" }, { id: "b", texto: "Vencido" }, { id: "c", texto: "Atrasado" }, { id: "d", texto: "Sin confirmar" }] },
    { id: "q14", grupo: "estados", corto: "Ya no se puede cobrar", situacion: "Pasó el plazo del banco y el cheque ya no se puede cobrar.",
      opciones: [{ id: "a", texto: "Caducado" }, { id: "b", texto: "Vencido" }, { id: "c", texto: "Prescripto" }] },
    // Personas y datos
    { id: "q15", grupo: "datos", corto: "Quien escribió el cheque", situacion: "La persona o empresa que escribió el cheque y puso su nombre abajo.",
      opciones: [{ id: "a", texto: "Emisor" }, { id: "b", texto: "Librador" }, { id: "c", texto: "Firmante" }, { id: "d", texto: "Titular" }] },
    { id: "q16", grupo: "datos", corto: "Con quién quedó el cheque", situacion: "La persona o empresa a la que le pasaste un cheque, y que hoy lo conserva.",
      opciones: [{ id: "a", texto: "Tenedor" }, { id: "b", texto: "Beneficiario" }, { id: "c", texto: "Quien lo tiene" }] },
    { id: "q17", grupo: "datos", corto: "A quién le cobrás o le pagás", situacion: "Las personas y los negocios a los que les cobrás o les pagás.",
      opciones: [{ id: "a", texto: "Clientes y proveedores" }, { id: "b", texto: "Contactos" }, { id: "c", texto: "Empresas" }, { id: "d", texto: "Terceros" }] },
    { id: "q18", grupo: "datos", corto: "Cuánta plata", situacion: "Cuánta plata dice el cheque.",
      opciones: [{ id: "a", texto: "Monto" }, { id: "b", texto: "Importe" }, { id: "c", texto: "Valor" }] },
    { id: "q19", grupo: "datos", corto: "Desde qué día", situacion: "El día a partir del cual el cheque se puede llevar al banco.",
      opciones: [{ id: "a", texto: "Fecha de pago" }, { id: "b", texto: "Fecha de cobro" }, { id: "c", texto: "Vencimiento" }] },
    // Lugares
    { id: "q20", grupo: "lugares", corto: "Lo que falta atender", situacion: "La pantalla donde aparecen las cosas que todavía necesitan algo de vos.",
      opciones: [{ id: "a", texto: "Pendientes" }, { id: "b", texto: "Para hacer" }, { id: "c", texto: "Por resolver" }, { id: "d", texto: "Tareas" }] },
    { id: "q21", grupo: "lugares", corto: "Lo que mandaste en imagen", situacion: "Imágenes de cheques que mandaste por WhatsApp y que todavía nadie controló.",
      opciones: [{ id: "a", texto: "Fotos para revisar" }, { id: "b", texto: "Cheques para revisar" }, { id: "c", texto: "Fotos recibidas" }] }
  ]
};

if (typeof module !== "undefined") module.exports = PREGUNTAS;
