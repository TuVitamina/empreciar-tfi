"use strict";

const pasos = [
  {
    titulo: "Costo de vida",
    ayuda: "Sumá tus gastos personales y del hogar que necesitás cubrir cada mes con tu actividad.",
    campos: [{ id: "vida", etiqueta: "Costo de vida mensual ($)", pista: "Incluí, por ejemplo, vivienda, alimentación, salud y cuidados." }],
    salida: "Ingreso personal a cubrir", resultado: "vida",
    lectura: "Este importe se incorpora a la tarifa mínima por hora."
  },
  {
    titulo: "Costos operativos",
    ayuda: "Sumá los gastos mensuales que sostienen tu emprendimiento, aunque ese mes vendas menos.",
    campos: [{ id: "operativos", etiqueta: "Costos operativos mensuales ($)", pista: "Por ejemplo, alquiler del taller y servicios. Registrá los materiales de cada pieza en el módulo 4." }],
    salida: "Costos del emprendimiento", resultado: "operativos",
    lectura: "Junto con tu costo de vida, forman el importe mensual que tu actividad necesita cubrir."
  },
  {
    titulo: "Tarifa mínima por hora",
    ayuda: "Estimá cuántas horas por mes podés cobrar como parte de tus productos o servicios.",
    campos: [{ id: "horasMes", etiqueta: "Horas facturables al mes", pista: "Separá el tiempo de producción para encargos o ventas del tiempo general de gestión y difusión.", positivo: true }],
    salida: "Tarifa mínima por hora", resultado: "tarifa",
    lectura: "Dividí el importe mensual a cubrir por las horas facturables del mes. Con menos horas facturables, cada hora debe cubrir más.",
    detalle: [["Costo de vida", "vida"], ["Costos operativos", "operativos"], ["Total mensual a cubrir", "mensual"]]
  },
  {
    titulo: "Precio base",
    ayuda: "Elegí un producto o servicio. Cargá el tiempo y los costos directos de una pieza o un encargo.",
    campos: [
      { id: "nombre", etiqueta: "Producto o servicio (opcional)", texto: true },
      { id: "horasOferta", etiqueta: "Horas de trabajo por pieza o encargo", pista: "Para 2 horas y 30 minutos, ingresá 2,5.", positivo: true },
      { id: "directos", etiqueta: "Costos directos por pieza o encargo ($)", pista: "Por ejemplo, materiales, embalaje o insumos específicos. Si no hay, ingresá 0." }
    ],
    salida: "Precio base por pieza o encargo", resultado: "precio",
    lectura: "El precio base combina el valor de tu tiempo y los costos directos. Si fijás un precio de venta, revisá qué margen, comisiones e impuestos corresponde incorporar.",
    detalle: [["Tarifa mínima por hora", "tarifa"], ["Valor de tu trabajo", "trabajo"], ["Costos directos", "directos"]]
  }
];

const caso = { vida: "420000", operativos: "120000", horasMes: "90", nombre: "Cuadernillo encuadernado a mano", horasOferta: "2,5", directos: "4500" };
const moneda = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" });
const porId = id => document.getElementById(id);
let datos = {};
let actual = 0;

function valido(campo) {
  if (campo.texto) return true;
  const numero = leerNumero(datos[campo.id]);
  return numero !== null && (!campo.positivo || numero > 0);
}

function accesible(indice) {
  return pasos.slice(0, indice).every(paso => paso.campos.every(valido));
}

function verImporte(valor) {
  return valor === null ? "—" : moneda.format(valor);
}

function lista(id, filas) {
  porId(id).replaceChildren(...filas.map(([titulo, valor]) => {
    const fila = document.createElement("div");
    const termino = document.createElement("dt");
    const detalle = document.createElement("dd");
    termino.textContent = titulo;
    detalle.textContent = verImporte(valor);
    fila.append(termino, detalle);
    return fila;
  }));
}

function actualizar() {
  const paso = pasos[actual];
  const resultados = calcular(datos);
  porId("value").textContent = verImporte(resultados[paso.resultado]);
  lista("breakdown", (paso.detalle ?? []).map(([titulo, clave]) => [titulo, resultados[clave]]));
  [...porId("steps").querySelectorAll("button")].forEach((boton, indice) => {
    boton.disabled = !accesible(indice);
    if (indice === actual && porId("summary").hidden) boton.setAttribute("aria-current", "step");
    else boton.removeAttribute("aria-current");
  });
}

