const formLogin = document.getElementById("form-login");
const campoEmail = document.getElementById("email");
const campoSenha = document.getElementById("senha");
const alternarSenha = document.getElementById("alternar-senha");
const mensagemLogin = document.getElementById("mensagem-login");

alternarSenha.addEventListener("click", function () {
  const senhaVisivel = campoSenha.type === "text";
  campoSenha.type = senhaVisivel ? "password" : "text";
  alternarSenha.textContent = senhaVisivel ? "Mostrar" : "Ocultar";
  alternarSenha.setAttribute("aria-label", senhaVisivel ? "Mostrar senha" : "Ocultar senha");
});

formLogin.addEventListener("submit", function (event) {
  event.preventDefault();

  document.getElementById("erro-email").textContent = "";
  document.getElementById("erro-senha").textContent = "";
  mensagemLogin.textContent = "";

  const email = campoEmail.value.trim().toLowerCase();
  const senha = campoSenha.value;
  let formularioValido = true;

  if (!email || !campoEmail.validity.valid) {
    document.getElementById("erro-email").textContent = "Digite um e-mail válido.";
    formularioValido = false;
  }

  if (!senha) {
    document.getElementById("erro-senha").textContent = "Digite sua senha.";
    formularioValido = false;
  }

  if (!formularioValido) return;

  if (email === "barberpro2026@gmail.com" && senha === "barberpro2026") {
    sessionStorage.setItem("barberpro_admin_logado", "true");
    window.location.href = "admin.html";
    return;
  }

  if (senha.length < 6) {
    document.getElementById("erro-senha").textContent = "A senha deve ter pelo menos 6 caracteres.";
    return;
  }

  sessionStorage.removeItem("barberpro_admin_logado");
  window.location.href = "agendamento.html";
});
