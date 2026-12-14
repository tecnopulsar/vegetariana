# Vegetariana — Definición de producto

Nombre en la interfaz: **Vegetariana**. En el código, el identificador neutro es `vegetariana` (base local, respaldo, aplicación instalable).

Este documento define la aplicación: para quién es, qué problema resuelve, qué guarda, qué hace cada función y en qué orden conviene construirla. Las decisiones de la sección 15 ya están cerradas: se puede pasar al diseño técnico y al código desde la etapa 1. No es una guía nutricional ni un consejo médico.

---

## 1. El problema

Una adolescente dejó de comer carnes y quiere alimentarse en vegetariano, con rechazos concretos a algunas verduras. Además come mal y duerme mucho: las ventanas reales para comer o cocinar son cortas e irregulares.

El listado de comidas que sí va a aceptar es chico. Buscar recetas sueltas no alcanza, porque cada receta llega larga, narrativa y con ingredientes que ella no come. Hace falta un lugar propio donde esa receta quede **corta, ejecutable y ajustada a su gusto**, y donde con el tiempo se vaya corrigiendo según lo que de verdad le gustó.

La aplicación existe para que, cuando ella tenga tiempo, haya una comida posible, rica para ella y lista para seguir. El adulto del hogar arma ese repertorio, planifica, compra y mira el gasto. Ella cocina y dice si funcionó.

## 2. Para quién es

Un solo hogar. Dos usos, sin cuentas y sin base de datos en la nube.

| Uso | Quién | Qué necesita lograr |
| --- | --- | --- |
| Cocinar | Ella | Elegir algo que le gusta, que entra en el tiempo que tiene, y seguir los pasos sin leer un blog. |
| Planificar | El adulto | Traer recetas, adaptarlas, armar la agenda, comprar y ver si el gasto entra en el presupuesto. |

Los dos usos conviven en la misma app. La pantalla de inicio pregunta en la práctica «qué se puede comer ahora». Planificar, comprar y ver gastos están a un toque, no compiten con ese inicio.

Los datos viven en el navegador de cada aparato (IndexedDB). En un solo teléfono no hay nada que sincronizar. Si ella usa otro teléfono, el catálogo, la agenda, la despensa y los gastos llegan en un archivo: quien planifica exporta un `.json` y se lo pasa; en el otro teléfono se importa. Importar reemplaza los datos de ese navegador, después de una confirmación. No hay sincronización en vivo.

Ese mismo archivo es el respaldo al cambiar de teléfono. Exportar e importar están en la configuración desde la etapa 1.

## 3. Principios

1. **El celular manda.** Se diseña para una mano, en la cocina o en el supermercado. El escritorio es la misma aplicación, más ancha.
2. **Pocas recetas, muy usables.** El valor no es un archivo infinito. Es un repertorio chico que ella acepta y que se va afinando.
3. **La ficha es para que salga bien.** Se guarda lo necesario para cocinar con éxito. El texto original queda como respaldo, no como la receta que se lee al fuego.
4. **Nada entra al catálogo sin revisión.** Un texto pegado o una página web se transforman en borrador. Una persona confirma antes de darla por buena.
5. **El gusto de ella es un dato, no un obstáculo.** Cada importación se contrasta con su perfil. Lo incompatible se señala. La adaptación queda escrita.
6. **El tiempo es parte de la receta.** Si duerme hasta tarde o solo tiene un rato, la app ofrece comidas que entran en ese rato.
7. **Ajustar es el uso normal.** Después de cocinar se anota qué cambiar. Esa nota puede pasar a ser la receta vigente.
8. **Los números son simples.** Estrellas, favoritos, una agenda y un presupuesto. Sin paneles densos.
9. **Lo de ella se queda en casa.** El perfil, las notas, la agenda y los gastos permanecen en el navegador. No hay cuenta. Dos puentes externos, sin memoria, existen solo para importar: uno descarga el HTML de una URL y otro, si el texto no se puede ordenar en el dispositivo, devuelve la ficha. Ninguno recibe el perfil, el nombre de ella ni las notas del hogar, y ninguno guarda lo que ve.

## 4. Límites alimentarios iniciales

El perfil de gustos los puede cambiar sin rehacer la app.

