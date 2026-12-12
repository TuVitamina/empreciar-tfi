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
    reflexion: "¿Qué costos crecen cuando producís más? Revisá si ya cubriste tu remuneración en el módulo anterior o si vas a cargar algún gasto específico por unidad o encargo en el módulo 4. Contá cada importe una sola vez.",
    resultado: "Costo operativo mensual", clave: "operativos", filas: "operativos"
  },
  {
    titulo: "Tarifa mínima por hora",
    objetivo: "Calcular cuánto necesitás facturar por hora para cubrir tu costo de vida y los costos de tu emprendimiento.",
    conceptos: "Cada hora que cobrás cubre una parte de tus costos mensuales. Con el mismo total de costos, si podés facturar menos horas, tu tarifa mínima aumenta.",
    actividad: "Estimá las horas facturables promedio por día y cuántos días trabajás al mes. Multiplicamos los dos valores. Después, probá un margen sobre la tarifa por hora y observá cómo cambia.",
    reflexion: "¿Cuántas horas del último encargo pudiste facturar? ¿Qué cambió en tu tarifa cuando probaste con esa cantidad de horas?",
    resultado: "Tarifa mínima por hora", clave: "tarifa"
  },
  {
    titulo: "Precio base financiero",
    objetivo: "Construir un precio base financiero para cada producto o servicio a partir del valor de tu tiempo y los costos específicos de cada unidad o encargo.",
    conceptos: "Multiplicá las horas de la pieza o el encargo por la tarifa por hora con margen del Módulo 3 y sumá los costos directos que todavía no cubre esa tarifa. Así obtenés el precio base financiero. El margen de ganancia sobre el precio base del producto o servicio se trabaja en módulos posteriores.",
    actividad: "Elegí «Crear producto» o «Crear servicio» y revisá el cálculo antes de guardar la ficha. Si un costo de producción corresponde a varias unidades iguales, dividilo por la cantidad de unidades.",
    reflexion: "¿Qué cambiaría si una pieza te llevara más tiempo del que estimaste? Revisá si los costos directos que sumaste ya están cubiertos por tu tarifa.",
    resultado: "Precio base financiero por oferta", filas: "ofertas"
  }
];

const inicial = () => ({
  vida: [],
  operativos: [],
  horasDia: "", dias: "", margen: "30", notas: "", notasVida: "", notasOperativos: "",
  ofertas: []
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
const hoy = new Date();
let preferencias = { moneda: "ARS", mes: hoy.getMonth() + 1, anio: hoy.getFullYear() };
const formateadores = new Map();
const cantidad = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 });
const nombreMes = new Intl.DateTimeFormat("es-AR", { month: "long", timeZone: "UTC" });
const monedaActiva = () => enCasoDePractica ? "ARS" : preferencias.moneda;
let datos = inicial();
let enCasoDePractica = false;
let resumenGenerado = false;

function importe(valor) {
  if (valor === null) return "—";
  const moneda = monedaActiva();
  if (!formateadores.has(moneda)) {
    formateadores.set(moneda, new Intl.NumberFormat("es-AR", { style: "currency", currency: moneda }));
  }
  return formateadores.get(moneda).format(valor);
}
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
let filtroOferta = "Producto";
let borradorOferta = null;
let indiceOferta = null;
let focoCatalogo = "crear-producto";

const fichasOferta = {
  Producto: {
    boton: "crear-producto",
    nombreEjemplo: "Ejemplo: Cuadernillo encuadernado a mano",
    descripcionEjemplo: "Ejemplo: Cuadernillo A5 de 48 páginas con tapa de cartón",
    horas: "Horas de trabajo por unidad",
    costos: "Materiales y otros costos directos por unidad",
    ayuda: "Sumá lo que usás para una sola unidad, como papel, insumos o embalaje individual."
  },
  Servicio: {
    boton: "crear-servicio",
    nombreEjemplo: "Ejemplo: Sesión de fotografía de producto",
    descripcionEjemplo: "Ejemplo: Una sesión de dos horas y entrega de diez fotos editadas",
    horas: "Horas de trabajo por encargo",
    costos: "Gastos específicos del servicio",
    ayuda: "Sumá solo los gastos propios de este encargo, como un traslado, el alquiler de un equipo o una licencia puntual."
  }
};