function mostrar(indice, enfocar = true) {
  actual = indice;
  const paso = pasos[indice];
  porId("summary").hidden = true;
  porId("workspace").hidden = false;
  porId("step-count").textContent = `Módulo ${indice + 1} de ${pasos.length}`;
  porId("step-title").textContent = paso.titulo;
  porId("step-help").textContent = paso.ayuda;
  porId("result-title").textContent = paso.salida;
  porId("interpretation").textContent = paso.lectura;
  porId("error").hidden = true;
  porId("back").hidden = indice === 0;
  porId("next").textContent = indice === pasos.length - 1 ? "Ver mi recorrido" : "Continuar";
  porId("fields").replaceChildren(...paso.campos.map(campo => {
    const fila = document.createElement("div");
    const etiqueta = document.createElement("label");
    const entrada = document.createElement("input");
    etiqueta.htmlFor = campo.id;
    etiqueta.textContent = campo.etiqueta;
    entrada.id = campo.id;
    entrada.value = datos[campo.id] ?? "";
    entrada.maxLength = campo.texto ? 100 : 14;
    if (!campo.texto) {
      entrada.inputMode = "decimal";
      entrada.required = true;
      entrada.autocomplete = "off";
    }
    entrada.addEventListener("input", () => {
      datos[campo.id] = entrada.value;
      if (valido(campo)) entrada.removeAttribute("aria-invalid");
      if (!porId("fields").querySelector('[aria-invalid="true"]')) porId("error").hidden = true;
      actualizar();
    });
    fila.append(etiqueta, entrada);
    if (campo.pista) {
      const pista = document.createElement("small");
      pista.id = `${campo.id}-pista`;
      pista.textContent = campo.pista;
      entrada.setAttribute("aria-describedby", pista.id);
      fila.append(pista);
    }
    return fila;
  }));
  actualizar();
  if (enfocar) porId("step-title").focus();
}

pasos.forEach((paso, indice) => {
  const item = document.createElement("li");
  const boton = document.createElement("button");
  boton.type = "button";
  boton.textContent = `${indice + 1}. ${paso.titulo}`;
  boton.addEventListener("click", () => mostrar(indice));
  item.append(boton);
  porId("steps").append(item);
});

porId("step-form").addEventListener("submit", evento => {
  evento.preventDefault();
  const invalido = pasos[actual].campos.find(campo => !valido(campo));
  if (invalido) {
    const error = porId("error");
    const entrada = porId(invalido.id);
    error.textContent = `Revisá «${invalido.etiqueta}». Ingresá un número ${invalido.positivo ? "mayor que cero" : "mayor o igual a cero"}, sin separador de miles y con hasta dos decimales.`;
    error.hidden = false;
    entrada.setAttribute("aria-invalid", "true");
    entrada.focus();
    return;
  }
  if (actual < pasos.length - 1) {
    mostrar(actual + 1);
    return;
  }
  const resultados = calcular(datos);
  lista("summary-values", pasos.map(paso => [paso.salida, resultados[paso.resultado]]));
  const producto = datos.nombre?.trim();
  porId("summary-title").textContent = producto ? `Tu recorrido completo · ${producto}` : "Tu recorrido completo";
  porId("workspace").hidden = true;
  porId("summary").hidden = false;
  actualizar();
  porId("summary-title").focus();
});

porId("back").addEventListener("click", () => mostrar(actual - 1));
porId("review").addEventListener("click", () => mostrar(actual));
porId("example").addEventListener("click", () => {
  if (Object.values(datos).some(Boolean) && !confirm("¿Querés reemplazar tus datos por el caso de práctica?")) return;
  datos = { ...caso };
  mostrar(0);
  porId("notice").textContent = "Caso de práctica cargado.";
});
porId("reset").addEventListener("click", () => {
  if (Object.values(datos).some(Boolean) && !confirm("¿Querés borrar los datos de este recorrido?")) return;
  datos = {};
  mostrar(0);
  porId("notice").textContent = "Se borraron los datos del recorrido.";
});

mostrar(0, false);