- No entran carnes ni pescados.
- Huevos y lácteos están permitidos (vegetariana lacto-ovo) hasta que se diga lo contrario.
- Las verduras y preparaciones que rechaza se cargan en el perfil; no van fijas en el código.
- La porción habitual de una comida de ella es 1. Se puede cocinar de más para dejar listo.
- La interfaz está en español.
- El código del proyecto se escribe en inglés.
- La moneda es el peso argentino. Ver la sección 7.5.

## 5. Perfil de gustos

Es el cimiento. Sin este perfil, importar recetas solo acumula texto.

| Dato | Para qué sirve |
| --- | --- |
| Alimentos excluidos siempre | Carnes, pescados y lo que ella no acepta. Al importar, se marcan en rojo. |
| Verduras y sabores que rechaza | El filtro fino. Ejemplos: berenjena, cilantro, textura hervida. |
| Lo que sí le gusta | Prioriza sugerencias y la vista «tengo poco tiempo». |
| Preparaciones que no quiere | Crudo, muy picante, muy condimentado, etc. |
| Tiempo habitual | Tope orientativo entre semana (por ejemplo 20 o 30 minutos). |
| Proteínas y lácteos aceptados | Huevo, queso, legumbres, tofu: lo que el hogar dé por válido. |

El perfil lo edita quien planifica. Al cocinar, ella no tiene que recorrer esta pantalla.

Cada ingrediente de una receta queda clasificado contra el perfil:

- **Compatible** — puede usarse tal cual.
- **A adaptar** — está excluido o es un rechazo; la ficha propone sustituirlo o quitarlo, y la persona decide.
- **Sin datos** — el perfil no lo conoce; no se bloquea, se pregunta una vez y la respuesta puede guardarse en el perfil.

El cruce usa la clave normalizada del ingrediente (`nameKey`, sección 6.4), de modo que «Cebolla» y «cebolla» coincidan con el mismo rechazo o el mismo gusto.

## 6. Qué es una receta acá

Una receta no es la página de origen. Es una ficha corta, con una versión viva que se perfecciona.

### 6.1 Ficha vigente

Lo que se lee para cocinar:

- Nombre
- Comida: desayuno, almuerzo, cena, colación
- Porciones
- Tiempo realista: preparación, cocción y total
- Pasos numerados, cortos, en orden de ejecución
- Ingredientes: cantidad, unidad de la lista cerrada, nombre confirmado, y si es opcional
- Equipamiento mínimo, solo si hace falta para que salga bien
- Etiquetas de plato: proteína, verdura, hidrato. Sirven para no vivir de una sola pasta. No son un conteo de calorías.
- Nota de adaptación: qué se cambió respecto del original y por qué
- Costo estimado por porción, cuando hay precios. Visible solo con el modo planificación activo
- Estrellas (1 a 5) y favorito
- Estado: borrador, para probar, habitual, archivada

### 6.2 Lo que se conserva además

- **Origen:** texto pegado o URL, más la fecha de captura.
- **Extracción original:** lo que salió del procesamiento, antes de los retoques humanos.
- **Ajustes:** fecha, qué se cambió y un comentario («menos sal», «sin cebolla», «le gustó el limón», «quedó seco»).
- Un ajuste puede **aplicarse a la ficha vigente**. El origen no se pisa: siempre se puede ver de dónde salió.

### 6.3 Estados

| Estado | Significado |
| --- | --- |
| Borrador | Recién importada o empezada a mano. Falta revisarla. |
| Para probar | Revisada y compatible con su perfil, todavía no cocinada. |
| Habitual | Ya salió bien y ella la acepta. Entra primero en las sugerencias. |
| Archivada | Dejó de usarse. No se borra: se puede recuperar. |

Estrellas y favorito miden cosas distintas.

- **Estrellas:** qué tanto le gustó o qué tan bien funcionó la última vez.
- **Favorito:** «quiero volver a esta». Puede tener pocas estrellas y aun así quedar marcada para retocar, o muchas estrellas y ser favorita.

### 6.4 Ingredientes comparables

Las compras y los precios cruzan ingredientes por clave y unidad. Si una ficha dice «cebolla», otra «cebollas» y otra «cebolla morada», la lista no puede adivinar que las dos primeras son la misma cosa. La normalización se hace al guardar la ficha, desde la etapa 1, aunque la lista de compras llegue después.

**Unidad cerrada.** El campo `unit` solo acepta:

| Valor | Se lee |
| --- | --- |
| `g` | g |
| `kg` | kg |
| `ml` | ml |
| `l` | l |
| `unit` | unidad |
| `tbsp` | cda |
| `tsp` | cdita |
| `cup` | taza |
| `to-taste` | a gusto |

