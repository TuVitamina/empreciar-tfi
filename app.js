"use strict";

const vidaCategorias = [
  "Vivienda", "Alimentación", "Transporte", "Salud", "Educación y formación",
  "Comunicación y tecnología", "Indumentaria y cuidado personal", "Ocio y recreación",
  "Gastos financieros", "Ahorro, inversiones y previsión", "Otros / varios"
];
const costosCategorias = {
  Fijo: ["Alquiler del espacio / taller", "Agua", "Electricidad", "Gas", "Internet",
    "Amortización de máquinas y herramientas", "Contador / gestoría", "Hosting web y dominio",
    "Impuestos y tasas fijas", "Legales y propiedad intelectual", "Mantenimiento de equipamiento",
    "Materiales de embalaje de stock mensual", "Monotributo / régimen impositivo", "Seguros",
    "Plataformas, software y sistemas de cobro", "Remuneraciones", "Otros gastos fijos"],
  Variable: ["Comisiones de venta y cobro", "Comisiones a intermediarias", "Capacitaciones prorrateadas",
    "Embalaje por unidad", "Envíos y traslados por venta", "Horas de trabajo directo", "Horas indirectas",
    "Trabajo tercerizado", "Impuestos sobre la facturación", "Insumos directos por unidad",
    "Libros y suscripciones profesionales", "Materias primas", "Mentorías y asesorías",
    "Mermas y desperdicios", "Percepciones y retenciones", "Registro de propiedad intelectual",
    "Riesgo de incobrabilidad", "Colaboraciones eventuales", "Otros gastos variables"]
};

const pasos = [
  {
    titulo: "Costo de vida",
    objetivo: "Reconocer cuánto necesitás cubrir cada mes para sostener tu vida y por qué ese importe es el punto de partida de tus precios.",
    conceptos: "Clasificá tus gastos personales y del hogar. La app convierte cada importe a su equivalente mensual según la frecuencia. Para los gastos quincenales, cuenta dos pagos por mes.",
    actividad: "Registrá cada gasto con su categoría, importe y frecuencia. La fecha es opcional. Presioná «Sumar a la cuenta» para incorporarlo al listado y al total mensual.",
    reflexion: "¿Qué gasto solías dejar afuera al pensar cuánto necesitás ganar?",
    resultado: "Costo de vida mensual", clave: "vida", filas: "vida"
  },
  {
    titulo: "Costos operativos",
    objetivo: "Identificar cuánto cuesta sostener tu actividad creativa y distinguir sus costos fijos de los variables.",
    conceptos: "Los costos fijos se pagan aunque ese mes no vendas, como el alquiler del taller. Los variables cambian con el volumen de trabajo, como comisiones, envíos o insumos.",
    actividad: "Clasificá cada gasto operativo por tipo, elegí o escribí una categoría y anotá su importe. Marcá los pagos anuales para prorratearlos y presioná «Sumar a la cuenta».",
    reflexion: "¿Qué costos crecen cuando producís más? Revisá si ya cubriste tu remuneración en el módulo anterior o si algún material se cargará por unidad en el módulo 4. Contá cada importe una sola vez.",
    resultado: "Costo operativo mensual", clave: "operativos", filas: "operativos"
  },
  {
    titulo: "Tarifa mínima por hora",
    objetivo: "Calcular cuánto necesitás facturar por hora para cubrir tu costo de vida y los costos de tu emprendimiento.",
    conceptos: "Cada hora que cobrás cubre una parte de tus costos mensuales. Con el mismo total de costos, si podés facturar menos horas, tu tarifa mínima aumenta.",
    actividad: "Estimá las horas facturables promedio por día y cuántos días trabajás al mes. Multiplicamos los dos valores. Después, probá un margen y observá qué cambia.",
    reflexion: "¿Cuántas horas del último encargo pudiste facturar? ¿Qué cambió en tu tarifa cuando probaste con esa cantidad de horas?",
    resultado: "Tarifa mínima por hora", clave: "tarifa"
  },
  {
    titulo: "Precio base financiero",
    objetivo: "Construir un precio base financiero para cada producto o servicio a partir del valor de tu tiempo y sus materiales directos.",
    conceptos: "La fórmula del Kit multiplica las horas de la pieza o el encargo por la tarifa con margen del módulo 3 y suma los materiales directos. Este resultado es el punto de partida para decisiones de precio que también tendrán en cuenta el público y el mercado.",
    actividad: "Elegí producto o servicio y registrá nombre, descripción, horas y materiales por unidad. Si comprás insumos en cantidad, calculá el costo de la cantidad usada. Si no hay materiales directos, ingresá 0.",
    reflexion: "¿Qué cambiaría si una pieza te llevara más tiempo del que estimaste? Revisá que los materiales por unidad no estén incluidos también en tu tarifa.",
    resultado: "Precio base financiero por oferta", filas: "ofertas"
  }
];

