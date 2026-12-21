const entrada = document.getElementById("password");
const alternar = entrada.nextElementSibling;
alternar.hidden = false;
alternar.addEventListener("click", () => {
  const visible = entrada.type === "password";
  entrada.type = visible ? "text" : "password";
  alternar.setAttribute("aria-label", visible ? "Ocultar contraseña" : "Mostrar contraseña");
});