Al importar, los alias habituales se traducen antes de mostrar la revisión: `gr`, `grs`, `gramo` y `gramos` → `g`; `kilo` → `kg`; `litro` y `lt` → `l`; `cucharada` → `tbsp`; `cucharadita` → `tsp`; `taza` → `cup`; `un`, `u` → `unit`; `al gusto` y `c/n` → `to-taste`. Si la unidad no entra en la lista, la línea queda marcada (`unitNeedsReview`) y no se guarda texto libre.

**Nombre.** Se guardan dos campos:

- `name`: el nombre que la persona confirmó y que se lee en la ficha («Cebolla»).
- `nameKey`: el mismo nombre en minúsculas, sin acentos y con espacios simples. Sirve para comparar. No se muestra.

«Cebolla» y «cebolla» comparten clave. «Cebolla» y «cebolla morada» no: son ingredientes distintos. La app no singulariza sola (`cebollas` no se convierte en `cebolla` por código), porque en español eso se come palabras.

**Al editar**, el nombre ofrece los que ya existen en recetas, despensa y precios. Elegir una sugerencia copia su `name` y su `nameKey`. Escribir uno nuevo crea la clave al guardar. Durante la revisión de una importación, si el texto crudo normaliza cerca de uno ya guardado (mismo `nameKey`, o un plural evidente del que ya existe), se sugiere el nombre guardado. La persona acepta o lo deja como está.

**Al sumar compras o buscar un precio**, la coincidencia es `nameKey` + `unit`. `to-taste` no suma cantidades: ocupa un solo renglón, sin número.

## 7. Funciones

### 7.1 Capturar y procesar una receta

Es la función principal. Entra una receta cruda y sale una ficha revisable.

**Entradas**

- Texto copiado y pegado (WhatsApp, Instagram, un documento, un mensaje). Este camino se resuelve en el teléfono y es el primero de la etapa 2.
- URL de una página de receta. El navegador no puede descargar el HTML de otro sitio (CORS). Un puente mínimo pide la página y devuelve el HTML. No lo guarda.
- En el celular, compartir un enlace o un texto desde el navegador hacia la app, cuando el sistema lo permita (etapa 6). El enlace usa el mismo puente. El texto compartido se procesa en el teléfono.

**Procesamiento, en este orden**

1. **Traer la página, si hay URL.** El puente solo acepta `https`, con tiempo de espera y tamaño máximo de respuesta. Devuelve el HTML y se olvida. El teléfono sigue desde ahí.
2. **Lectura en el teléfono, sin IA.** Si la página publica datos de receta estructurados (el formato habitual `schema.org/Recipe` en JSON-LD), se leen título, ingredientes, pasos, tiempos, porciones e imagen.
3. **Limpieza en el teléfono.** Si no hay datos estructurados, se extrae el texto principal y se descarta el resto (publicidad, vida del autor, comentarios).
4. **IA, solo si hace falta.** Texto desordenado, un pie de foto, una receta narrada o pasos imposibles de separar. Otro puente, también sin memoria, envía solo ese texto a Gemini Flash y exige la respuesta con el esquema JSON de la extracción (nombre, tiempos, porciones, ingredientes en cantidad / unidad / nombre, pasos cortos). La clave del modelo vive en el puente, nunca en la app. Hay un tope de tamaño del texto y una sola llamada por intento. Si la respuesta no cumple el esquema, no se inventa la ficha: queda el texto crudo para armarla a mano.
5. **Normalizar en el teléfono.** Unidades al catálogo cerrado, `nameKey`, y marcas de duda donde la unidad o el corte del ingrediente no cierran.
6. **Contraste local con el perfil.** Los ingredientes se clasifican en compatible, a adaptar o sin datos. Las sustituciones son sugerencias. No se reescriben solas.

**Revisión humana**

La ficha llega en borrador, con marcas en lo que fue inferido (un tiempo estimado, un paso resumido, un ingrediente partido con duda, una unidad fuera de catálogo, un nombre parecido a uno ya guardado). Quien planifica corrige, acepta o descarta adaptaciones, elige unidades y nombres, y recién ahí la pasa a «para probar».

También se puede crear una ficha a mano, con los mismos campos, para las comidas que ya conocen y no tienen enlace. El alta manual ya usa el selector de unidades y el autocompletado de nombres: es parte de la etapa 1.