const inicial = () => ({
  vida: [],
  operativos: [],
  horasDia: "", dias: "", margen: "30", notas: "", notasVida: "", notasOperativos: "",
  ofertas: [{ tipo: "Producto", nombre: "", descripcion: "", horas: "", materiales: "" }]
});
const caso = () => ({
  vida: [
    { categoria: "Vivienda", descripcion: "Alquiler y expensas", importe: "250000", frecuencia: "mensual" },
    { categoria: "Alimentación", descripcion: "Compras del mes", importe: "110000", frecuencia: "mensual" },
    { categoria: "Salud", descripcion: "Gastos de salud", importe: "60000", frecuencia: "mensual" }
  ],
  operativos: [
    { tipo: "Fijo", categoria: "Alquiler del espacio / taller", descripcion: "Espacio de trabajo", importe: "100000", frecuencia: "mensual" },
    { tipo: "Variable", categoria: "Comisiones de venta y cobro", descripcion: "Promedio mensual", importe: "20000", frecuencia: "mensual" }
  ],
  horasDia: "5", dias: "18", margen: "30", notas: "", notasVida: "", notasOperativos: "",
  ofertas: [{ tipo: "Producto", nombre: "Cuadernillo encuadernado a mano", descripcion: "Una pieza", horas: "2,5", materiales: "4500" }]
});

const porId = id => document.getElementById(id);
const moneda = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" });
const cantidad = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 });
const importe = valor => valor === null ? "—" : moneda.format(valor);
let datos = inicial();
const gastos = {
  vida: {
    nombre: "Gasto personal", titulo: "Distribución de tu costo de vida",
    frecuencias: ["anual", "semestral", "mensual", "quincenal"], notas: "notasVida",
    etiqueta: "Notas sobre tu costo de vida (opcional)",
    ejemplo: "Ejemplo: En marzo pago el seguro del auto. Voy a revisar si el importe cambió respecto del año pasado."
  },
  operativos: {
    nombre: "Gasto operativo", titulo: "Distribución de tus costos operativos",
    frecuencias: ["mensual", "anual"], notas: "notasOperativos",
    etiqueta: "Notas sobre tus costos operativos (opcional)",
    ejemplo: "Ejemplo: En agosto renuevo mi licencia de diseño. Voy a revisar si me conviene pagar el abono anual."
  }
};
function nuevaEdicion(grupo) {
  return { indice: null, borrador: {
    tipo: grupo === "operativos" ? "Fijo" : "", categoria: "", descripcion: "", importe: "", frecuencia: "mensual", fecha: ""
  } };
}
const ediciones = { vida: nuevaEdicion("vida"), operativos: nuevaEdicion("operativos") };
let actual = 0;
let completos = 0;

const paginas = {
  inicio: ["home-page", "home-title"],
  biblioteca: ["library-page", "library-title"],
  perfil: ["profile-page", "profile-title"],
  soporte: ["support-page", "support-title"],
  modulos: ["course-page", "step-title"]
};

const resumenModulos = [
  "Identificá cuánto necesitás para sostener tu vida cada mes.",
  "Ordená los costos fijos y variables de tu emprendimiento.",
  "Calculá cuánto tiene que cubrir cada hora facturable.",
  "Calculá un precio base para cada producto o servicio."
];
const simbolosModulos = ["♡", "▤", "◷", "$"];
const videoBienvenida = {
  titulo: "Tu precio también cuenta tu historia.",
  descripcion: "Empecemos por conocer cómo usar esta app.",
  video: null
};

const tutoriales = [
  {
    titulo: "Tu costo de vida como punto de partida",
    descripcion: "Entendé cómo se relaciona tu costo de vida con lo que necesitás cobrar. Mirá cómo registrar tus gastos, clasificarlos y prorratear los importes anuales.",
    video: null
  },
  {
    titulo: "Cómo ordenar tus costos operativos",
    descripcion: "Reconocé qué gastos sostienen tu emprendimiento. Mirá cómo distinguir los costos fijos de los variables y cómo revisar su peso en el total mensual.",
    video: null
  },
  {
    titulo: "Cómo calcular tu tarifa mínima por hora",
    descripcion: "Entendé por qué importa el tiempo que podés facturar. Mirá cómo cargar las horas y días de trabajo y cómo interpretar la diferencia entre la tarifa mínima y la tarifa con margen.",
    video: null
  },
  {
    titulo: "Cómo obtener tu precio base financiero",
    descripcion: "Entendé cómo se combinan tu tiempo y tus materiales. Mirá cómo cargar un producto o servicio e interpretar su ficha antes de definir el precio de venta.",
    video: null
  }
];

