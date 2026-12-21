const panel = document.getElementById("panel-catalogo");
let cargando = false;

document.addEventListener("click", async (evento) => {
  const enlace = evento.target.closest("a[data-panel]");
  if (!enlace || evento.button !== 0 || evento.ctrlKey || evento.metaKey ||
      evento.shiftKey || evento.altKey || !panel.showModal) return;

  evento.preventDefault();
  if (cargando) return;
  cargando = true;
  const acciones = enlace.closest(".acciones");
  if (acciones) cerrarAcciones(acciones);

  try {
    const respuesta = await fetch(enlace.href);
    const pagina = new DOMParser().parseFromString(await respuesta.text(), "text/html");
    const formulario = pagina.querySelector(".formulario-catalogo");
    if (!respuesta.ok || !formulario) {
      location.assign(enlace.href);
      return;
    }
    panel.replaceChildren(formulario);
    panel.showModal();
    formulario.elements.nombre.focus();
  } catch {
    location.assign(enlace.href);
  } finally {
    cargando = false;
  }
});

panel.addEventListener("cancel", (evento) => {
  if (panel.hasAttribute("aria-busy")) evento.preventDefault();
});

panel.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  if (panel.hasAttribute("aria-busy")) return;
  const formulario = evento.target;
  const aviso = formulario.querySelector(".alerta");
  const guardar = formulario.querySelector("footer button");
  aviso.hidden = true;
  formulario.querySelectorAll('[aria-invalid="true"]').forEach((campo) => {
    campo.removeAttribute("aria-invalid");
    formulario.querySelector("#" + campo.id + "-nota").textContent = "";
  });
  panel.setAttribute("aria-busy", "true");
  guardar.disabled = true;
  guardar.textContent = "Guardando…";

  try {
    // Laravel devuelve 422 al validar. Dejamos que la navegación consuma el mensaje flash del 302.
    const respuesta = await fetch(formulario.action, {
      method: "POST",
      body: new FormData(formulario),
      headers: { Accept: "application/json" },
      redirect: "manual",
    });
    if (respuesta.type === "opaqueredirect") {
      location.assign(formulario.querySelector("footer a").href);
      return;
    }
    if (respuesta.status === 422) {
      const { errors } = await respuesta.json();
      for (const [nombre, mensajes] of Object.entries(errors)) {
        const campo = formulario.elements.namedItem(nombre);
        campo.setAttribute("aria-invalid", "true");
        formulario.querySelector("#" + campo.id + "-nota").textContent = mensajes[0];
      }
      formulario.querySelector('[aria-invalid="true"]').focus();
      return;
    }
    aviso.textContent = [401, 419].includes(respuesta.status)
      ? "La sesión venció. Vuelve a iniciar sesión para guardar."
      : "No se pudo guardar el registro. Inténtalo de nuevo.";
  } catch {
    aviso.textContent = "No se pudo confirmar el guardado. Revisa la conexión y el listado antes de reintentar.";
  } finally {
    panel.removeAttribute("aria-busy");
    guardar.disabled = false;
    guardar.textContent = "Guardar";
  }
  aviso.hidden = false;
  aviso.scrollIntoView({ block: "nearest" });
});