### 7.2 Catálogo

- Lista buscable por nombre de receta y por nombre de ingrediente (`name` y `nameKey`).
- Filtros: comida, tiempo máximo, estado, favoritos, estrellas mínimas, «solo compatibles con su perfil».
- Orden útil: habituales y favoritas primero; después por estrellas y por uso reciente.
- Abrir una ficha, editarla, archivarla, puntuarla y marcar favorito.
- Desde una ficha: cocinar, ponerla en la agenda, o sumarla a la próxima lista de compras.

### 7.3 Agenda

Tres escalas de la misma información.

- **Día.** Desayuno, almuerzo, cena y colación. Se ve qué hay hoy y qué hueco falta. Es la vista de «cuando tenga tiempo».
- **Semana.** Asignar fichas a cada comida. Repetir una comida. Dejar un día liviano a propósito. Copiar la semana anterior como punto de partida.
- **Mes.** Ver densidad: días cubiertos, repetición de las mismas recetas, huecos. No es un calendario de eventos; es el mapa de cómo está comiendo el mes.

Acción clave en el día, pensada para ella:

**Tengo … minutos.** Elige 15, 30 o 60. La app muestra habituales y favoritas que entran en ese tiempo, compatibles con su perfil, y —si la despensa está cargada— las que se pueden hacer con lo que ya hay. La despensa compara por `nameKey` y unidad.

Planificar también permite elegir comidas todavía no fechadas («las próximas cuatro cenas») para disparar la lista de compras sin obligar a completar el mes.

Registrar «la hicimos» o «no se hizo» alimenta las estadísticas y, si se hizo, invita a poner estrellas y un ajuste.

### 7.4 Compras

1. Se eligen comidas: las de un rango de la agenda (por ejemplo la semana) o una selección suelta de fichas.
2. La app despliega los ingredientes de la ficha vigente (ya adaptada, no la original).
3. Suma cantidades cuando coinciden `nameKey` y `unit` (dos veces «200 g» de la misma clave → 400 g). Si la unidad cambia («1 unidad» de cebolla y «100 g» de la misma clave), deja los renglones separados para que la persona los una. `to-taste` no suma.
4. Resta lo marcado en la despensa, también por `nameKey` y unidad.
5. Agrupa por zona de compra: verdulería, almacén, lácteos y huevos, congelados, otros.
6. Permite sumar un ítem suelto que no viene de una receta, con la misma unidad cerrada y el mismo autocompletado.
7. En el súper, cada ítem se tilda con un control grande.
8. Al cerrar la lista se puede cargar el precio pagado. Eso actualiza el costo de referencia de esa clave y esa unidad, y el gasto.

La despensa es una lista simple de lo que ya hay en casa, con cantidad aproximada. No es un inventario de depósito.

### 7.5 Costos y presupuesto

Sirve para mirar el gasto de comer, no para llevar la contabilidad de la casa. Toda esta vista pertenece al modo planificación.

- Los montos se guardan como enteros en centavos de peso.
- En pantalla se leen en pesos argentinos, con punto de miles y coma decimal: `$ 1.250,00`.
- Los totales de una lista, del gasto del período y del presupuesto se redondean al peso, para leerlos de un vistazo. El precio unitario conserva los centavos.
- Cada ingrediente puede tener un **precio de referencia** (el último pagado) para su `nameKey` y su `unit`.
- Una ficha muestra costo estimado y costo por porción. Si faltan precios, lo dice: «costo incompleto», y no inventa un total cerrado.
- Una lista de compras muestra el estimado antes de salir y el gastado al cerrarla.
- Hay un **presupuesto** semanal o mensual, definido por el hogar.
- La vista de gastos compara presupuesto contra lo gastado en el período, con el desvío en pesos.
- El historial son las listas cerradas y, si hace falta, un gasto manual de comida («compré pan»).

**Quién lo ve.** Un interruptor «Modo planificación», guardado en ese aparato y fuera del archivo de respaldo. Apagado, Hoy y Cocinar no muestran precios, presupuesto ni entrada a Gastos. Prendido, Gastos se abre desde Compras y la ficha puede mostrar su costo. El teléfono de ella puede quedar apagado en ese interruptor y el del adulto prendido, aunque compartan el mismo respaldo.

### 7.6 Estadísticas simples