let perfil = leerPerfil();
let enPagina = "inicio";
const aprobados = new Set();

function leerPerfil() {
  try {
    return JSON.parse(localStorage.getItem("empreciar-perfil-v1")) ?? {};
  } catch {
    return {};
  }
}

function reflejarPerfil() {
  porId("profile-name").value = perfil.nombre ?? "";
  porId("profile-work").value = perfil.actividad ?? "";
}

function mostrarPagina(nombre, enfocar = true) {
  if (enPagina === "inicio" && nombre !== "inicio" && porId("welcome-video").querySelector("iframe")) {
    mostrarVideo("welcome-video", videoBienvenida, "h2");
  }
  if (enPagina === "modulos" && nombre !== "modulos" && porId("module-tutorial").querySelector("iframe")) {
    mostrarVideo("module-tutorial", tutoriales[actual], "h3");
  }
  enPagina = nombre;
  for (const [clave, [id]] of Object.entries(paginas)) porId(id).hidden = clave !== nombre;
  for (const enlace of document.querySelectorAll("[data-page]")) {
    if (enlace.dataset.page === nombre) enlace.setAttribute("aria-current", "page");
    else enlace.removeAttribute("aria-current");
  }
  actualizar();
  if (enfocar) porId(paginas[nombre][1]).focus();
}

function abrirModulo(indice) {
  if (location.hash === "#modulos") {
    mostrar(indice);
    mostrarPagina("modulos");
    return;
  }
  mostrar(indice, false);
  location.hash = "modulos";
}

function leerPagina(enfocar = true) {
  const hash = location.hash.slice(1);
  mostrarPagina(Object.hasOwn(paginas, hash) ? hash : "inicio", enfocar);
}

function agregarTarjeta(paso, indice) {
  const tarjeta = nodo("article", undefined, `module-card tema-${indice}`);
  const marca = nodo("span", simbolosModulos[indice], "card-symbol");
  marca.setAttribute("aria-hidden", "true");
  const estado = nodo("span", "", "module-state");
  estado.id = `estado-modulo-${indice}`;
  const cabeza = nodo("div", undefined, "module-card-top");
  cabeza.append(marca, estado);
  const titulo = nodo("h3", `${indice + 1}. ${paso.titulo}`);
  const boton = nodo("button", "Comenzar", "module-button");
  boton.id = `abrir-modulo-${indice}`;
  boton.type = "button";
  boton.setAttribute("aria-label", `Abrir ${paso.titulo}`);
  boton.addEventListener("click", () => abrirModulo(indice));
  tarjeta.append(cabeza, titulo, nodo("p", resumenModulos[indice]), boton);
  porId("module-cards").append(tarjeta);
}

function mostrarVideo(seccion, contenido, nivel) {
  const contenedor = porId(seccion);
  const idTitulo = `${seccion}-titulo`;
  const recursos = contenido.video;
  const titulo = nodo(nivel, contenido.titulo);
  titulo.id = idTitulo;
  contenedor.setAttribute("aria-labelledby", idTitulo);

  const texto = nodo("div", undefined, "video-texto");
  texto.append(titulo, nodo("p", contenido.descripcion));

  const espacio = nodo("div", undefined, "video-espacio");
  espacio.append(nodo("span", "▷", "video-simbolo"));
  espacio.firstElementChild.setAttribute("aria-hidden", "true");

  if (!recursos) {
    espacio.append(nodo("span", "Video pendiente de incorporar"));
    contenedor.replaceChildren(texto, espacio);
    return;
  }

  const reproducir = nodo("button", "Ver video");
  reproducir.type = "button";
  reproducir.setAttribute("aria-label", `Ver video: ${contenido.titulo}`);

  const enlace = nodo("a", "Abrir video en otra pestaña");
  enlace.href = recursos.enlace;
  enlace.target = "_blank";
  enlace.rel = "noopener noreferrer";
  texto.append(enlace);

  reproducir.addEventListener("click", () => {
    const visor = nodo("iframe");
    visor.title = contenido.titulo;
    visor.src = recursos.insertar;
    visor.allowFullscreen = true;
    visor.tabIndex = 0;
    espacio.replaceChildren(visor);
    espacio.classList.add("video-reproduccion");
    visor.focus();
  });
  espacio.append(reproducir);
  contenedor.replaceChildren(texto, espacio);
}

