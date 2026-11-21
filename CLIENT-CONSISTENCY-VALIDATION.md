# Cliente de la cotización: investigación y validación

Base limpia comprobada: `fix/cotiq-cierre-cotizacion`, `ca4137a`. Rama de esta etapa: `design/cotiq-direccion-producto`. Recuperación: `checkpoint/cotiq-cierre-ca4137a`.

## Qué se reprodujo y qué no

Antes de modificar, se probaron en 320/390/768/1440px selección explícita del cliente guardado, captura de cliente nuevo, edición particular en revisión, regreso al editor, guardado, recarga y duplicación. Esas rutas conservaron el nombre también en la base ca4137a. **No reproduje una pérdida al seleccionar realmente un resultado del directorio con estos datos sintéticos. No atribuyo una causa universal al fallo descrito por el usuario.**

Sí se confirmó la separación entre `query` del buscador y `activeQuote.clientName`: escribir una búsqueda no asignaba el cliente, aunque podía interpretarse visualmente como un nombre capturado. Al revisar, el documento seguía sin cliente. La búsqueda no debe convertirse silenciosamente en una selección ni modificar un cliente guardado.

## Corrección acotada

- Acción explícita «Usar «nombre» como cliente nuevo» junto a los resultados, con explicación de que buscar no asigna. Transfiere ese nombre a los campos existentes de la cotización y permite completarlo. No crea ni modifica automáticamente una ficha del directorio.
- Selección de cliente guardado y cambios de campos usan actualizadores funcionales sobre la cotización actual. No reemplazan todo el documento con una captura anterior del estado. Se eliminó esa fragilidad, sin afirmar que hubiera reproducido una pérdida por concurrencia.
- La revisión modifica el mismo `activeQuote.clientName`. No se añadió `reviewClient`, un segundo objeto de cliente, una sincronización por efectos ni nuevas claves de persistencia.
- El directorio global solo se guarda por las acciones explícitas existentes. No se cambiaron cálculos, tarifas, autenticación, pagos, créditos, licencias, PDF o evidencia de aceptación.

Si el fallo original persiste usando una selección explícita en datos reales, haría falta una traza reproducible de ese caso; las pruebas sintéticas no permiten afirmar que cubren todos los documentos heredados o comportamientos del autocompletado del navegador.

## Pruebas

`scripts/check-client-consistency.mjs` aprobado en cuatro anchos. Comprueba selección guardada, uso explícito del texto buscado, cliente nuevo con teléfono, nombre particular desde revisión, vuelta al editor, vista previa, PDF real, vista del cliente, guardado, recarga y duplicación. Cuando existe nombre no se muestra el campo pendiente de nombre en revisión. Directorio e histórico sintéticos se comparan por igualdad y permanecen intactos. El PDF contiene el nombre particular y no el nombre anterior.

La evidencia de aceptación incluye el nombre en su contenido canónico: cambiarlo invalida la aceptación y conserva el registro anterior. Se comprobó en la prueba de contenido y se conserva la suite de aceptación existente; no se inventó una firma real para simular identidad. `npm test`: 64 aprobadas. Recorrido completo del editor y casos de almacenamiento se validan por los scripts de regresión citados en el informe de dirección.

Evidencias: [editor móvil](test-results/client-consistency-390.png), [editor escritorio](test-results/client-consistency-1440.png), [PDF móvil](test-results/client-name-390.pdf), [PDF escritorio](test-results/client-name-1440.pdf).

Contextos de Chromium desechables y datos sintéticos, sin cuentas privilegiadas simuladas, sin consultar el almacenamiento personal del usuario y sin cambios de producción. No se probó un alta nueva con cuenta real licenciada; se usan documentos de prueba ya existentes para respetar los controles originales.