Entran en la vista de planificación, no en la de cocinar. Números del período (semana y mes):

- Comidas previstas y comidas hechas.
- Recetas distintas usadas (variedad).
- Las más repetidas y las mejor puntuadas.
- Gasto contra presupuesto, solo con el modo planificación activo.

No hay rankings ni metas de peso. Si un número ayuda a notar que va siempre la misma comida, se muestra; no se acompaña de un juicio.

### 7.7 Respaldo

En configuración, desde la etapa 1:

- **Exportar respaldo** descarga un `.json` con versión de esquema, fecha, perfil, recetas, agenda, despensa, listas, precios y gastos.
- **Importar respaldo** avisa que va a reemplazar lo que hay en ese navegador y, si se confirma, lo reemplaza.
- El archivo no incluye el interruptor de modo planificación ni otros gustos de pantalla de ese aparato.
- Una versión vieja del archivo se puede leer: los campos que todavía no existían llegan vacíos. Una versión más nueva que la app no conoce se rechaza con un mensaje claro, sin pisar los datos.

## 8. Recorridos principales

### Traer una receta

1. Toca importar.
2. Pega el texto, o pega la URL (la URL pasa por el puente y vuelve como HTML).
3. Espera el procesamiento en el teléfono y, si hizo falta, la llamada al puente de IA.
4. Revisa la ficha, las marcas de duda, las unidades y los ingredientes a adaptar. Acepta los nombres que la app reconoce del catálogo.
5. Corrige y guarda como «para probar».

### Ella va a comer ahora

1. Abre la app. El modo planificación está apagado: no ve precios.
2. Toca el tiempo que tiene.
3. Elige una habitual o favorita.
4. Sigue un paso por pantalla, con texto grande.
5. Al terminar, pone estrellas y, si quiere, una frase de ajuste.

### Armar la semana y comprar

1. En la semana, asigna comidas.
2. Pide la lista de ese rango.
3. Revisa cantidades ya sumadas por ingrediente y unidad, tacha lo que la despensa cubre y agrega extras.
4. En el súper, tilda ítems.
5. Cierra la lista con los precios que quiera anotar.
6. Con el modo planificación activo, en gastos ve si la semana entra en el presupuesto.

### Perfeccionar una ficha

1. Después de cocinar, queda un ajuste pendiente («sin morrón», «10 minutos más»).
2. Quien planifica lo aplica a la ficha vigente. Si cambia un ingrediente, elige unidad y nombre como en cualquier edición.
3. La próxima vez que se agenda o se compra, se usa esa versión.
4. El texto de origen sigue disponible.

### Pasar el repertorio a otro teléfono

1. En configuración, exporta el respaldo.
2. Envía el archivo.
3. En el otro teléfono, importa y confirma el reemplazo.
4. Ahí están las fichas, la agenda, la despensa y los precios. El modo planificación queda como estaba en ese aparato.

## 9. Experiencia: celular primero, escritorio después

Aplicación web responsive, instalable en la pantalla de inicio del teléfono. Un solo producto para el navegador del celular y el del escritorio. El nombre visible es Vegetariana.

### Celular

Barra inferior con cuatro destinos:

| Destino | Contenido |
| --- | --- |
| Hoy | Comidas del día, huecos, y «tengo … minutos». Sin precios. |
| Recetas | Catálogo, búsqueda y filtros. |
| Agenda | Día, semana y mes. |
| Compras | Lista activa y acceso a despensa. Gastos, solo con el modo planificación activo. |

Importar es el botón principal, visible en Hoy y en Recetas. No ocupa un quinto ítem fijo.

**Modo cocinar:** un paso a la vez, tipografía grande, botón siguiente amplio, la pantalla no se apaga sola mientras está abierto. Los ingredientes se consultan en una sola vista antes de empezar. Sin precios.

**Modo súper:** lista por zona, casillas grandes, buscador de ítem por si la lista es larga.

**Configuración:** perfil de gustos, exportar e importar respaldo, e interruptor de modo planificación. Se abre desde la app; no ocupa un lugar de la barra inferior.

El perfil de gustos, las estadísticas y el presupuesto se abren desde Agenda, Compras o Configuración. No compiten con «qué como ahora».

### Escritorio

Misma información, otro acomodo a partir de un ancho de escritorio:

- Agenda semanal en columnas, con la ficha al lado.
- Catálogo en lista y detalle en paralelo.
- Importar en un panel donde se ve el texto original y la ficha resultante juntos.