porId("profile-form").addEventListener("submit", evento => {
  evento.preventDefault();
  const nombre = porId("profile-name").value.trim();
  if (!nombre) {
    porId("profile-name").focus();
    return;
  }
  perfil = { nombre, actividad: porId("profile-work").value.trim() };
  let mensaje = "Perfil guardado en este navegador.";
  try {
    localStorage.setItem("empreciar-perfil-v1", JSON.stringify(perfil));
  } catch {
    mensaje = "El navegador bloqueó el guardado. Tu perfil está disponible durante esta sesión.";
  }
  reflejarPerfil();
  porId("profile-feedback").textContent = mensaje;
});

porId("profile-clear").addEventListener("click", () => {
  perfil = {};
  try {
    localStorage.removeItem("empreciar-perfil-v1");
    porId("profile-feedback").textContent = "Se borró el perfil de este navegador.";
  } catch {
    porId("profile-feedback").textContent = "Se borró el perfil de la sesión. El navegador bloqueó el acceso al perfil guardado.";
  }
  reflejarPerfil();
});
window.addEventListener("hashchange", () => leerPagina());

const botonMenu = porId("sidebar-toggle");

function presentarMenu(abierto) {
  porId("sidebar-panel").hidden = !abierto;
  document.body.classList.toggle("sidebar-collapsed", !abierto);
  botonMenu.setAttribute("aria-expanded", String(abierto));
  porId("sidebar-arrow").textContent = abierto ? "<" : ">";
  botonMenu.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
}

botonMenu.addEventListener("click", () => presentarMenu(botonMenu.getAttribute("aria-expanded") !== "true"));
botonMenu.closest("aside").addEventListener("keydown", evento => {
  if (evento.key === "Escape" && botonMenu.getAttribute("aria-expanded") === "true") {
    presentarMenu(false);
    botonMenu.focus();
  }
});

const logoLateral = porId("sidebar-logo-image");
function mostrarMarcaAlternativa() {
  logoLateral.hidden = true;
  porId("sidebar-logo-fallback").hidden = false;
}
logoLateral.addEventListener("error", mostrarMarcaAlternativa);
if (logoLateral.complete && !logoLateral.naturalWidth) mostrarMarcaAlternativa();

function nodo(tipo, texto, clase) {
  const elemento = document.createElement(tipo);
  if (texto !== undefined) elemento.textContent = texto;
  if (clase) elemento.className = clase;
  return elemento;
}

function crearCampo(host, estado, clave, etiqueta, opciones = {}) {
  const fila = nodo("div", undefined, "field");
  const nombre = nodo("label", etiqueta);
  const entrada = nodo(opciones.valores ? "select" : opciones.multilinea ? "textarea" : "input");
  entrada.id = `campo-${host.id}-${clave}`;
  nombre.htmlFor = entrada.id;
  if (opciones.valores) {
    for (const valor of opciones.valores) entrada.append(nodo("option", valor));
  }
  if (opciones.tipo) entrada.type = opciones.tipo;
  if (opciones.numero) entrada.inputMode = "decimal";
  if (opciones.requerido) entrada.required = true;
  if (opciones.ejemplo) entrada.placeholder = opciones.ejemplo;
  entrada.value = estado[clave] ?? "";
  fila.append(nombre, entrada);
  if (opciones.sugerencias) {
    const lista = nodo("datalist");
    lista.id = `${entrada.id}-lista`;
    for (const valor of opciones.sugerencias) {
      const item = nodo("option");
      item.value = valor;
      lista.append(item);
    }
    entrada.setAttribute("list", lista.id);
    fila.append(lista);
  }
  entrada.addEventListener("input", () => {
    estado[clave] = entrada.value;
    entrada.removeAttribute("aria-invalid");
    if (!porId("fields").querySelector('[aria-invalid="true"]')) porId("error").hidden = true;
    if (opciones.alCambiar) opciones.alCambiar();
    actualizar();
  });
  host.append(fila);
  return entrada;
}

