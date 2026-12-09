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
const porPagina = 25;
const numero = new Intl.NumberFormat("es-AR");
const fecha = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Argentina/Mendoza"
});
let desplazamiento = 0;

function mostrarDatos(datos) {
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

  cuentas.replaceChildren();
  for (const persona of datos.personas) {
    const fila = cuentas.insertRow();
    const actividades = [...persona.actividades, persona.otra_actividad].filter(Boolean);
    const devolucion = persona.calificacion
      ? [persona.calificacion + " / 5", persona.comentario].filter(Boolean).join("\n")
      : "—";
    for (const valor of [
      persona.correo,
      persona.nombre,
      actividades.join("\n"),
      persona.alta && fecha.format(new Date(persona.alta)),
      persona.ultimo_ingreso && fecha.format(new Date(persona.ultimo_ingreso)),
      devolucion
    ]) fila.insertCell().textContent = valor || "—";
  }
  const hasta = desplazamiento + datos.personas.length;
  porId("admin-page").textContent = datos.cuentas
    ? numero.format(desplazamiento + 1) + "–" + numero.format(hasta) + " de " + numero.format(datos.cuentas)
    : "Todavía no hay cuentas registradas.";
  anterior.disabled = desplazamiento === 0;
  siguiente.disabled = hasta >= datos.cuentas;
}

function ocultarDatos() {
  contenido.hidden = true;
  cuentas.replaceChildren();
  sectores.replaceChildren();
  contenido.querySelectorAll("dd").forEach(indicador => { indicador.textContent = ""; });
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

  cliente.auth.onAuthStateChange((evento, sesion) => {
    const usuarioSiguiente = sesion?.user.id ?? null;
    if (evento === "SIGNED_OUT" || (usuarioActual && usuarioSiguiente !== usuarioActual)) {
      secuencia++;
      usuarioActual = null;
      desplazamiento = 0;
      ocultarDatos();
      estado.textContent = "Ingresá en empreciar® con tu cuenta administradora y volvé a esta pestaña.";
      ingresar.hidden = false;
      actualizar.disabled = false;
    }
  });

  async function cargar(indice = 0) {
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
        ocultarDatos();
        estado.textContent = "Ingresá en empreciar® con tu cuenta administradora y volvé a esta pestaña.";
        ingresar.hidden = false;
        return;
      }

      usuarioActual = session.user.id;
      const { data, error } = await cliente.rpc("empreciar_panel_admin", { p_offset: indice });
      if (solicitud !== secuencia) return;
      if (error) throw error;

      if (!data.personas.length && indice > 0) {
        await cargar();
        return;
      }

      desplazamiento = indice;
      mostrarDatos(data);
      contenido.hidden = false;
      actualizar.textContent = "Actualizar";
      estado.textContent = "";
    } catch (error) {
      if (solicitud !== secuencia) return;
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

  actualizar.addEventListener("click", () => cargar());
  anterior.addEventListener("click", () => cargar(desplazamiento - porPagina));
  siguiente.addEventListener("click", () => cargar(desplazamiento + porPagina));
  window.addEventListener("focus", () => {
    if (!ingresar.hidden && !actualizar.disabled) cargar();
  });
  window.addEventListener("pagehide", () => {
    secuencia++;
    ocultarDatos();
  });
  window.addEventListener("pageshow", evento => {
    if (evento.persisted) cargar();
  });
  cargar();
}

iniciarPanel();