No hay funciones exclusivas de escritorio. Lo que no se puede hacer en el teléfono, no existe.

### Criterios de interfaz

- Un gesto principal por pantalla.
- Controles tocables con el pulgar, también con las manos ocupadas o mojadas en la cocina.
- Textos de interfaz en español, frases cortas.
- Los estados vacíos explican el siguiente paso («Todavía no hay comidas hoy» + elegir una receta).
- La unidad se elige de una lista, no se escribe. El nombre del ingrediente se puede escribir, y mientras se escribe aparecen los ya guardados.

Identificación de acciones en la interfaz, cuando se construya: `data-action` en verbo-entidad, en inglés, solo en controles que disparan lógica. El detalle vive en la convención del proyecto; este documento no rediseña componentes visuales por adelantado.

## 10. Información que se guarda

Nombres de campos en inglés, como va a quedar el código. El significado está en español.

Hay dos lugares distintos:

- **IndexedDB `vegetariana`:** todo el hogar. Es lo que viaja en el respaldo.
- **Ajuste del aparato:** el interruptor de modo planificación. No viaja en el respaldo.

### HouseholdProfile

| Campo | Significado |
| --- | --- |
| `dietBoundary` | Límite alimentario. Inicial: sin carnes ni pescados; huevos y lácteos permitidos. |
| `excludedFoods` | Excluidos siempre. Cada ítem guarda `name` y `nameKey`. |
| `dislikedFoods` | Rechazos de gusto (verduras, sabores, texturas). Misma forma. |
| `likedFoods` | Preferencias para sugerir. Misma forma. |
| `avoidedPreparations` | Formas de cocción o de presentación que no quiere. |
| `typicalMinutes` | Tiempo habitual entre semana. |
| `defaultServings` | Porciones al crear una ficha. Inicial: 1. |
| `budget` | Monto en centavos y período (`week` o `month`). |

### Recipe

| Campo | Significado |
| --- | --- |
| `id` | Identificador. |
| `title` | Nombre. |
| `mealType` | desayuno, almuerzo, cena, colación. |
| `servings` | Porciones de la ficha vigente. |
| `prepMinutes`, `cookMinutes`, `totalMinutes` | Tiempos. |
| `ingredients` | Lista de ítems estructurados. |
| `steps` | Pasos vigentes, en orden. |
| `equipment` | Útiles imprescindibles. |
| `plateTags` | `protein`, `vegetable`, `carb`. |
| `adaptationNote` | Resumen de cómo se alejó del original. |
| `status` | `draft`, `to-try`, `staple`, `archived`. |
| `rating` | Estrellas 1–5, o vacío si nunca se puntuó. |
| `favorite` | Sí o no. |
| `source` | `paste`, `url` o `manual`, con `url` y fecha si aplica. |
| `sourceSnapshot` | Texto o extracción original, intacta. |
| `adjustments` | Historial de ajustes. |

### IngredientLine

`quantity`, `unit`, `name`, `nameKey`, `optional`, `profileMatch` (`compatible`, `adapt`, `unknown`), `unitNeedsReview`, `note`.

`unit` es una de: `g`, `kg`, `ml`, `l`, `unit`, `tbsp`, `tsp`, `cup`, `to-taste`.

### Adjustment

`date`, `summary`, `applied` (si ya pasó a la ficha vigente).

### MealPlanEntry

`date`, `slot` (desayuno, almuerzo, cena, colación), `recipeId`, `servings`, `outcome` (`planned`, `cooked`, `skipped`).

### PantryItem

`name`, `nameKey`, `quantity`, `unit`, `updatedAt`.

### ShoppingList

`id`, `status` (`open`, `closed`), rango o recetas de origen, `items`, `estimatedTotal`, `spentTotal`, `closedAt`. Los totales, en centavos.

### ShoppingItem

`name`, `nameKey`, `quantity`, `unit`, `section`, `checked`, `fromRecipeIds`, `unitPrice`, `lineTotal`. Precios en centavos.

### IngredientPrice

`nameKey`, `displayName`, `unit`, `price`, `updatedAt`. Último precio conocido para esa clave y esa unidad. `price` en centavos.

### Expense

Sale de una lista cerrada o de una carga manual: `date`, `amount`, `note`, `shoppingListId` opcional. `amount` en centavos.

### BackupFile