function camposOferta(host, fila, indice) {
  const caja = nodo("fieldset", undefined, "registro");
  caja.id = `fila-${indice}`;
  caja.append(nodo("legend", `Producto o servicio ${indice + 1}`));
  const campo = (clave, etiqueta, opciones) => crearCampo(caja, fila, clave, etiqueta, opciones);
  campo("tipo", "Tipo", { valores: ["Producto", "Servicio"] });
  campo("nombre", "Nombre", { requerido: true });
  campo("descripcion", "Descripción", { multilinea: true });
  campo("horas", "Horas por unidad o encargo", { numero: true, requerido: true });
  campo("materiales", "Materiales por unidad ($)", { numero: true, requerido: true });
  if (datos.ofertas.length > 1) {
    const quitar = nodo("button", "Quitar este registro", "secondary");
    quitar.type = "button";
    quitar.addEventListener("click", () => {
      datos.ofertas.splice(indice, 1);
      mostrar(actual);
    });
    caja.append(quitar);
  }
  host.append(caja);
}

function enfocarGasto() {
  porId("campo-gasto-categoria").focus();
}

function mostrarFormularioGastos(host, grupo) {
  const config = gastos[grupo];
  const edicion = ediciones[grupo];
  const borrador = edicion.borrador;
  const caja = nodo("fieldset", undefined, "registro");
  caja.id = "gasto";
  caja.append(nodo("legend", edicion.indice === null ? config.nombre : `Editar ${config.nombre.toLowerCase()}`));
  const error = nodo("p", "", "error-gasto");
  error.setAttribute("role", "alert");
  const campo = (clave, etiqueta, opciones = {}) => crearCampo(caja, borrador, clave, etiqueta, {
    ...opciones, alCambiar: () => {
      error.textContent = "";
      opciones.alCambiar?.();
    }
  });
  if (grupo === "operativos") {
    campo("tipo", "Tipo de gasto", { valores: ["Fijo", "Variable"], alCambiar: () => {
      porId("campo-gasto-categoria-lista").replaceChildren(...costosCategorias[borrador.tipo].map(valor => {
        const opcion = nodo("option");
        opcion.value = valor;
        return opcion;
      }));
    } });
  }
  const categoria = campo("categoria", "Categoría", {
    sugerencias: grupo === "vida" ? vidaCategorias : costosCategorias[borrador.tipo], requerido: true
  });
  campo("descripcion", "Descripción");
  campo("fecha", "Fecha (opcional)", { tipo: "date" });
  const monto = campo("importe", "Importe ($)", { numero: true, requerido: true });
  campo("frecuencia", "Frecuencia del importe", { valores: config.frecuencias });
  const sumar = nodo("button", "Sumar a la cuenta", "sumar-gasto");
  sumar.type = "button";
  sumar.addEventListener("click", () => {
    if (!borrador.categoria.trim()) {
      error.textContent = "Elegí o escribí una categoría para el gasto.";
      categoria.focus();
      return;
    }
    if (mensualizar(borrador) === null) {
      error.textContent = "Ingresá un importe válido.";
      monto.focus();
      return;
    }
    const gasto = { ...borrador, categoria: borrador.categoria.trim(), descripcion: borrador.descripcion.trim() };
    if (edicion.indice === null) datos[grupo].push(gasto);
    else datos[grupo][edicion.indice] = gasto;
    ediciones[grupo] = nuevaEdicion(grupo);
    mostrar(actual, false);
    enfocarGasto();
    porId("notice").textContent = "La cuenta se actualizó.";
  });
  caja.append(sumar, error);
  if (edicion.indice !== null) {
    const cancelar = nodo("button", "Cancelar edición", "secondary");
    cancelar.type = "button";
    cancelar.addEventListener("click", () => {
      ediciones[grupo] = nuevaEdicion(grupo);
      mostrar(actual, false);
      enfocarGasto();
    });
    caja.append(cancelar);
  }
  host.append(caja);
  crearCampo(host, datos, config.notas, config.etiqueta, {
    multilinea: true, ejemplo: config.ejemplo
  });
}

