# Palabras de Cheqo

Una encuesta corta (21 preguntas) para saber qué palabras usa la gente cuando habla de cheques: dueños de negocios, administrativos y contadores. Está pensada para el celular, para abrirla desde un link de WhatsApp.

- Una pregunta por pantalla, con opciones grandes, "Uso otra palabra" y "No sé".
- El orden de las opciones se mezcla por persona y no se dice cuál palabra usa Cheqo hoy.
- Se guarda en el celular y se puede seguir después. Si hay una planilla conectada, también envía cada respuesta ahí.
- Al final se pueden mandar las respuestas por WhatsApp (sin número: la persona elige el chat).

## Probarla en tu compu

Es HTML, CSS y JavaScript simples. No hay nada que instalar. Desde esta carpeta:

```
python3 -m http.server 8000
```

y abrí http://localhost:8000. (También funciona abriendo `index.html` directo, pero conviene el servidor.)

Sin planilla conectada, la encuesta funciona igual, solo que no envía nada y el final avisa que hay que mandar las respuestas por WhatsApp.

## Qué hay en cada archivo

- `preguntas.js`: las preguntas y sus opciones. Cada una tiene un id estable: no los cambies una vez publicada.
- `config.js`: la dirección de la planilla (`endpoint`). Si queda vacía, la encuesta no envía nada.
- `apps-script/Code.gs`: el script de Google que recibe las respuestas (ver `CONECTAR-PLANILLA.md`).
- `herramientas/sincronizar-codigo-gs.mjs`: si cambiás `preguntas.js`, corré `node herramientas/sincronizar-codigo-gs.mjs` para copiar la tabla a `Code.gs`.
- `fuentes/`: Atkinson Hyperlegible Next y Source Serif 4, con sus licencias (SIL Open Font License 1.1).

## Publicarla

Funciona desde una subcarpeta (por ejemplo GitHub Pages en `/palabras-cheqo/`): todas las direcciones son relativas.

## Licencia

Las fuentes tienen sus propias licencias (SIL OFL, en `fuentes/`); el resto tiene todos los derechos reservados.
