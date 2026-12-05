# empreciar® · Prototipo web para el TFI

Primera implementación del recorrido del TFI. Abrí `index.html` en un navegador con el resto de los archivos en la misma carpeta. La aplicación funciona sin conexión y conserva las entradas mientras la página siga abierta. El botón **Cargar caso de práctica** completa el ejercicio ficticio.

| Módulo | Entrada | Resultado |
| --- | --- | --- |
| Costo de vida | Importe personal mensual | Ingreso personal a cubrir |
| Costos operativos | Importe operativo mensual | Costo de sostener la actividad |
| Tarifa mínima por hora | Horas facturables al mes | (Costo de vida + costos operativos) / horas facturables |
| Precio base | Horas por pieza o encargo y costos directos | Tarifa mínima × horas de trabajo + costos directos |

La remuneración propia se incorpora por medio del costo de vida en este modelo inicial. Los costos directos de la oferta se suman en el último paso. Los cálculos conservan precisión hasta mostrar los resultados en pesos argentinos con dos decimales. Estas reglas y los campos agregados son decisiones provisionales de implementación. Antes del piloto, hay que cotejarlas con la planilla y los guiones del Kit, en particular el tratamiento de la remuneración y de los costos.

## Verificación para el TFI

Ejecutá `node --test calculos.test.cjs` o seguí el recorrido en el navegador.

| Caso | Salida esperada |
| --- | --- |
| $420.000 de costo de vida, $120.000 operativos, 90 horas facturables, 2,5 horas por pieza y $4.500 de costos directos | $6.000 por hora y $19.500 de precio base |
| Los mismos datos con 60 horas facturables | $9.000 por hora y $27.000 de precio base |
| Horas facturables vacías o iguales a cero | Tarifa pendiente y avance bloqueado hasta corregir el dato |

En la clínica, registrá la versión y el resultado por tarea. Marcá si la participante completó el módulo de forma autónoma, con una pista, con ayuda directa o si quedó incompleto. Pedile que explique cómo cambiaría el precio base si tuviera menos horas facturables y los mismos costos.

## Repositorio y acceso al piloto

El código está preparado para un repositorio Git de alcance independiente. Para alojar esta versión estática, la raíz del sitio debe contener `index.html`, `style.css`, `calculos.js` y `app.js`. La publicación para las participantes requiere definir el alojamiento y el acceso al piloto.