| Campo | Significado |
| --- | --- |
| `schemaVersion` | Entero. La primera versión es `1`. |
| `exportedAt` | Fecha de exportación. |
| `profile` | `HouseholdProfile`. |
| `recipes` | Lista de `Recipe`. |
| `mealPlan` | Lista de `MealPlanEntry`. |
| `pantry` | Lista de `PantryItem`. |
| `shoppingLists` | Lista de `ShoppingList`. |
| `prices` | Lista de `IngredientPrice`. |
| `expenses` | Lista de `Expense`. |

### DeviceSettings

Fuera del respaldo. `planningMode`: sí o no. Inicial: no.

### Extracción que debe devolver la IA

El puente valida este esquema antes de entregar el borrador al teléfono. Campos de más se descartan. Si falta la forma, la llamada se considera fallida.

- `title` (texto)
- `servings` (número, o vacío)
- `prepMinutes`, `cookMinutes`, `totalMinutes` (número, o vacío)
- `ingredients[]`: `quantity` (número o vacío), `unitText` (texto crudo, tal como vino), `name` (texto), `optional` (sí o no)
- `steps[]` (textos, en orden)
- `inferredFields[]` (qué campos estimó el modelo)

`unitText` se normaliza en el teléfono al catálogo de `unit`. El modelo no elige el enum: así un alias raro sigue siendo revisable.

## 11. Orden de construcción

Cada etapa se puede usar en el teléfono antes de empezar la siguiente.

| Etapa | Qué queda funcionando | Por qué en este orden |
| --- | --- | --- |
| 1. Base | Perfil de gustos, ficha manual con unidades cerradas y autocompletado de nombres, catálogo, estrellas, favoritos, modo cocinar, IndexedDB, exportar e importar JSON, interruptor de modo planificación (aún sin precios que mostrar). | Sin ficha, sin perfil y sin una forma estable de nombrar ingredientes, lo que viene después no tiene dónde caer. El respaldo evita perder ese repertorio al cambiar de teléfono. |
| 2. Importar | Pegar texto en el teléfono. URL mediante el puente que solo descarga el HTML. IA de respaldo mediante el puente a Gemini Flash, con esquema JSON. Revisión, unidades y adaptación al perfil. | Es la puerta de entrada del repertorio. Pegar texto funciona aunque el puente de URL todavía no esté publicado. |
| 3. Agenda | Día, semana y «tengo … minutos». El mes puede esperar a la etapa 6 si hace falta recortar. | Conecta el repertorio con el momento en que ella tiene tiempo. |
| 4. Compras | Elegir comidas, lista agrupada por `nameKey` y unidad, despensa, tildar en el súper. | Recién tiene sentido cuando las comidas próximas existen. |
| 5. Costos | Precios por clave y unidad, costo por ficha, presupuesto, gasto del período. Visibles solo con el modo planificación activo. | Se apoya en las listas y en los ingredientes ya normalizados. |
| 6. Mirada larga | Mes, estadísticas, pulido del escritorio y compartir un enlace o un texto desde el navegador del celular. | Completa la definición sin bloquear el uso diario. |

Los dos puentes se publican en la etapa 2. No tienen base de datos ni usuarios. La app de la etapa 1 funciona entera sin ellos.

## 12. Fuera de esta aplicación

- Red social, comentarios públicos o descubrir recetas de otras personas.
- Conteo de calorías, dietas de déficit o seguimiento de peso.
- Registro de sueño. Dormir mucho explica por qué las comidas tienen que ser cortas; no es una función.
- Cuentas, sincronización en vivo entre teléfonos, varios hogares, supermercado online o pago dentro de la app.
- Un servidor que guarde recetas, perfil o gastos. Los puentes de importación no son ese servidor.
- Sustituir el criterio de una nutricionista. Las etiquetas de plato orientan al adulto; no diagnostican.

## 13. Cómo sabemos que sirve