function mostrarCuentaGastos(elemento, grupo) {
  elemento.replaceChildren(...datos[grupo].map((gasto, indice) => {
    const fila = nodo("div", undefined, "gasto-confirmado");
    const nombre = gasto.descripcion || gasto.categoria;
    const concepto = nodo("dt", nombre);
    const tipo = grupo === "operativos" ? gasto.tipo : "";
    concepto.append(nodo("small", [gasto.descripcion && gasto.categoria, tipo, gasto.frecuencia, gasto.fecha].filter(Boolean).join(" · ")));
    const monto = nodo("dd", `${importe(mensualizar(gasto))} por mes`);
    const editar = nodo("button", "Editar", "secondary");
    editar.type = "button";
    editar.setAttribute("aria-label", `Editar gasto: ${nombre}`);
    editar.addEventListener("click", () => {
      ediciones[grupo] = { borrador: { ...gasto }, indice };
      mostrar(actual, false);
      enfocarGasto();
    });
    const quitar = nodo("button", "Quitar", "secondary");
    quitar.type = "button";
    quitar.setAttribute("aria-label", `Quitar gasto: ${nombre}`);
    quitar.addEventListener("click", () => {
      const edicion = ediciones[grupo];
      datos[grupo].splice(indice, 1);
      if (edicion.indice === indice) ediciones[grupo] = nuevaEdicion(grupo);
      else if (edicion.indice !== null && edicion.indice > indice) edicion.indice -= 1;
      mostrar(actual, false);
      enfocarGasto();
      porId("notice").textContent = "Gasto quitado de la cuenta.";
    });
    concepto.append(editar, quitar);
    fila.append(concepto, monto);
    return fila;
  }));
}

function llenarLista(elemento, entradas) {
  elemento.replaceChildren(...entradas.map(([nombre, valor]) => {
    const fila = nodo("div");
    fila.append(nodo("dt", nombre), nodo("dd", valor));
    return fila;
  }));
}

const coloresGrafico = ["#bf5700", "#146966", "#664195", "#a12b4d", "#346192", "#627d29", "#9a6c14", "#345555"];
const porcentaje = new Intl.NumberFormat("es-AR", { style: "percent", maximumFractionDigits: 2 });

function mostrarDistribucion() {
  const grupo = pasos[actual].filas;
  const config = gastos[grupo];
  porId("cost-chart").hidden = !config;
  if (!config) return;
  porId("cost-chart-title").textContent = config.titulo;
  porId("cost-chart-filter").hidden = grupo !== "operativos";
  const atributo = grupo === "operativos" ? porId("cost-chart-group").value : "categoria";
  const segmentos = agruparCostos(datos[grupo], atributo);
  const positivos = segmentos.filter(segmento => segmento.valor > 0);
  const imagen = porId("cost-chart-pie");
  const aviso = porId("cost-chart-empty");
  imagen.hidden = positivos.length === 0;
  aviso.hidden = positivos.length > 0;
  aviso.textContent = segmentos.length ? "La cuenta suma $0. El gráfico aparece cuando sumás un importe mayor que cero." : "Sumá un gasto a la cuenta para ver cómo se distribuyen tus costos.";
  let inicio = 0;
  const capas = [];
  const filas = segmentos.map((segmento, indice) => {
    const color = coloresGrafico[indice] ?? `hsl(${Math.round(indice * 137.5) % 360} 55% 43%)`;
    if (segmento.valor > 0) {
      const fin = capas.length === positivos.length - 1 ? 100 : inicio + segmento.proporcion * 100;
      capas.push(`${color} ${inicio}% ${fin}%`);
      inicio = fin;
    }
    const fila = nodo("div");
    const etiqueta = nodo("dt", segmento.etiqueta);
    etiqueta.style.setProperty("--segment-color", color);
    fila.append(etiqueta, nodo("dd", `${importe(segmento.valor)} · ${porcentaje.format(segmento.proporcion)}`));
    return fila;
  });
  imagen.style.background = capas.length ? `conic-gradient(${capas.join(", ")})` : "";
  porId("cost-chart-legend").replaceChildren(...filas);
}

porId("cost-chart-group").addEventListener("change", mostrarDistribucion);

function mostrarTarjetas(elemento, resultados) {
  elemento.replaceChildren(...resultados.ofertas.filter(oferta => oferta.nombre.trim() || oferta.precio !== null).map(oferta => {
    const tarjeta = nodo("article", undefined, "tarjeta-oferta");
    tarjeta.append(nodo("h3", oferta.nombre.trim() || oferta.tipo));
    if (oferta.descripcion.trim()) tarjeta.append(nodo("p", oferta.descripcion));
    const detalle = nodo("dl");
    llenarLista(detalle, [
      [oferta.tipo, importe(oferta.precio)], ["Tarifa por hora aplicada", importe(resultados.tarifaMargen)],
      ["Valor del tiempo", importe(oferta.trabajo)], ["Materiales por unidad", importe(oferta.materiales)]
    ]);
    tarjeta.append(detalle);
    return tarjeta;
  }));
}

