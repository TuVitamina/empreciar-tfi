"use strict";

const porId = id => document.getElementById(id);
const estado = porId("admin-status");
const contenido = porId("admin-content");
const ingresar = porId("admin-sign-in");
const actualizar = porId("admin-reload");
const anterior = porId("admin-prev");
const siguiente = porId("admin-next");
const cuentas = porId("admin-accounts");
const sectores = porId("admin-sectors");
const tituloDetalle = porId("admin-accounts-title");
const tarjetas = [...contenido.querySelectorAll("[data-detail]")];
const columnas = [...contenido.querySelectorAll("th")];
const distribucion = porId("admin-ratings");
const porPagina = 25;
const tieneCalificacion = persona => persona.calificacion !== null;
const detalles = {
  cuentas: {
    titulo: "Cuentas registradas",
    columnas: [0, 1, 2, 3, 4, 5],
    vacio: "Todavía no hay cuentas registradas."
  },
  actividad: {
    titulo: "Cuentas con ingreso en los últimos 7 días",
    columnas: [0, 1, 4],
    vacio: "Todavía no hay ingresos en los últimos 7 días."
  },
  perfiles: {
    titulo: "Perfiles con datos",
    columnas: [0, 1, 2],
    vacio: "Todavía no hay perfiles con datos.",
    incluye: persona => Boolean(persona.nombre || persona.actividades.length || persona.otra_actividad)
  },
  devoluciones: {
    titulo: "Devoluciones",
    columnas: [0, 1, 5],
    vacio: "Todavía no hay devoluciones.",
    incluye: tieneCalificacion
  },
  calificacion: {
    titulo: "Calificación promedio",
    columnas: [0, 1, 6],
    vacio: "Todavía no hay calificaciones.",
    incluye: tieneCalificacion
  }
};
const numero = new Intl.NumberFormat("es-AR");
const fecha = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Argentina/Mendoza"
});
let desplazamiento = 0;
let detalleActual = "cuentas";

function mostrarDatos(datos, personas, total, detalle, calificaciones) {
  porId("admin-users").textContent = numero.format(datos.cuentas);
  porId("admin-active").textContent = numero.format(datos.ingresaron_7_dias);
  porId("admin-profiles").textContent = numero.format(datos.perfiles);
  porId("admin-feedback").textContent = numero.format(datos.devoluciones);
  porId("admin-rating").textContent = datos.promedio === null ? "—" : numero.format(datos.promedio) + " / 5";

  sectores.replaceChildren();
  for (const sector of datos.sectores) {
    const fila = document.createElement("li");
    const nombre = document.createElement("span");
    const cantidad = document.createElement("strong");
    nombre.textContent = sector.actividad;
    cantidad.textContent = numero.format(sector.cantidad);
    fila.append(nombre, cantidad);
    sectores.append(fila);
  }
  if (!datos.sectores.length) {
    const vacio = document.createElement("li");
    vacio.textContent = "Todavía no hay actividades declaradas.";
    sectores.append(vacio);
  }

  const vista = detalles[detalle];
  tituloDetalle.textContent = detalle === "calificacion" && datos.promedio !== null
    ? `${vista.titulo} · ${numero.format(datos.promedio)} / 5`
    : vista.titulo;
  tarjetas.forEach(tarjeta => tarjeta.setAttribute("aria-pressed", String(tarjeta.dataset.detail === detalle)));
  columnas.forEach((columna, indice) => { columna.hidden = !vista.columnas.includes(indice); });
  distribucion.replaceChildren();
  distribucion.hidden = detalle !== "calificacion" || total === 0;
  if (!distribucion.hidden) {
    for (let puntaje = 5; puntaje >= 1; puntaje--) {
      const cantidad = calificaciones.filter(persona => persona.calificacion === puntaje).length;
      const item = document.createElement("li");
      item.textContent = `${puntaje} de 5 · ${numero.format(cantidad)} ${cantidad === 1 ? "respuesta" : "respuestas"}`;
      distribucion.append(item);
    }
  }

  cuentas.replaceChildren();
  for (const persona of personas) {
    const fila = cuentas.insertRow();
    const actividades = [...persona.actividades, persona.otra_actividad].filter(Boolean);
    const devolucion = persona.calificacion
      ? [persona.calificacion + " / 5", persona.comentario].filter(Boolean).join("\n")
      : "—";
    const valores = [
      persona.correo,
      persona.nombre,
      actividades.join("\n"),
      persona.alta && fecha.format(new Date(persona.alta)),
      persona.ultimo_ingreso && fecha.format(new Date(persona.ultimo_ingreso)),
      devolucion,
      persona.calificacion ? persona.calificacion + " / 5" : "—"
    ];
    for (const indice of vista.columnas) fila.insertCell().textContent = valores[indice] || "—";
  }
  const hasta = desplazamiento + personas.length;
  porId("admin-page").textContent = total
    ? numero.format(desplazamiento + 1) + "–" + numero.format(hasta) + " de " + numero.format(total)
    : vista.vacio;
  anterior.disabled = desplazamiento === 0;
  siguiente.disabled = hasta >= total;
}

function ocultarDatos() {
  contenido.hidden = true;
  cuentas.replaceChildren();
  sectores.replaceChildren();
  distribucion.replaceChildren();
  contenido.querySelectorAll(".metric-value").forEach(indicador => { indicador.textContent = ""; });
  porId("admin-page").textContent = "";
}