const paginas = {
  inicio: ["home-page", "home-title"],
  biblioteca: ["library-page", "library-title"],
  perfil: ["profile-page", "profile-title"],
  soporte: ["support-page", "support-title"],
  opiniones: ["feedback-page", "feedback-title"],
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
    descripcion: "Entendé cómo se combinan el valor de tu tiempo y los costos directos. Mirá cómo cargar un producto o servicio e interpretar su ficha antes de definir el precio de venta.",
    video: null
  }
];

let enPagina = "inicio";
const aprobados = new Set();
const frasesProgreso = [
  "Empezá por poner en números cuánto necesitás para sostener tu vida.",
  "Ya sabés cuánto necesitás para vivir. Ahora identificá lo que cuesta sostener tu emprendimiento.",
  "Ya identificaste tus costos. Calculá cuánto necesitás facturar por hora.",
  "Ya tenés una tarifa por hora. Usala para calcular el precio base de lo que hacés.",
  "Ya tenés una base financiera para decidir qué cobrar por tu trabajo."
];

function mostrarPagina(nombre, enfocar = true) {
  if (enPagina === "inicio" && nombre !== "inicio" && porId("welcome-video").querySelector("iframe")) {
    mostrarVideo("welcome-video", videoBienvenida, "h1");
  }
  if (enPagina === "modulos" && nombre !== "modulos" && porId("module-tutorial").querySelector("iframe")) {
    mostrarVideo("module-tutorial", tutoriales[actual], "h3");
  }
  enPagina = nombre;
  porId("course-tools").hidden = nombre !== "modulos";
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
  if (hash === "soporte/datos-guardados") {
    const pregunta = porId("faq-datos-guardados");
    pregunta.open = true;
    mostrarPagina("soporte", false);
    if (enfocar) pregunta.querySelector("summary").focus();
    return;
  }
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

function iniciarPreferencias(auth, usuario) {
  const clave = "preferencias_empreciar";
  const guardadas = usuario.user_metadata?.[clave];
  const formulario = porId("account-settings");
  const moneda = porId("account-currency");
  const mes = porId("account-month");
  const anio = porId("account-year");
  const estado = porId("account-settings-status");
  const boton = formulario.querySelector("button");
  const monedas = new Set([...moneda.options].map(opcion => opcion.value));

  if (monedas.has(guardadas?.moneda)) preferencias.moneda = guardadas.moneda;
  if (Number.isInteger(guardadas?.mes) && guardadas.mes >= 1 && guardadas.mes <= 12) {
    preferencias.mes = guardadas.mes;
  }
  if (Number.isInteger(guardadas?.anio) && guardadas.anio >= 1900 && guardadas.anio <= 9999) {
    preferencias.anio = guardadas.anio;
  }
  for (let indice = 0; indice < 12; indice++) {
    const opcion = nodo("option", nombreMes.format(new Date(Date.UTC(2000, indice, 1))));
    opcion.value = String(indice + 1);
    mes.append(opcion);
  }
  moneda.value = preferencias.moneda;
  mes.value = String(preferencias.mes);
  anio.value = String(preferencias.anio);
  mostrar(actual, false);

  formulario.addEventListener("input", () => { estado.textContent = ""; });
  formulario.addEventListener("submit", async evento => {
    evento.preventDefault();
    if (boton.disabled) return;
    const nuevas = { moneda: moneda.value, mes: Number(mes.value), anio: anio.valueAsNumber };
    boton.disabled = true;
    estado.textContent = "Guardando…";
    try {
      const { error } = await auth.updateUser({ data: { [clave]: nuevas } });
      if (error) throw error;
      preferencias = nuevas;
      actualizar();
      estado.textContent = "Preferencias guardadas.";
    } catch {
      estado.textContent = "No pudimos guardar las preferencias. Volvé a intentarlo.";
    } finally {
      boton.disabled = false;
    }
  });
}

export function iniciarPerfil(auth, usuario) {
  iniciarPreferencias(auth, usuario);
  const claveLocal = `empreciar-perfil-v1:${usuario.id}`;
  const claveOmitido = `${claveLocal}:omitido`;
  const claveRemota = "perfil_empreciar";
  const remoto = usuario.user_metadata?.[claveRemota] ?? {};
  const formulario = porId("profile-form");
  const nombre = porId("profile-name");
  const otra = porId("profile-other");
  const actividadesCampo = porId("profile-activities");
  const opciones = [...actividadesCampo.querySelectorAll('[name="profile-activity"]')];
  const opcionOtra = opciones.find(opcion => opcion.value === "Otra actividad");
  const omitir = porId("profile-skip");
  const borrar = porId("profile-clear");
  const estado = porId("profile-feedback");
  const botones = [...formulario.querySelectorAll("button")];

  let anterior = {};
  let omitidoLocal = false;
  try {
    anterior = JSON.parse(localStorage.getItem(claveLocal)) ?? {};
    omitidoLocal = localStorage.getItem(claveOmitido) === "1";
  } catch {
    // El perfil guardado en la cuenta sigue disponible.
  }

  let pendiente = !remoto.presentado && !omitidoLocal;
  const equivalencias = new Map([
    ["Cine, video y animación", "Cine, video, animación, producción audiovisual y filmmaker"],
    ["Producción audiovisual y filmmaker", "Cine, video, animación, producción audiovisual y filmmaker"],
    ["Audiovisual y cine", "Cine, video, animación, producción audiovisual y filmmaker"],
    ["Artes visuales e ilustración", "Artes visuales, ilustración y fotografía"],
    ["Fotografía", "Artes visuales, ilustración y fotografía"],
    ["Artes visuales (incluye ilustración y fotografía)", "Artes visuales, ilustración y fotografía"],
    ["Gastronomía de identidad, proyectos culinarios y pastelería artesanal", "Gastronomía"]
  ]);
  const actividades = Array.isArray(remoto.actividades)
    ? [...new Set(remoto.actividades.filter(actividad => typeof actividad === "string" && actividad.trim())
      .map(actividad => equivalencias.get(actividad) ?? actividad))]
    : (anterior.actividad ? ["Otra actividad"] : []);
  let teniaDisenoGeneral = actividades.includes("Diseño");
  for (const actividad of actividades) {
    if (actividad === "Diseño") continue;
    if (opciones.some(opcion => opcion.value === actividad)) continue;
    const opcion = document.createElement("input");
    opcion.type = "checkbox";
    opcion.name = "profile-activity";
    opcion.value = actividad;
    const etiqueta = document.createElement("label");
    etiqueta.append(opcion, ` ${actividad} (selección anterior)`);
    const indice = opciones.findIndex(item => item === opcionOtra ||
      item.value.localeCompare(actividad, "es", { sensitivity: "base" }) > 0);
    actividadesCampo.insertBefore(etiqueta, opciones[indice].closest("label"));
    opciones.splice(indice, 0, opcion);
  }
  nombre.value = remoto.nombre ?? anterior.nombre ?? "";
  otra.value = remoto.otra_actividad ?? anterior.actividad ?? "";
  for (const opcion of opciones) opcion.checked = actividades.includes(opcion.value);

  function actualizarAcciones() {
    omitir.hidden = !pendiente;
    borrar.hidden = pendiente;
  }

  function terminarPresentacion() {
    const estabaPendiente = pendiente;
    pendiente = false;
    actualizarAcciones();
    if (estabaPendiente && enPagina === "perfil") location.hash = "inicio";
  }

  async function guardarPerfil(datos, mensaje, { omision = false, limpiar = false } = {}) {
    if (botones.some(boton => boton.disabled)) return;
    botones.forEach(boton => { boton.disabled = true; });
    estado.textContent = "Guardando…";
    try {
      const { error } = await auth.updateUser({ data: {
        [claveRemota]: { ...datos, presentado: true }
      } });
      if (error) throw error;
      if (!omision) {
        try {
          localStorage.removeItem(claveLocal);
        } catch {
          // La copia en la cuenta tiene prioridad sobre la copia anterior.
        }
      }
    } catch {
      if (omision) {
        try {
          localStorage.setItem(claveOmitido, "1");
        } catch {
          // Aunque el navegador no guarde la preferencia, se puede continuar.
        }
        estado.textContent = "";
        terminarPresentacion();
      } else {
        estado.textContent = "No pudimos guardar el perfil. Volvé a intentarlo.";
      }
      return;
    } finally {
      botones.forEach(boton => { boton.disabled = false; });
    }

    if (limpiar) {
      teniaDisenoGeneral = false;
      nombre.value = "";
      otra.value = "";
      opciones.forEach(opcion => { opcion.checked = false; });
    }
    estado.textContent = mensaje;
    terminarPresentacion();
  }

  otra.addEventListener("input", () => {
    if (otra.value.trim()) opcionOtra.checked = true;
  });
  opcionOtra.addEventListener("change", () => {
    if (!opcionOtra.checked) otra.value = "";
  });
  formulario.addEventListener("submit", evento => {
    evento.preventDefault();
    const seleccionadas = opciones.filter(opcion => opcion.checked).map(opcion => opcion.value);
    if (teniaDisenoGeneral) seleccionadas.push("Diseño");
    guardarPerfil({
      nombre: nombre.value.trim(),
      actividades: seleccionadas,
      otra_actividad: opcionOtra.checked ? otra.value.trim() : ""
    }, "Perfil guardado.");
  });
  omitir.addEventListener("click", () => guardarPerfil({}, "", { omision: true }));
  borrar.addEventListener("click", () => guardarPerfil({
    nombre: "", actividades: [], otra_actividad: ""
  }, "Datos del perfil borrados.", { limpiar: true }));

  actualizarAcciones();
}

export function iniciarOpiniones(auth, usuario) {
  const clave = "devolucion_empreciar";
  const guardada = usuario.user_metadata?.[clave];
  const formulario = porId("feedback-form");
  const calificacion = porId("feedback-rating");
  const comentario = porId("feedback-comment");
  const boton = formulario.querySelector('button[type="submit"]');
  const estado = porId("feedback-status");
  const opciones = new Set(["1", "2", "3", "4", "5"]);
  const valorGuardado = String(guardada?.calificacion ?? "");

  if (opciones.has(valorGuardado)) {
    calificacion.value = valorGuardado;
    comentario.value = typeof guardada.comentario === "string" ? guardada.comentario : "";
  }

  formulario.addEventListener("input", () => { estado.textContent = ""; });
  formulario.addEventListener("submit", async evento => {
    evento.preventDefault();
    if (boton.disabled) return;
    if (!opciones.has(calificacion.value)) {
      estado.textContent = "Elegí una calificación para enviar tu devolución.";
      calificacion.focus();
      return;
    }

    const devolucion = {
      calificacion: Number(calificacion.value),
      comentario: comentario.value.trim().slice(0, 500),
      actualizada_en: new Date().toISOString()
    };
    const controles = [boton, calificacion, comentario];
    controles.forEach(control => { control.disabled = true; });
    estado.textContent = "Guardando…";
    try {
      const { error } = await auth.updateUser({ data: { [clave]: devolucion } });
      if (error) throw error;
      estado.textContent = "Devolución enviada.";
    } catch {
      estado.textContent = "No pudimos enviar la devolución. Volvé a intentarlo.";
    } finally {
      controles.forEach(control => { control.disabled = false; });
    }
  });
}

window.addEventListener("hashchange", () => leerPagina());

const botonMenu = porId("sidebar-toggle");

function presentarMenu(abierto) {
  porId("sidebar-panel").hidden = !abierto;
  document.body.classList.toggle("sidebar-collapsed", !abierto);
  botonMenu.setAttribute("aria-expanded", String(abierto));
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
    if (opciones.soloBorrador) {
      opciones.alCambiar();
      return;
    }
    if (!porId("fields").querySelector('[aria-invalid="true"]')) porId("error").hidden = true;
    if (opciones.alCambiar) opciones.alCambiar();
    actualizar();
  });
  host.append(fila);
  return entrada;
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
  const monto = campo("importe", "Importe", { numero: true, requerido: true });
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