function primerError(indice) {
  const paso = pasos[indice];
  if (gastos[paso.filas]) {
    return datos[paso.filas].length ? null : ["campo-gasto-categoria", "Sumá al menos un gasto a la cuenta para continuar."];
  }
  if (paso.filas === "ofertas") {
    for (const [i, fila] of datos.ofertas.entries()) {
      const id = clave => `campo-fila-${i}-${clave}`;
      if (!fila.nombre.trim()) return [id("nombre"), "Escribí el nombre del producto o servicio."];
      if (leerNumero(fila.horas) === null) return [id("horas"), "Ingresá las horas por unidad o encargo."];
      if (leerNumero(fila.materiales) === null) return [id("materiales"), "Ingresá el costo de materiales por unidad. Si no hay, ingresá 0."];
    }
  } else {
    const horas = leerNumero(datos.horasDia);
    const dias = leerNumero(datos.dias);
    const margen = leerNumero(datos.margen);
    if (!(horas > 0 && horas <= 24)) return ["campo-fields-horasDia", "Ingresá entre 0,01 y 24 horas facturables por día."];
    if (!Number.isInteger(dias) || dias < 1 || dias > 31) return ["campo-fields-dias", "Ingresá una cantidad entera de días entre 1 y 31."];
    if (margen === null || margen >= 100) return ["campo-fields-margen", "Ingresá un margen desde 0 % y menor que 100 %."];
  }
  return null;
}

function actualizar() {
  const r = calcular(datos);
  const paso = pasos[actual];
  const maximo = pasos.findIndex((_, indice) => primerError(indice));
  const ultimoAccesible = maximo < 0 ? pasos.length - 1 : maximo;
  [...porId("steps").querySelectorAll("button")].forEach((boton, indice) => {
    const bloqueado = indice > Math.min(ultimoAccesible, completos);
    const finalizado = aprobados.has(indice) && (maximo < 0 || indice < maximo);
    boton.disabled = bloqueado;
    const tarjetaBoton = porId(`abrir-modulo-${indice}`);
    tarjetaBoton.disabled = bloqueado;
    tarjetaBoton.textContent = bloqueado ? "Completá el módulo anterior" : finalizado ? "Revisar módulo" : "Comenzar";
    const estado = porId(`estado-modulo-${indice}`);
    estado.textContent = finalizado ? "Completado" : "";
    if (indice === actual && enPagina === "modulos" && porId("summary").hidden) boton.setAttribute("aria-current", "step");
    else boton.removeAttribute("aria-current");
  });
  const progreso = [...aprobados].filter(indice => maximo < 0 || indice < maximo).length;
  porId("course-progress").value = progreso;
  porId("progress-text").textContent = `${progreso} de ${pasos.length} módulos completados`;
  porId("value").hidden = actual === 3;
  porId("value").textContent = importe(r[paso.clave] ?? null);
  const grupo = paso.filas;
  const esGasto = Boolean(gastos[grupo]);
  const tieneGastos = esGasto && datos[grupo].length > 0;
  porId("breakdown").hidden = !tieneGastos;
  porId("expense-list-title").hidden = !tieneGastos;
  if (esGasto) {
    porId("interpretation").textContent = tieneGastos ? "Total mensual de los gastos que sumaste a la cuenta." : "";
    mostrarCuentaGastos(porId("breakdown"), grupo);
  }
  mostrarDistribucion();
  if (actual === 2) {
    porId("tarifa-costo-vida").textContent = importe(r.vida);
    porId("tarifa-costo-operativo").textContent = importe(r.operativos);
    porId("tarifa-costo-total").textContent = importe(r.mensual);
    porId("tarifa-horas").textContent = r.horasMes === null ? "—" : cantidad.format(r.horasMes);
    porId("tarifa-diferencia").textContent = importe(r.diferencia);
    porId("tarifa-diario").textContent = importe(r.diario);
    porId("tarifa-margen-importe").textContent = importe(r.tarifaMargen);
  }
  mostrarTarjetas(porId("cards"), actual === 3 ? r : { ofertas: [] });
  porId("cards").hidden = actual !== 3;
  return r;
}

