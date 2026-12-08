# empreciar® · Prototipo web para el TFI

Abrí el sitio publicado o serví esta carpeta con un servidor HTTP local. La entrada requiere conexión para iniciar sesión con Google mediante Supabase Auth. Los datos de cada ejercicio viven en la página y se reinician al recargar o cerrar. **Cargar ejemplo** completa un ejemplo ficticio.

## Recorrido de aprendizaje

Cada módulo tiene un objetivo, una explicación, una actividad, resultados que se actualizan al editar y una pregunta para revisar lo aprendido.

| Módulo TFI | Actividad | Resultado |
| --- | --- | --- |
| 1. Costo de vida | Registrar, clasificar y confirmar cada gasto personal con «Sumar a la cuenta». Elegir frecuencia anual, semestral, mensual o quincenal. | Gastos confirmados, total mensual y distribución circular por categoría. |
| 2. Costos operativos | Clasificar y confirmar cada gasto del emprendimiento, distinguiendo fijos de variables. | Gastos confirmados, total mensual y distribución circular por tipo de gasto o por categoría. |
| 3. Tarifa mínima por hora | Estimar las horas facturables y evaluar un margen para reinversión o ganancia. | Tarjetas de costos mensuales, tarifa mínima y tarifa con margen. Las horas, la diferencia por margen y el mínimo diario se muestran junto a la actividad. |
| 4. Precio base financiero | Abrir la ficha «Crear producto o servicio», ingresar las horas y los materiales directos y revisar la vista previa. | Catálogo de productos y servicios con el desglose del precio y controles para editar o eliminar cada ficha. |

## Correspondencia con el Kit y Base44

La planilla del Kit aporta el contenido mínimo. La organización en módulos de aprendizaje y la explicación de tarifa por hora retoman el prototipo Base44. En Base44, Tarifa por Hora era el módulo 8. En el TFI ocupa el módulo 3, y Precio base financiero sigue el módulo 4 de la planilla.

- La tarifa mínima por hora divide los costos mensuales acumulados entre las horas facturables. La tarifa con margen divide dicho resultado por (1 − margen expresado como fracción), según la planilla.
- El precio base financiero suma a los materiales directos el tiempo de trabajo valorizado a la tarifa **con margen**, según la referencia del Módulo 4 a la celda N29 del Módulo 3.
- En Costo de vida y Costos operativos, la cuenta y el gráfico se actualizan al confirmar o quitar un gasto. La aplicación divide en 12 el importe anual, en 6 el semestral y multiplica por 2 el quincenal. La leyenda de cada gráfico expresa en pesos y porcentajes cuánto aporta cada grupo al total mensual.
- La experiencia de aprendizaje incluye explicaciones escritas. Los videos del Kit requieren vinculación con sus versiones definitivas.

## Verificación para el TFI

Ejecutá `node --test calculos.test.cjs` o seguí el recorrido en el navegador.

| Caso | Salida esperada |
| --- | --- |
| $420.000 de costo de vida, $120.000 operativos, 5 horas por día, 18 días, margen del 30 %, 2,5 horas por pieza y $4.500 de materiales | 90 horas facturables, $6.000 de tarifa sin margen, $8.571,43 de tarifa con margen y $25.928,57 de precio base financiero. |
| Mismos datos con margen de 0 % | $6.000 por hora y $19.500 de precio base financiero. |
| Horas diarias vacías o margen de 100 % | El avance queda bloqueado hasta corregir el dato. |

En la prueba con emprendedoras, registrá la versión y el resultado por tarea. Pedile a cada participante que explique qué cambiaría en su tarifa si tuviera menos horas facturables y los mismos costos.

## Identidad, perfil y recursos

- La portada retoma el menú lateral, los indicadores de avance y las tarjetas de la maqueta Base44. Montserrat se carga desde Google Fonts cuando hay conexión. El naranja principal se define en `style.css`.
- El perfil opcional guarda el nombre o alias y las actividades elegidas en `auth.users.raw_user_meta_data`, bajo `perfil_empreciar`. Es editable desde Mi perfil. El progreso y los datos del ejercicio corresponden a la sesión abierta.
- La biblioteca abre tres destinos directos de TuVitamina®: el newsletter, la categoría de descargables y la ficha del libro. Las preguntas frecuentes se consultan dentro de la app.
- Inicio tiene un espacio para el video de bienvenida. Cada módulo muestra su espacio de video antes de la actividad. Para activar el reproductor, completar la propiedad `video` en `videoBienvenida` o en la entrada correspondiente de `tutoriales` en `app.js` con las URLs `insertar` (reproductor para incrustar) y `enlace` (página del video). El reproductor externo se carga cuando la usuaria elige «Ver video».


## Consulta de actividades del piloto

En el editor SQL de Supabase, esta consulta cuenta cuentas por actividad, sin mostrar sus datos de identificación. Una cuenta puede aparecer en varias filas. Las selecciones anteriores de fotografía y artes visuales se cuentan bajo «Artes visuales, ilustración y fotografía». Las de gastronomía se cuentan bajo «Gastronomía». Las selecciones anteriores de cine y producción audiovisual se agrupan bajo la opción audiovisual unificada.

```sql
select case
    when actividad in ('Artes visuales e ilustración', 'Fotografía', 'Artes visuales (incluye ilustración y fotografía)') then 'Artes visuales, ilustración y fotografía'
    when actividad in ('Gastronomía de identidad, proyectos culinarios y pastelería artesanal') then 'Gastronomía'
    when actividad in ('Cine, video y animación', 'Producción audiovisual y filmmaker', 'Audiovisual y cine') then 'Cine, video, animación, producción audiovisual y filmmaker'
    else actividad
  end as actividad_creativa, count(distinct u.id) as cuentas
from auth.users as u
cross join lateral jsonb_array_elements_text(
  case
    when jsonb_typeof(u.raw_user_meta_data->'perfil_empreciar'->'actividades') = 'array'
      then u.raw_user_meta_data->'perfil_empreciar'->'actividades'
    else '[]'::jsonb
  end
) as perfil(actividad)
where u.last_sign_in_at is not null
group by 1
order by cuentas desc, actividad_creativa;
```

## Consulta de devoluciones del piloto

Cada cuenta guarda su última calificación y su comentario opcional en `devolucion_empreciar`, en la misma fila que `perfil_empreciar`. Las usuarias pueden actualizar la devolución desde la aplicación. En el editor SQL de Supabase, esta consulta permite leerla junto con el perfil opcional.

```sql
select
  raw_user_meta_data->'perfil_empreciar'->>'nombre' as nombre_o_alias,
  raw_user_meta_data->'perfil_empreciar'->'actividades' as actividades,
  raw_user_meta_data->'perfil_empreciar'->>'otra_actividad' as otra_actividad,
  raw_user_meta_data->'devolucion_empreciar'->>'calificacion' as calificacion,
  raw_user_meta_data->'devolucion_empreciar'->>'comentario' as comentario,
  raw_user_meta_data->'devolucion_empreciar'->>'actualizada_en' as actualizada_en
from auth.users
where raw_user_meta_data->'devolucion_empreciar'->>'calificacion' is not null
order by actualizada_en desc;
```
