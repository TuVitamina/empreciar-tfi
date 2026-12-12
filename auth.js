"use strict";

(async function iniciarAcceso() {
  const pantalla = document.getElementById("sign-in-page");
  const entrar = document.getElementById("sign-in-google");
  const reintentar = document.getElementById("sign-in-retry");
  const estado = document.getElementById("sign-in-status");
  const barra = document.getElementById("app-sidebar");
  const aplicacion = document.getElementById("app-main");
  const botonesSalida = document.querySelectorAll("[data-sign-out-status]");
  const dialogoSalida = document.getElementById("sign-out-dialog");
  let estadoSalida;
  let cerrandoSesion = false;
  const destino = new URL("./", location.href);
  const errorConexion = "No pudimos comprobar el acceso. Revisá tu conexión e intentá de nuevo.";

  reintentar.addEventListener("click", () => location.reload());

  function mostrarError(mensaje) {
    estado.textContent = mensaje;
    entrar.hidden = true;
    reintentar.hidden = false;
  }

  try {
    const cliente = window.supabase.createClient(
      "https://zusmkzwijdtamjwvjisa.supabase.co",
      "sb_publishable_scP9cF8c4o8BlmpJ3FKKVA_RqsbsN1I",
      { auth: { flowType: "pkce" } }
    );

    const llegada = new URL(location.href);
    const errorGoogle = llegada.searchParams.has("error") ||
      new URLSearchParams(llegada.hash.slice(1)).has("error");
    const vuelveDeGoogle = llegada.searchParams.has("code") || errorGoogle;
    const { data: { session }, error } = await cliente.auth.getSession();

    if (vuelveDeGoogle && (!session || errorGoogle)) {
      history.replaceState(history.state, "", destino);
      estado.textContent = "No pudimos iniciar sesión con Google. Volvé a intentarlo.";
    } else if (error) {
      mostrarError(errorConexion);
      return;
    } else {
      estado.textContent = "";
    }

    entrar.disabled = false;
    entrar.addEventListener("click", async () => {
      entrar.disabled = true;
      estado.textContent = "Abriendo Google…";
      try {
        const { error: errorIngreso } = await cliente.auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo: destino.href }
        });
        if (!errorIngreso) return;
      } catch {
        // El botón queda disponible para un nuevo intento.
      }
      estado.textContent = "No pudimos abrir el acceso con Google. Volvé a intentarlo.";
      entrar.disabled = false;
    });

    if (!session || errorGoogle) return;

    const { data: { user }, error: errorUsuario } = await cliente.auth.getUser();
    if (errorUsuario || !user) {
      estado.textContent = "No pudimos comprobar tu sesión. Volvé a ingresar con Google.";
      return;
    }

    aplicacion.dataset.userId = user.id;
    document.getElementById("account-email").textContent = user.email || "Correo no disponible";
    cliente.auth.onAuthStateChange((evento, siguiente) => {
      if (evento === "SIGNED_OUT" || (siguiente?.user && siguiente.user.id !== user.id)) {
        delete aplicacion.dataset.userId;
        barra.hidden = true;
        aplicacion.hidden = true;
        location.replace(destino);
      }
    });

    for (const boton of botonesSalida) {
      boton.addEventListener("click", () => {
        estadoSalida = document.getElementById(boton.dataset.signOutStatus);
        estadoSalida.textContent = "";
        dialogoSalida.returnValue = "";
        dialogoSalida.showModal();
      });
    }
    dialogoSalida.addEventListener("close", async () => {
      if (dialogoSalida.returnValue !== "salir" || cerrandoSesion) return;
      cerrandoSesion = true;
      botonesSalida.forEach(boton => { boton.disabled = true; });
      try {
        const { error: errorSalida } = await cliente.auth.signOut({ scope: "local" });
        if (!errorSalida) return;
      } catch {
        // La usuaria puede intentar cerrar sesión de nuevo.
      }
      estadoSalida.textContent = "No pudimos cerrar la sesión. Volvé a intentarlo.";
      cerrandoSesion = false;
      botonesSalida.forEach(boton => { boton.disabled = false; });
    });

    const { iniciarPerfil, iniciarOpiniones } = await import("./app.js?v=fichas-producto-servicio");
    if (!aplicacion.dataset.userId) return;
    iniciarPerfil(cliente.auth, user);
    iniciarOpiniones(cliente.auth, user);
    barra.hidden = false;
    aplicacion.hidden = false;
    pantalla.hidden = true;

    if (vuelveDeGoogle) document.getElementById("home-title").focus();
  } catch {
    mostrarError(errorConexion);
  }
})();
