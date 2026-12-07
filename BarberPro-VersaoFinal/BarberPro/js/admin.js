if (sessionStorage.getItem("barberpro_admin_logado") !== "true") {
  window.location.replace("login.html");
}

const chaveAgendamentos = "barberpro_agendamentos";
const chaveServicos = "barberpro_servicos";
const chaveBarbeiros = "barberpro_barbeiros";

const servicosPadrao = [
  { nome: "Cabelo", preco: 40 },
  { nome: "Barba", preco: 25 },
  { nome: "Cabelo + Barba", preco: 55 }
];

const barbeirosPadrao = [
  { nome: "João", foto: "BarberJoao.png" },
  { nome: "Pedro", foto: "barberPedro.png" },
  { nome: "Henrique", foto: "BarberHenrique.png" }
];

function lerLista(chave, padrao) {
  try {
    const dados = JSON.parse(localStorage.getItem(chave));
    return Array.isArray(dados) ? dados : padrao;
  } catch {
    return padrao;
  }
}

function salvarLista(chave, dados) {
  localStorage.setItem(chave, JSON.stringify(dados));
}

function escapar(texto) {
  return String(texto).replace(/[&<>"']/g, function (caractere) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[caractere];
  });
}

function renderizar() {
  const agendamentos = lerLista(chaveAgendamentos, []);
  const servicos = lerLista(chaveServicos, servicosPadrao);
  const barbeiros = lerLista(chaveBarbeiros, barbeirosPadrao);

  document.getElementById("total-agendamentos").textContent = agendamentos.length;
  document.getElementById("total-servicos").textContent = servicos.length;
  document.getElementById("total-barbeiros").textContent = barbeiros.length;

  const listaAgendamentos = document.getElementById("lista-agendamentos");
  if (!agendamentos.length) {
    listaAgendamentos.innerHTML = '<p class="admin-vazio">Nenhum agendamento foi registrado neste navegador.</p>';
  } else {
    listaAgendamentos.innerHTML = '<table class="admin-tabela"><thead><tr><th>Cliente</th><th>Serviço</th><th>Barbeiro</th><th>Data</th><th>Horário</th><th>Valor</th></tr></thead><tbody>' +
      agendamentos.map(function (item) {
        return `<tr><td>${escapar(item.nome || "Cliente")}</td><td>${escapar(item.servico)}</td><td>${escapar(item.barbeiro)}</td><td>${escapar(item.data)}</td><td>${escapar(item.horario)}</td><td>R$ ${Number(item.preco || 0).toFixed(2).replace(".", ",")}</td></tr>`;
      }).join("") + "</tbody></table>";
  }

  document.getElementById("lista-servicos").innerHTML = servicos.map(function (item, indice) {
    return `<div class="admin-item"><div><strong>${escapar(item.nome)}</strong><small>R$ ${Number(item.preco).toFixed(2).replace(".", ",")}</small></div><div class="admin-acoes"><button data-editar-servico="${indice}">Editar</button><button data-remover-servico="${indice}">Remover</button></div></div>`;
  }).join("") || '<p class="admin-vazio">Nenhum serviço cadastrado.</p>';

  document.getElementById("lista-barbeiros").innerHTML = barbeiros.map(function (item, indice) {
    return `<div class="admin-item"><div><strong>${escapar(item.nome)}</strong><small>${escapar(item.foto || "Sem imagem")}</small></div><div class="admin-acoes"><button data-editar-barbeiro="${indice}">Editar</button><button data-remover-barbeiro="${indice}">Remover</button></div></div>`;
  }).join("") || '<p class="admin-vazio">Nenhum barbeiro cadastrado.</p>';
}

document.querySelectorAll("[data-aba]").forEach(function (botao) {
  botao.addEventListener("click", function () {
    document.querySelectorAll("[data-aba]").forEach(item => item.classList.toggle("ativa", item === botao));
    document.querySelectorAll(".admin-painel").forEach(item => item.classList.toggle("ativo", item.id === `painel-${botao.dataset.aba}`));
  });
});

document.getElementById("form-servico").addEventListener("submit", function (event) {
  event.preventDefault();
  const servicos = lerLista(chaveServicos, servicosPadrao);
  servicos.push({
    nome: document.getElementById("nome-servico").value.trim(),
    preco: Number(document.getElementById("preco-servico").value)
  });
  salvarLista(chaveServicos, servicos);
  this.reset();
  renderizar();
});

document.getElementById("lista-servicos").addEventListener("click", function (event) {
  const indiceEditar = event.target.dataset.editarServico;
  const indiceRemover = event.target.dataset.removerServico;
  const servicos = lerLista(chaveServicos, servicosPadrao);
  if (indiceEditar !== undefined) {
    const item = servicos[Number(indiceEditar)];
    const nome = prompt("Nome do serviço:", item.nome);
    if (nome === null) return;
    const preco = prompt("Preço do serviço:", item.preco);
    if (preco === null || !nome.trim() || !Number.isFinite(Number(preco)) || Number(preco) < 0) return;
    servicos[Number(indiceEditar)] = { nome: nome.trim(), preco: Number(preco) };
    salvarLista(chaveServicos, servicos);
  }
  if (indiceRemover !== undefined) {
    servicos.splice(Number(indiceRemover), 1);
    salvarLista(chaveServicos, servicos);
  }
  renderizar();
});

document.getElementById("form-barbeiro").addEventListener("submit", function (event) {
  event.preventDefault();
  const barbeiros = lerLista(chaveBarbeiros, barbeirosPadrao);
  barbeiros.push({
    nome: document.getElementById("nome-barbeiro").value.trim(),
    foto: document.getElementById("foto-barbeiro").value.trim()
  });
  salvarLista(chaveBarbeiros, barbeiros);
  this.reset();
  renderizar();
});

document.getElementById("lista-barbeiros").addEventListener("click", function (event) {
  const indiceEditar = event.target.dataset.editarBarbeiro;
  const indiceRemover = event.target.dataset.removerBarbeiro;
  const barbeiros = lerLista(chaveBarbeiros, barbeirosPadrao);
  if (indiceEditar !== undefined) {
    const item = barbeiros[Number(indiceEditar)];
    const nome = prompt("Nome do barbeiro:", item.nome);
    if (nome === null || !nome.trim()) return;
    const foto = prompt("Arquivo da foto:", item.foto || "");
    if (foto === null) return;
    barbeiros[Number(indiceEditar)] = { nome: nome.trim(), foto: foto.trim() };
    salvarLista(chaveBarbeiros, barbeiros);
  }
  if (indiceRemover !== undefined) {
    barbeiros.splice(Number(indiceRemover), 1);
    salvarLista(chaveBarbeiros, barbeiros);
  }
  renderizar();
});

document.getElementById("sair-admin").addEventListener("click", function () {
  sessionStorage.removeItem("barberpro_admin_logado");
  window.location.href = "login.html";
});

renderizar();