function mostrar(indice, enfocar = true) {
  actual = indice;
  const paso = pasos[indice];
  porId("summary").hidden = true;
  porId("workspace").hidden = false;
  porId("step-count").textContent = `Módulo ${indice + 1} de ${pasos.length}`;
  porId("step-title").textContent = paso.titulo;
  porId("step-help").textContent = paso.objetivo;
  porId("concepts").textContent = paso.conceptos;
  porId("activity").textContent = paso.actividad;
  mostrarVideo("module-tutorial", tutoriales[indice], "h3");
  porId("reflection").textContent = paso.reflexion;
  porId("result-title").textContent = paso.resultado;
  for (const id of ["tarifa-guia", "tarifa-referencias", "tarifa-con-margen"]) {
    porId(id).hidden = indice !== 2;
  }
  porId("interpretation").textContent = indice === 2
    ? "Total mensual a cubrir ÷ horas facturables al mes."
    : "";
  porId("error").hidden = true;
  porId("back").hidden = indice === 0;
  porId("next").textContent = indice === pasos.length - 1 ? "Ver mi recorrido" : "Continuar";
  const campos = porId("fields");
  campos.replaceChildren();
  if (gastos[paso.filas]) {
    mostrarFormularioGastos(campos, paso.filas);
  } else if (paso.filas === "ofertas") {
    datos.ofertas.forEach((fila, i) => camposOferta(campos, fila, i));
    const agregar = nodo("button", "Agregar otro producto o servicio", "secondary");
    agregar.type = "button";
    agregar.addEventListener("click", () => {
      datos.ofertas.push(inicial().ofertas[0]);
      mostrar(actual, false);
      campos.querySelector("fieldset:last-of-type input, fieldset:last-of-type select")?.focus();
    });
    campos.append(agregar);
  } else {
    crearCampo(campos, datos, "horasDia", "Horas facturables por día", { numero: true, requerido: true });
    crearCampo(campos, datos, "dias", "Días de trabajo al mes", { numero: true, requerido: true });
    crearCampo(campos, datos, "margen", "Margen sobre la tarifa final (%)", { numero: true, requerido: true });
    crearCampo(campos, datos, "notas", "Notas sobre tu tarifa (opcional)", {
      multilinea: true, ejemplo: "Ejemplo: Voy a revisar cuántas horas puedo facturar por semana y reservar parte del margen para renovar mis herramientas."
    });
  }
  actualizar();
  if (enfocar) porId("step-title").focus();
}

pasos.forEach((paso, indice) => {
  const item = nodo("li");
  const boton = nodo("button", `${indice + 1}. ${paso.titulo}`);
  boton.type = "button";
  boton.addEventListener("click", () => abrirModulo(indice));
  agregarTarjeta(paso, indice);
  item.append(boton);
  porId("steps").append(item);
});

porId("step-form").addEventListener("submit", evento => {
  evento.preventDefault();
  const r = actualizar();
  const invalido = primerError(actual);
  if (invalido) {
    const [campo, mensaje] = invalido;
    porId("error").textContent = mensaje;
    porId("error").hidden = false;
    porId(campo).setAttribute("aria-invalid", "true");
    porId(campo).focus();
    return;
  }
  aprobados.add(actual);
  completos = Math.max(completos, actual + 1);
  if (actual < pasos.length - 1) {
    mostrar(actual + 1);
    return;
  }
  llenarLista(porId("summary-values"), [
    ["Costo de vida mensual", importe(r.vida)], ["Costos operativos mensuales", importe(r.operativos)],
    ["Tarifa mínima por hora", importe(r.tarifa)], ["Tarifa por hora con margen", importe(r.tarifaMargen)]
  ]);
  mostrarTarjetas(porId("summary-cards"), r);
  porId("workspace").hidden = true;
  porId("summary").hidden = false;
  actualizar();
  porId("summary-title").focus();
});

porId("back").addEventListener("click", () => mostrar(actual - 1));
porId("review").addEventListener("click", () => mostrar(actual));
porId("example").addEventListener("click", () => {
  if (!confirm("¿Querés cargar el caso de práctica y reemplazar el recorrido actual?")) return;
  datos = caso();
  ediciones.vida = nuevaEdicion("vida");
  ediciones.operativos = nuevaEdicion("operativos");
  aprobados.clear();
  completos = pasos.length;
  mostrar(0);
  porId("notice").textContent = "Caso de práctica cargado.";
});
porId("reset").addEventListener("click", () => {
  if (!confirm("¿Querés borrar los datos de este recorrido?")) return;
  datos = inicial();
  ediciones.vida = nuevaEdicion("vida");
  ediciones.operativos = nuevaEdicion("operativos");
  aprobados.clear();
  completos = 0;
  mostrar(0);
  porId("notice").textContent = "Se borraron los datos del recorrido.";
});
mostrarVideo("welcome-video", videoBienvenida, "h2");
mostrar(0, false);
reflejarPerfil();
leerPagina(false);