function mostrarTarjetasDeGastos(host, grupo) {
  datos[grupo].forEach((gasto, indice) => {
    const tarjeta = nodo("fieldset", undefined, "registro gasto-practica");
    tarjeta.append(nodo("legend", `${gastos[grupo].nombre} ${indice + 1} · En la cuenta`));
    const campos = [
      ["Tipo de gasto", grupo === "operativos" ? gasto.tipo : ""],
      ["Categoría", gasto.categoria],
      ["Descripción", gasto.descripcion],
      ["Fecha", gasto.fecha],
      ["Importe", importe(leerNumero(gasto.importe))],
      ["Frecuencia del importe", gasto.frecuencia]
    ];
    for (const [etiqueta, valor] of campos) {
      if (!valor) continue;
      const campo = nodo("div", undefined, "field");
      campo.append(nodo("strong", etiqueta), nodo("span", valor));
      tarjeta.append(campo);
    }
    host.append(tarjeta);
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

const coloresGrafico = ["#0096a7", "#fab700", "#ea7fa8", "#454844", "#b9bd0c"];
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
  aviso.textContent = segmentos.length ? `La cuenta suma ${importe(0)}. El gráfico aparece cuando sumás un importe mayor que cero.` : "Sumá un gasto a la cuenta para ver cómo se distribuyen tus costos.";
  let inicio = 0;
  const capas = [];
  const filas = segmentos.map((segmento, indice) => {
    const colorBase = coloresGrafico[indice % coloresGrafico.length];
    const vuelta = Math.floor(indice / coloresGrafico.length);
    const mezcla = vuelta % 2 ? "white" : "black";
    const intensidad = Math.ceil(vuelta / 2);
    const color = vuelta ? `color-mix(in srgb, ${colorBase}, ${mezcla} ${60 * intensidad / (intensidad + 1)}%)` : colorBase;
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

function datosDeOferta(resultados, oferta) {
  const horas = leerNumero(oferta.horas);
  return [
    ["Horas de trabajo", horas === null ? "—" : `${cantidad.format(horas)} h`],
    ["Tarifa por hora con margen", importe(resultados.tarifaMargen)],
    ["Margen incluido en la tarifa por hora", `${cantidad.format(leerNumero(datos.margen) ?? 0)} %`],
    ["Valor del tiempo", importe(oferta.trabajo)],
    [fichasOferta[oferta.tipo].costos, importe(oferta.materiales)]
  ];
}

function mostrarVistaOferta() {
  if (!borradorOferta) return;
  const resultados = calcular(datos);
  const oferta = calcularOferta(borradorOferta, resultados.tarifaMargen);
  porId("oferta-error").hidden = true;
  porId("oferta-preview").textContent = importe(oferta.precio);
  llenarLista(porId("oferta-preview-detalle"), [
    ["Tarifa con margen del Módulo 3", importe(resultados.tarifaMargen)],
    ["Valor del tiempo", importe(oferta.trabajo)],
    [fichasOferta[oferta.tipo].costos, importe(oferta.materiales)]
  ]);
}

function abrirFichaOferta(tipo, indice = null) {
  const ficha = fichasOferta[tipo];
  indiceOferta = indice;
  focoCatalogo = indice === null ? ficha.boton : `editar-oferta-${indice}`;
  borradorOferta = indice === null
    ? { tipo, nombre: "", descripcion: "", horas: "", materiales: "" }
    : { ...datos.ofertas[indice] };
  const campos = porId("oferta-campos");
  campos.replaceChildren();
  const campo = (clave, etiqueta, opciones) => crearCampo(campos, borradorOferta, clave, etiqueta, {
    ...opciones, soloBorrador: true, alCambiar: mostrarVistaOferta
  });
  const nombre = campo("nombre", "Nombre", { requerido: true, ejemplo: ficha.nombreEjemplo });
  campo("descripcion", "Descripción (opcional)", { multilinea: true, ejemplo: ficha.descripcionEjemplo });
  campo("horas", ficha.horas, { numero: true, requerido: true });
  const costosDirectos = campo("materiales", `${ficha.costos} (opcional)`, { numero: true });
  const ayuda = nodo("small", `${ficha.ayuda} Si el gasto ya está en Costos operativos, queda cubierto por tu tarifa. Si no tenés gastos adicionales, dejá el campo vacío.`);
  ayuda.id = "oferta-costos-directos-ayuda";
  costosDirectos.setAttribute("aria-describedby", ayuda.id);
  costosDirectos.parentElement.append(ayuda);
  const accion = `Crear ${tipo.toLowerCase()}`;
  porId("oferta-dialog-title").textContent = indice === null ? accion : `Editar ${tipo.toLowerCase()}`;
  porId("oferta-confirmar").textContent = indice === null ? accion : "Guardar cambios";
  mostrarVistaOferta();
  porId("oferta-dialog").showModal();
  nombre.focus();
}

function guardarOferta(evento) {
  evento.preventDefault();
  if (!borradorOferta) return;
  const nombre = borradorOferta.nombre.trim();
  const error = porId("oferta-error");
  const invalido = mostrarError => {
    const [clave, descripcion] = mostrarError;
    error.textContent = descripcion;
    error.hidden = false;
    const campo = porId(`campo-oferta-campos-${clave}`);
    campo.setAttribute("aria-invalid", "true");
    campo.focus();
  };
  const tipo = borradorOferta.tipo;
  const ficha = fichasOferta[tipo];
  if (!nombre) return invalido(["nombre", `Escribí el nombre del ${tipo.toLowerCase()}.`]);
  if (leerNumero(borradorOferta.horas) === null) return invalido(["horas", `Ingresá las ${ficha.horas.toLowerCase()}.`]);
  const { tarifaMargen } = calcular(datos);
  if (calcularOferta(borradorOferta, tarifaMargen).materiales === null) {
    return invalido(["materiales", "Ingresá un importe válido o dejá el campo vacío."]);
  }
  if (tarifaMargen === null) {
    error.textContent = "Completá la tarifa por hora con margen del Módulo 3 para guardar el precio base.";
    error.hidden = false;
    return;
  }
  const oferta = { ...borradorOferta, nombre, descripcion: borradorOferta.descripcion.trim() };
  if (indiceOferta === null) datos.ofertas.push(oferta);
  else datos.ofertas[indiceOferta] = oferta;
  focoCatalogo = indiceOferta === null ? ficha.boton : `editar-oferta-${indiceOferta}`;
  filtroOferta = oferta.tipo;
  porId("oferta-dialog").close();
  actualizar();
  porId("notice").textContent = `${oferta.nombre} quedó guardado en el catálogo.`;
}

const dialogoEliminarOferta = porId("delete-offer-dialog");
let ofertaPorEliminar = null;

dialogoEliminarOferta.addEventListener("close", () => {
  const oferta = ofertaPorEliminar;
  ofertaPorEliminar = null;
  if (dialogoEliminarOferta.returnValue !== "eliminar" || !oferta) return;
  const indice = datos.ofertas.indexOf(oferta);
  if (indice === -1) return;
  datos.ofertas.splice(indice, 1);
  actualizar();
  porId(fichasOferta[oferta.tipo].boton).focus();
  porId("notice").textContent = `${oferta.nombre} se eliminó del catálogo.`;
});

function mostrarTarjetas(elemento, resultados, editable = false) {
  elemento.replaceChildren(...resultados.ofertas.flatMap((oferta, indice) => {
    if (editable && oferta.tipo !== filtroOferta) return [];
    const tarjeta = nodo("article", undefined, "tarjeta-oferta");
    const encabezado = nodo("div", undefined, "oferta-encabezado");
    encabezado.append(nodo("h3", oferta.nombre), nodo("span", oferta.tipo, "oferta-tipo"));
    tarjeta.append(encabezado);
    if (oferta.descripcion) tarjeta.append(nodo("p", oferta.descripcion));
    const detalle = nodo("dl", undefined, "oferta-detalle");
    llenarLista(detalle, datosDeOferta(resultados, oferta));
    const pie = nodo("div", undefined, "oferta-precio");
    pie.append(nodo("strong", "Precio base financiero"), nodo("strong", importe(oferta.precio)));
    tarjeta.append(detalle, pie);
    if (editable) {
      const controles = nodo("div", undefined, "acciones-oferta");
      const editar = nodo("button", "Editar", "secondary");
      editar.type = "button";
      editar.id = `editar-oferta-${indice}`;
      editar.setAttribute("aria-label", `Editar ${oferta.nombre}`);
      editar.addEventListener("click", () => abrirFichaOferta(oferta.tipo, indice));
      const eliminar = nodo("button", "Eliminar", "secondary");
      eliminar.type = "button";
      eliminar.setAttribute("aria-label", `Eliminar ${oferta.nombre}`);
      eliminar.setAttribute("aria-haspopup", "dialog");
      eliminar.addEventListener("click", () => {
        ofertaPorEliminar = datos.ofertas[indice];
        porId("delete-offer-description").textContent = `Si confirmás, «${oferta.nombre}» se eliminará del catálogo.`;
        dialogoEliminarOferta.returnValue = "";
        dialogoEliminarOferta.showModal();
      });
      controles.append(editar, eliminar);
      tarjeta.append(controles);
    }
    return [tarjeta];
  }));
}

function mostrarCatalogo(resultados) {
  const productos = resultados.ofertas.filter(oferta => oferta.tipo === "Producto").length;
  const servicios = resultados.ofertas.length - productos;
  const botonProductos = porId("filtro-productos");
  const botonServicios = porId("filtro-servicios");
  botonProductos.textContent = `Productos (${productos})`;
  botonServicios.textContent = `Servicios (${servicios})`;
  botonProductos.setAttribute("aria-pressed", String(filtroOferta === "Producto"));
  botonServicios.setAttribute("aria-pressed", String(filtroOferta === "Servicio"));
  const hayResultados = filtroOferta === "Producto" ? productos > 0 : servicios > 0;
  porId("catalogo-vacio").textContent = filtroOferta === "Producto" ? "Todavía no creaste productos." : "Todavía no creaste servicios.";
  porId("catalogo-vacio").hidden = hayResultados;
  mostrarTarjetas(porId("catalogo-tarjetas"), resultados, true);
}

for (const [tipo, ficha] of Object.entries(fichasOferta)) {
  porId(ficha.boton).addEventListener("click", () => abrirFichaOferta(tipo));
}
porId("oferta-form").addEventListener("submit", guardarOferta);
porId("oferta-cancelar").addEventListener("click", () => porId("oferta-dialog").close());
porId("oferta-dialog").addEventListener("close", () => {
  borradorOferta = null;
  indiceOferta = null;
  (porId(focoCatalogo) ?? porId(fichasOferta[filtroOferta].boton)).focus();
});
porId("filtro-productos").addEventListener("click", () => {
  filtroOferta = "Producto";
  actualizar();
});
porId("filtro-servicios").addEventListener("click", () => {
  filtroOferta = "Servicio";
  actualizar();
});

function primerError(indice) {
  const paso = pasos[indice];
  if (gastos[paso.filas]) {
    return datos[paso.filas].length ? null : ["campo-gasto-categoria", "Sumá al menos un gasto a la cuenta para continuar."];
  }
  if (paso.filas === "ofertas") {
    return datos.ofertas.length ? null : [fichasOferta[filtroOferta].boton, "Creá al menos un producto o servicio para ver tu recorrido completo."];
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
  porId("example").setAttribute("aria-pressed", String(enCasoDePractica));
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
  const porcentaje = `${Math.round(progreso / pasos.length * 100)} %`;
  if (porId("progress-text").textContent !== porcentaje) {
    porId("progress-text").textContent = porcentaje;
  }
  porId("progress-message").textContent = frasesProgreso[progreso];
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
  if (actual === 3) mostrarCatalogo(r);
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
  const verCatalogo = indice === 3;
  porId("module-result").hidden = verCatalogo;
  porId("crear-ofertas").hidden = !verCatalogo;
  porId("catalogo-ofertas").hidden = !verCatalogo;
  for (const id of ["tarifa-guia", "tarifa-referencias", "tarifa-con-margen"]) {
    porId(id).hidden = indice !== 2;
  }
  porId("interpretation").textContent = indice === 2
    ? "Total mensual a cubrir ÷ horas facturables al mes."
    : "";
  porId("error").hidden = true;
  porId("back").hidden = indice === 0;
  porId("next-label").textContent = indice === pasos.length - 1 ? "Ver mi recorrido" : "Continuar";
  const campos = porId("fields");
  campos.replaceChildren();
  campos.hidden = verCatalogo;
  if (gastos[paso.filas]) {
    if (enCasoDePractica) mostrarTarjetasDeGastos(campos, paso.filas);
    mostrarFormularioGastos(campos, paso.filas);
  } else if (!verCatalogo) {
    crearCampo(campos, datos, "horasDia", "Horas facturables por día", { numero: true, requerido: true });
    crearCampo(campos, datos, "dias", "Días de trabajo al mes", { numero: true, requerido: true });
    crearCampo(campos, datos, "margen", "Margen sobre la tarifa por hora (%)", { numero: true, requerido: true });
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
    if (actual !== pasos.length - 1) porId(campo).setAttribute("aria-invalid", "true");
    porId(campo).focus();
    return;
  }
  aprobados.add(actual);
  completos = Math.max(completos, actual + 1);
  if (actual < pasos.length - 1) {
    mostrar(actual + 1);
    return;
  }
  resumenGenerado = true;
  presentarResumen(r);
});

function presentarResumen(r) {
  mostrarResumen(r);
  porId("workspace").hidden = true;
  porId("summary").hidden = false;
  actualizar();
  porId("summary-title").focus();
}

function mostrarResumen(r) {
  const { mes, anio } = preferencias;
  const fecha = porId("summary-date");
  fecha.dateTime = `${anio}-${String(mes).padStart(2, "0")}`;
  fecha.textContent = `${nombreMes.format(new Date(Date.UTC(anio, mes - 1, 1)))} de ${anio}`;
  porId("summary-currency").textContent = monedaActiva();
  llenarLista(porId("summary-values"), [
    ["Costo de vida mensual", importe(r.vida)], ["Costos operativos mensuales", importe(r.operativos)],
    ["Tarifa mínima por hora", importe(r.tarifa)], ["Tarifa por hora con margen", importe(r.tarifaMargen)]
  ]);
  mostrarTarjetas(porId("summary-cards"), r);
}

porId("back").addEventListener("click", () => mostrar(actual - 1));
porId("review").addEventListener("click", () => mostrar(actual));
const dialogoImpresion = porId("print-dialog");
dialogoImpresion.addEventListener("close", () => {
  if (dialogoImpresion.returnValue === "comenzar") abrirModulo(0);
});

function imprimirRecorrido() {
  if (!resumenGenerado || pasos.some((_, indice) => !aprobados.has(indice) || primerError(indice))) {
    dialogoImpresion.returnValue = "";
    dialogoImpresion.showModal();
    return;
  }

  const resultados = calcular(datos);
  if (enPagina !== "modulos") {
    history.pushState(null, "", "#modulos");
    mostrarPagina("modulos", false);
    presentarResumen(resultados);
  } else {
    mostrarResumen(resultados);
  }

  const titulo = document.title;
  const periodo = porId("summary-date").dateTime;
  document.title = `empreciar-mi-recorrido-${periodo}`;
  document.body.classList.add("imprimir-recorrido");
  window.addEventListener("afterprint", () => {
    document.body.classList.remove("imprimir-recorrido");
    document.title = titulo;
  }, { once: true });
  window.print();
}
porId("download-summary").addEventListener("click", imprimirRecorrido);
porId("account-print").addEventListener("click", imprimirRecorrido);

const dialogoEjemplo = porId("example-dialog");
porId("example").addEventListener("click", () => {
  dialogoEjemplo.returnValue = "";
  dialogoEjemplo.showModal();
});
dialogoEjemplo.addEventListener("close", () => {
  if (dialogoEjemplo.returnValue !== "cargar") return;
  datos = caso();
  enCasoDePractica = true;
  filtroOferta = "Producto";
  ediciones.vida = nuevaEdicion("vida");
  ediciones.operativos = nuevaEdicion("operativos");
  aprobados.clear();
  resumenGenerado = false;
  completos = pasos.length;
  mostrar(0);
  porId("notice").textContent = "Caso de práctica cargado.";
});
const dialogoReinicio = porId("reset-dialog");
porId("reset").addEventListener("click", () => {
  dialogoReinicio.returnValue = "";
  dialogoReinicio.showModal();
});
dialogoReinicio.addEventListener("close", () => {
  if (dialogoReinicio.returnValue !== "reiniciar") return;
  datos = inicial();
  enCasoDePractica = false;
  filtroOferta = "Producto";
  ediciones.vida = nuevaEdicion("vida");
  ediciones.operativos = nuevaEdicion("operativos");
  aprobados.clear();
  resumenGenerado = false;
  completos = 0;
  mostrar(0);
  porId("notice").textContent = "Se borraron los datos del recorrido.";
});
mostrarVideo("welcome-video", videoBienvenida, "h1");
mostrar(0, false);
leerPagina(false);
