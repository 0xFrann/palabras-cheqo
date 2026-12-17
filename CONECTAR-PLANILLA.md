# Conectar la encuesta con una planilla de Google

Con esto, cada respuesta queda guardada en una planilla tuya, privada. No hace falta saber programar: son unos 10 minutos. Lo único que tenés que pasarnos al final es **una dirección larga** que termina en `/exec`.

## 1. Crear la planilla

1. Entrá a https://sheets.google.com con tu cuenta de Google.
2. Tocá **En blanco** para crear una planilla nueva.
3. Arriba a la izquierda ponele un nombre, por ejemplo **Palabras de Cheqo**.

## 2. Pegar el script

1. En la planilla, menú **Extensiones** y después **Apps Script**. Se abre otra pestaña.
2. A la izquierda vas a ver un archivo que se llama `Código.gs` (o `Code.gs`) con unas líneas escritas. Hacé clic en él.
3. Borrá todo lo que tiene (Ctrl+A y Suprimir; en Mac, Cmd+A).
4. Abrí el archivo `apps-script/Code.gs` de este proyecto, copiá todo su contenido y pegalo ahí.
5. Tocá el ícono del disquete (**Guardar proyecto**).

## 3. Publicarlo como aplicación web

1. Arriba a la derecha, botón azul **Implementar** y después **Nueva implementación**.
2. Al lado de "Seleccionar tipo" tocá la ruedita y elegí **Aplicación web**.
3. Completá así:
   - **Descripción:** Palabras de Cheqo
   - **Ejecutar como:** **Yo** (tu cuenta)
   - **Quién tiene acceso:** **Cualquier persona**
4. Tocá **Implementar**.

## 4. Autorizar

1. Google te pide permiso: tocá **Autorizar acceso** y elegí tu cuenta.
2. Si aparece "Google no verificó esta aplicación", tocá **Configuración avanzada** y después **Ir a Palabras de Cheqo (no seguro)**. Es normal: el script lo escribiste vos y solo toca esta planilla.
3. Tocá **Permitir**.

## 5. Copiar la dirección y pasárnosla

1. Al terminar, aparece **URL de la aplicación web**. Tocá **Copiar**. Termina en `/exec`.
2. Pasanos esa dirección. Es lo único que necesitamos.
3. Para probar: abrí esa dirección en el navegador. Tiene que decir `"ok":true`. No muestra ninguna respuesta guardada, por diseño.

La primera respuesta que llegue crea sola la hoja **Respuestas**, con una fila por persona.

## 6. Ver el resumen

Cuando quieras ver cómo viene la cosa: en la planilla, menú **Palabras de Cheqo** y después **Actualizar el resumen** (si el menú no aparece, recargá la planilla). Se arma la hoja **Resumen** con los votos por opción, el total y por rol, las palabras que escribieron y los comentarios. Se actualiza solo cuando tocás ese menú.

## Actualizar el script más adelante (sin cambiar la dirección)

Si hay una versión nueva de `Code.gs`:

1. **Extensiones** y **Apps Script**, pegá el código nuevo en lugar del viejo y guardá.
2. **Implementar** y después **Administrar implementaciones**.
3. Tocá el lápiz (editar) de la implementación que ya existe.
4. En **Versión** elegí **Nueva versión** y tocá **Implementar**.

Importante: no uses "Nueva implementación" para actualizar, porque eso crea otra dirección distinta. Con "Administrar implementaciones" la dirección sigue siendo la misma.

## Cuidados

- No compartas la planilla con nadie que no deba ver las respuestas.
- No cambies los títulos de la primera fila de **Respuestas** ni la última columna ("Datos (no tocar)"): de ahí sale el resumen.