function iniciarPanel() {
  if (!window.supabase) {
    estado.textContent = "No pudimos conectar con Supabase. Recargá la página para reintentar.";
    return;
  }

  const cliente = window.supabase.createClient(
      "https://zusmkzwijdtamjwvjisa.supabase.co",
      "sb_publishable_scP9cF8c4o8BlmpJ3FKKVA_RqsbsN1I",
      { auth: { flowType: "pkce" } }
  );
  let secuencia = 0;
  let usuarioActual = null;
  let paginaFiltrada = null;

  cliente.auth.onAuthStateChange((evento, sesion) => {
    const usuarioSiguiente = sesion?.user.id ?? null;
    if (evento === "SIGNED_OUT" || (usuarioActual && usuarioSiguiente !== usuarioActual)) {
      secuencia++;
      usuarioActual = null;
      desplazamiento = 0;
      detalleActual = "cuentas";
      paginaFiltrada = null;
      ocultarDatos();
      estado.textContent = "Ingresá en empreciar® con tu cuenta administradora y volvé a esta pestaña.";
      ingresar.hidden = false;
      actualizar.disabled = false;
    }
  });

  async function consultarPagina(indice) {
    const { data, error } = await cliente.rpc("empreciar_panel_admin", { p_offset: indice });
    if (error) throw error;
    return data;
  }

  async function cargar(indice = 0, detalle = detalleActual, { enfocar = false, refrescar = false } = {}) {
    const solicitud = ++secuencia;
    actualizar.hidden = false;
    actualizar.disabled = true;
    anterior.disabled = true;
    siguiente.disabled = true;
    ingresar.hidden = true;
    estado.textContent = "Consultando Supabase…";

    try {
      const { data: { session }, error: errorSesion } = await cliente.auth.getSession();
      if (solicitud !== secuencia) return;
      if (errorSesion) throw errorSesion;
      if (!session) {
        paginaFiltrada = null;
        ocultarDatos();
        estado.textContent = "Ingresá en empreciar® con tu cuenta administradora y volvé a esta pestaña.";
        ingresar.hidden = false;
        return;
      }

      if (usuarioActual !== session.user.id || refrescar) paginaFiltrada = null;
      usuarioActual = session.user.id;

      let datos, personas, total, calificaciones;
      if (detalle === "cuentas") {
        datos = await consultarPagina(indice);
        personas = datos.personas;
        total = datos.cuentas;
      } else {
        if (paginaFiltrada?.detalle !== detalle) {
          datos = await consultarPagina(0);
          if (solicitud !== secuencia) return;
          // Supabase ordena por último ingreso. Las primeras filas corresponden al total de los últimos 7 días.
          const incluye = detalles[detalle].incluye;
          const filtradas = incluye ? datos.personas.filter(incluye) : [...datos.personas];
          const esperado = detalle === "actividad" ? datos.ingresaron_7_dias
            : detalle === "perfiles" ? datos.perfiles : datos.devoluciones;
          for (let inicio = porPagina; filtradas.length < esperado && inicio < datos.cuentas; inicio += porPagina) {
            const pagina = await consultarPagina(inicio);
            if (solicitud !== secuencia) return;
            if (!pagina.personas.length) break;
            filtradas.push(...(incluye ? pagina.personas.filter(incluye) : pagina.personas));
          }
          paginaFiltrada = { detalle, datos, personas: incluye ? filtradas : filtradas.slice(0, esperado) };
        }
        datos = paginaFiltrada.datos;
        calificaciones = paginaFiltrada.personas;
        total = calificaciones.length;
        personas = calificaciones.slice(indice, indice + porPagina);
      }
      if (solicitud !== secuencia) return;
      if (!personas.length && indice > 0) {
        await cargar(0, detalle, { enfocar });
        return;
      }

      desplazamiento = indice;
      detalleActual = detalle;
      mostrarDatos(datos, personas, total, detalle, calificaciones);
      contenido.hidden = false;
      if (enfocar) tituloDetalle.focus();
      actualizar.textContent = "Actualizar";
      estado.textContent = "";
    } catch (error) {
      if (solicitud !== secuencia) return;
      paginaFiltrada = null;
      ocultarDatos();
      if (error.code === "42501") {
        estado.textContent = "Tu cuenta no tiene acceso al panel de administración.";
      } else if (error.code === "PGRST202") {
        estado.textContent = "El panel todavía necesita habilitarse en Supabase.";
      } else {
        estado.textContent = "No pudimos consultar el panel. Volvé a intentarlo.";
      }
    } finally {
      if (solicitud === secuencia) actualizar.disabled = false;
    }
  }

  tarjetas.forEach(tarjeta => {
    tarjeta.addEventListener("click", () => cargar(0, tarjeta.dataset.detail, { enfocar: true, refrescar: true }));
  });
  actualizar.addEventListener("click", () => cargar(0, detalleActual, { refrescar: true }));
  anterior.addEventListener("click", () => cargar(desplazamiento - porPagina));
  siguiente.addEventListener("click", () => cargar(desplazamiento + porPagina));
  window.addEventListener("focus", () => {
    if (!ingresar.hidden && !actualizar.disabled) cargar();
  });
  window.addEventListener("pagehide", () => {
    secuencia++;
    paginaFiltrada = null;
    ocultarDatos();
  });
  window.addEventListener("pageshow", evento => {
    if (evento.persisted) cargar();
  });
  cargar();
}

iniciarPanel();
