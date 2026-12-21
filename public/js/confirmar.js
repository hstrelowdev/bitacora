const confirmacion = document.getElementById("confirmacion");

document.addEventListener("submit", (evento) => {
  const formulario = evento.target;
  const { confirmar, advertencia } = formulario.dataset;
  if (!confirmar) return;

  evento.preventDefault();
  const acciones = formulario.closest(".acciones");
  if (acciones) cerrarAcciones(acciones);
  confirmacion.querySelector("#pregunta").textContent = confirmar;
  confirmacion.querySelector("#advertencia").textContent = advertencia;
  confirmacion.returnValue = "";
  confirmacion.showModal();
  confirmacion.addEventListener("close", () => {
    if (confirmacion.returnValue === "eliminar") formulario.submit();
  }, { once: true });
});
