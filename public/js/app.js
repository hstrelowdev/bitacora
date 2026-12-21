const barra = document.getElementById("barra-lateral");
const menu = document.getElementById("menu-movil");
const movil = matchMedia("(max-width: 1023px)");

function ubicarBarra() {
  if (movil.matches) {
    menu.append(barra);
  } else {
    menu.close();
    menu.before(barra);
  }
}

ubicarBarra();
movil.addEventListener("change", ubicarBarra);
document.getElementById("abrir-menu").addEventListener("click", () => menu.showModal());

const aviso = document.querySelector(".aviso");
aviso?.querySelector("[data-cerrar]").addEventListener("click", () => aviso.remove());
if (aviso?.classList.contains("exito")) {
  setTimeout(() => aviso.remove(), 5000);
}

function cerrarAcciones(acciones) {
  acciones.open = false;
  acciones.querySelector("summary").focus({ preventScroll: true });
}

document.addEventListener("click", (evento) => {
  const abierto = document.querySelector(".acciones[open]");
  if (abierto && !abierto.contains(evento.target)) abierto.open = false;

  const dialogo = evento.target.closest("dialog");
  if (!dialogo) return;
  const rect = dialogo.getBoundingClientRect();
  const fuera = evento.target === dialogo && (
    evento.clientX < rect.left || evento.clientX > rect.right ||
    evento.clientY < rect.top || evento.clientY > rect.bottom
  );
  if (fuera || evento.target.closest("[data-cerrar]")) {
    evento.preventDefault();
    if (!dialogo.hasAttribute("aria-busy")) dialogo.close();
  }
});

document.addEventListener("keydown", (evento) => {
  const abierto = document.querySelector(".acciones[open]");
  if (evento.key === "Escape" && abierto) cerrarAcciones(abierto);
});

document.addEventListener("toggle", ({ target }) => {
  if (!target.matches(".acciones[open]")) return;
  const espacio = window.innerHeight - target.getBoundingClientRect().bottom;
  target.classList.toggle("hacia-arriba", espacio < 112);
}, true);

const estado = document.querySelector("#formulario-solicitud #estado");
if (estado) {
  const cierre = document.getElementById("fecha_cierre");
  function actualizarCierre() {
    cierre.value = estado.value === "terminada" ? cierre.dataset.fecha : "";
  }
  estado.addEventListener("change", actualizarCierre);
  actualizarCierre();
}

const filtros = document.getElementById("ver-filtros");
if (filtros) {
  filtros.addEventListener("click", () => {
    filtros.setAttribute("aria-expanded", filtros.getAttribute("aria-expanded") !== "true");
  });
  const estados = document.querySelector(".estados");
  const activo = estados.querySelector("[aria-current]");
  if (activo) estados.scrollLeft = activo.offsetLeft - estados.offsetLeft - 12;
  const { desde, hasta } = filtros.form.elements;
  function limitarFechas() {
    desde.max = hasta.value;
    hasta.min = desde.value;
  }
  filtros.form.addEventListener("change", limitarFechas);
  limitarFechas();
}