- Ella elige una comida compatible y abre el primer paso en menos de un minuto, sin ver precios.
- Una ficha guardada solo tiene unidades del catálogo cerrado, y cada ingrediente tiene `nameKey`.
- Al editar, escribir «ceb» ofrece la cebolla ya guardada, si existe.
- Un texto pegado queda en ficha borrador, con ingredientes separados y pasos cortos, en un solo intento de importación.
- Una URL llega a esa misma revisión pasando por el puente, y el perfil no sale del teléfono.
- Si la IA responde fuera del esquema, la persona sigue teniendo el texto crudo para cargarlo a mano.
- Los rechazos del perfil aparecen marcados antes de guardar.
- Un ajuste aplicado cambia la próxima lista de compras, no solo una nota suelta.
- La semana planificada produce una lista agrupada por ingrediente y unidad, sin reescribir a mano.
- El adulto, con el modo planificación activo, ve el gasto del período al lado del presupuesto, con los costos incompletos señalados y los totales al peso.
- Un respaldo exportado en un teléfono se importa en otro y aparecen las mismas fichas, la agenda, la despensa y los precios.
- En el teléfono se puede cocinar y comprar. En el escritorio se puede planificar sin perder ninguna de esas dos tareas.

## 14. Decisiones que este documento ya toma

- Es una PWA en Next.js, hospedada en Amplify, y la misma dirección se abre dentro de una APK Android. El nombre visible es Vegetariana; el identificador de código es `vegetariana`.
- Hay un hogar compartido. Quien entra primero lo crea y queda como dueño. La otra persona se suma con un código. Cada aparato queda pendiente hasta que el dueño lo aprueba; el primer aparato del dueño entra aprobado.
- Los datos del hogar viven en Postgres de Amplify, con permisos por hogar. El ingreso es correo y contraseña, y Auth0 entra por OIDC en cuanto exista el tenant. El respaldo JSON sigue sirviendo para copiar el repertorio.
- El modo planificación es un ajuste del aparato. Hoy y Cocinar no muestran precios ni presupuesto.
- La receta vigente es la adaptada. El origen se conserva aparte.
- La unidad del ingrediente es un catálogo cerrado. El nombre se compara por `nameKey`. Las compras y los precios cruzan `nameKey` + `unit`.
- La IA es respaldo. Lo estructurado de la página se lee en el teléfono, después de que un puente trae el HTML. El puente de IA es Gemini Flash, con salida atada al esquema de extracción, y la clave no está en la app.
- A la IA solo se envía el texto de la receta.
- Las cantidades de la lista de compras se suman únicamente cuando coinciden la clave del ingrediente y la unidad.
- Los montos se guardan en centavos. En pantalla, `$ 1.250,00`. Los totales de resumen se redondean al peso.
- Un costo al que le faltan precios se muestra incompleto.

## 15. Decisiones cerradas

Quedaron así para poder construir. Cambiar una implica tocar este documento antes que el código.

| # | Decisión | Cierre |
| --- | --- | --- |
| 1 | Nombre | **Vegetariana** en la interfaz. Slug `vegetariana` en código, IndexedDB y respaldo. |
| 2 | Uno o dos teléfonos | Misma base, dos aparatos. El segundo entra con el código del hogar y queda pendiente de aprobación. |
| 3 | Respaldo | Exportar `.json` del repertorio. La copia viva está en la base. |
| 4 | Servicio de IA | Puente serverless a **Gemini Flash**, con JSON Schema estricto de la extracción. La app rechaza una respuesta que no cumple el esquema. La clave queda en el puente. |
| 5 | Moneda y formato | Peso argentino. Miles con punto y decimales con coma (`$ 1.250,00`). Persistencia en centavos. Totales de resumen redondeados al peso. |
| 6 | Visibilidad del presupuesto | Hoy y Cocinar ocultan precios y presupuesto. El adulto entra a Gastos desde Compras con el interruptor «Modo planificación». El interruptor no viaja en el respaldo. |

No quedan decisiones abiertas que bloqueen la etapa 1 ni la etapa 2.

## 16. Plataforma

La aplicación corre en el navegador y, con la APK, en Android. Las dos usan el sitio hospedado, así que ven la misma base.

- Next.js, instalable como PWA.
- Amplify Gen 3: hosting en `preview` y Postgres con ingreso.
- Auth0: botón «Continuar con Auth0». Falta el tenant (dominio, client id y secreto `AUTH0_CLIENT_SECRET`). El callback del proveedor es `<backend>/auth/callback/auth0`. Hasta entonces se entra con correo y contraseña.
- APK: proyecto Capacitor en `android/`. Se arma con `CAPACITOR_SERVER_URL` apuntando a la URL hospedada, así el teléfono registrado usa la misma sesión y la misma base.
- Un aparato nuevo del dueño entra aprobado. Uno de otra persona del hogar queda pendiente hasta que el dueño lo aprueba en Ajustes.
