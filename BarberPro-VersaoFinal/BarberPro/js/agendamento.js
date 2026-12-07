function carregarConfiguracoesAgendamento() {
  const servicosSalvos = JSON.parse(localStorage.getItem("barberpro_servicos") || "null");
  const barbeirosSalvos = JSON.parse(localStorage.getItem("barberpro_barbeiros") || "null");
  const areaServicos = document.getElementById("opcoes-servicos");
  const areaBarbeiros = document.getElementById("opcoes-barbeiros");

  if (Array.isArray(servicosSalvos) && areaServicos) {
    areaServicos.innerHTML = servicosSalvos.map(function (servico) {
      return `<button class="cartao-escolha" type="button" data-servico="${servico.nome.replace(/"/g, "&quot;")}" data-preco="${Number(servico.preco)}"><span class="escolha-nome">${servico.nome}</span><span class="escolha-descricao">Serviço BarberPro</span><strong>R$ ${Number(servico.preco).toFixed(2).replace(".", ",")}</strong></button>`;
    }).join("");
  }

  if (Array.isArray(barbeirosSalvos) && areaBarbeiros) {
    areaBarbeiros.innerHTML = barbeirosSalvos.map(function (barbeiro) {
      const foto = barbeiro.foto ? barbeiro.foto : "";
      const imagem = foto ? `<img src="${foto}" alt="${barbeiro.nome}">` : "";
      return `<button class="cartao-barbeiro-agendamento" type="button" data-barbeiro="${barbeiro.nome.replace(/"/g, "&quot;")}">${imagem}<span>${barbeiro.nome}</span></button>`;
    }).join("");
  }
}

carregarConfiguracoesAgendamento();

const servicos = document.querySelectorAll("[data-servico]");
const barbeiros = document.querySelectorAll("[data-barbeiro]");
const etapas = document.querySelectorAll(".etapa-agendamento");
const indicadores = document.querySelectorAll("[data-indicador]");
const dataInput = document.getElementById("data-agendamento");
const listaHorarios = document.getElementById("lista-horarios");
const botaoVoltar = document.getElementById("voltar-etapa");
const botaoAvancar = document.getElementById("avancar-etapa");
const formulario = document.getElementById("form-agendamento");
const mensagem = document.getElementById("mensagem-agendamento");
const telaConfirmacao = document.getElementById("tela-confirmacao");
const horariosPadrao = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"];

const dadosAgendamento = {
  servico: "",
  preco: 0,
  barbeiro: "",
  data: "",
  horario: "",
  nome: "",
  telefone: ""
};

let etapaAtual = 1;

function dataLocalAtual() {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function lerAgendamentos() {
  try {
    return JSON.parse(localStorage.getItem("barberpro_agendamentos")) || [];
  } catch {
    return [];
  }
}

function mostrarEtapa(numero) {
  etapaAtual = numero;

  etapas.forEach(function (etapa) {
    etapa.classList.toggle("ativa", Number(etapa.dataset.etapa) === numero);
  });

  indicadores.forEach(function (indicador) {
    indicador.classList.toggle("ativo", Number(indicador.dataset.indicador) <= numero);
  });

  botaoVoltar.style.display = numero === 1 ? "none" : "flex";
  botaoAvancar.textContent = numero === 4 ? "Confirmar agendamento" : "Continuar";
  mensagem.textContent = "";

  if (numero === 3) {
    renderizarHorarios();
  }

  if (numero === 4) {
    atualizarResumo();
  }
}

function limparErros() {
  document.querySelectorAll(".erro-etapa").forEach(function (erro) {
    erro.textContent = "";
  });
}

servicos.forEach(function (cartao) {
  cartao.addEventListener("click", function () {
    servicos.forEach(function (item) {
      item.classList.remove("selecionado");
    });

    cartao.classList.add("selecionado");
    dadosAgendamento.servico = cartao.dataset.servico;
    dadosAgendamento.preco = Number(cartao.dataset.preco);
    document.getElementById("erro-servico").textContent = "";
  });
});

barbeiros.forEach(function (cartao) {
  cartao.addEventListener("click", function () {
    barbeiros.forEach(function (item) {
      item.classList.remove("selecionado");
    });

    cartao.classList.add("selecionado");
    dadosAgendamento.barbeiro = cartao.dataset.barbeiro;
    dadosAgendamento.horario = "";
    document.getElementById("erro-barbeiro").textContent = "";
  });
});

dataInput.min = dataLocalAtual();
dataInput.value = dataLocalAtual();
dadosAgendamento.data = dataInput.value;

dataInput.addEventListener("change", function () {
  dadosAgendamento.data = dataInput.value;
  dadosAgendamento.horario = "";
  renderizarHorarios();
});

function renderizarHorarios() {
  listaHorarios.innerHTML = "";

  if (!dadosAgendamento.barbeiro) {
    const aviso = document.createElement("p");
    aviso.className = "aviso-horarios";
    aviso.textContent = "Escolha um barbeiro antes de selecionar o horário.";
    listaHorarios.appendChild(aviso);
    return;
  }

  if (!dadosAgendamento.data) {
    const aviso = document.createElement("p");
    aviso.className = "aviso-horarios";
    aviso.textContent = "Escolha uma data para ver os horários.";
    listaHorarios.appendChild(aviso);
    return;
  }

  const agendamentos = lerAgendamentos();
  const horariosOcupados = agendamentos
    .filter(function (agendamento) {
      return agendamento.data === dadosAgendamento.data && agendamento.barbeiro === dadosAgendamento.barbeiro;
    })
    .map(function (agendamento) {
      return agendamento.horario;
    });

  horariosPadrao.forEach(function (horario) {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "horario-opcao";
    botao.textContent = horario;

    if (horariosOcupados.includes(horario)) {
      botao.disabled = true;
      botao.title = "Horário ocupado neste navegador";
    } else {
      if (dadosAgendamento.horario === horario) {
        botao.classList.add("selecionado");
      }

      botao.addEventListener("click", function () {
        dadosAgendamento.horario = horario;
        renderizarHorarios();
        document.getElementById("erro-horario").textContent = "";
      });
    }

    listaHorarios.appendChild(botao);
  });
}

function atualizarResumo() {
  const dataFormatada = dadosAgendamento.data
    ? new Date(`${dadosAgendamento.data}T12:00:00`).toLocaleDateString("pt-BR")
    : "Não selecionada";

  document.getElementById("resumo-servico").textContent = dadosAgendamento.servico || "Não selecionado";
  document.getElementById("resumo-barbeiro").textContent = dadosAgendamento.barbeiro || "Não selecionado";
  document.getElementById("resumo-data").textContent = dataFormatada;
  document.getElementById("resumo-horario").textContent = dadosAgendamento.horario || "Não selecionado";
  document.getElementById("resumo-preco").textContent = `R$ ${dadosAgendamento.preco.toFixed(2).replace(".", ",")}`;
}

function validarEtapa() {
  limparErros();

  if (etapaAtual === 1 && !dadosAgendamento.servico) {
    document.getElementById("erro-servico").textContent = "Selecione um serviço para continuar.";
    return false;
  }

  if (etapaAtual === 2 && !dadosAgendamento.barbeiro) {
    document.getElementById("erro-barbeiro").textContent = "Escolha um barbeiro para continuar.";
    return false;
  }

  if (etapaAtual === 3) {
    if (!dadosAgendamento.data || dadosAgendamento.data < dataLocalAtual()) {
      document.getElementById("erro-horario").textContent = "Escolha uma data válida.";
      return false;
    }

    if (!dadosAgendamento.horario) {
      document.getElementById("erro-horario").textContent = "Escolha um horário disponível.";
      return false;
    }

    const horarioOcupado = lerAgendamentos().some(function (agendamento) {
      return agendamento.data === dadosAgendamento.data &&
        agendamento.barbeiro === dadosAgendamento.barbeiro &&
        agendamento.horario === dadosAgendamento.horario;
    });

    if (horarioOcupado) {
      dadosAgendamento.horario = "";
      renderizarHorarios();
      document.getElementById("erro-horario").textContent = "Esse horário acabou de ser ocupado. Escolha outro.";
      return false;
    }
  }

  if (etapaAtual === 4) {
    const nome = document.getElementById("nome-cliente").value.trim();
    const telefone = document.getElementById("telefone-cliente").value.trim();

    if (nome.length < 3 || telefone.replace(/\D/g, "").length < 10) {
      document.getElementById("erro-dados").textContent = "Informe seu nome e um telefone válido.";
      return false;
    }

    dadosAgendamento.nome = nome;
    dadosAgendamento.telefone = telefone;
  }

  return true;
}

function formatarResumoConfirmado() {
  const resumo = document.getElementById("resumo-confirmado");
  const dataFormatada = new Date(`${dadosAgendamento.data}T12:00:00`).toLocaleDateString("pt-BR");
  const linhas = [
    ["Cliente", dadosAgendamento.nome],
    ["Serviço", dadosAgendamento.servico],
    ["Barbeiro", dadosAgendamento.barbeiro],
    ["Data", dataFormatada],
    ["Horário", dadosAgendamento.horario],
    ["Total", `R$ ${dadosAgendamento.preco.toFixed(2).replace(".", ",")}`]
  ];

  resumo.innerHTML = "<h3>Detalhes</h3>";
  linhas.forEach(function (linha) {
    const paragrafo = document.createElement("p");
    const rotulo = document.createElement("span");
    const valor = document.createElement("strong");
    rotulo.textContent = linha[0];
    valor.textContent = linha[1];
    paragrafo.append(rotulo, valor);
    resumo.appendChild(paragrafo);
  });
}

function confirmarAgendamento() {
  const agendamentos = lerAgendamentos();
  const novoAgendamento = {
    servico: dadosAgendamento.servico,
    preco: dadosAgendamento.preco,
    barbeiro: dadosAgendamento.barbeiro,
    data: dadosAgendamento.data,
    horario: dadosAgendamento.horario,
    nome: dadosAgendamento.nome,
    telefone: dadosAgendamento.telefone
  };

  agendamentos.push(novoAgendamento);
  localStorage.setItem("barberpro_agendamentos", JSON.stringify(agendamentos));
  formatarResumoConfirmado();
  formulario.hidden = true;
  telaConfirmacao.hidden = false;
}

botaoAvancar.addEventListener("click", function () {
  if (!validarEtapa()) {
    return;
  }

  if (etapaAtual < 4) {
    mostrarEtapa(etapaAtual + 1);
    return;
  }

  confirmarAgendamento();
});

botaoVoltar.addEventListener("click", function () {
  if (etapaAtual > 1) {
    mostrarEtapa(etapaAtual - 1);
  }
});

document.getElementById("novo-agendamento").addEventListener("click", function () {
  formulario.reset();
  dadosAgendamento.servico = "";
  dadosAgendamento.preco = 0;
  dadosAgendamento.barbeiro = "";
  dadosAgendamento.data = dataLocalAtual();
  dadosAgendamento.horario = "";
  dadosAgendamento.nome = "";
  dadosAgendamento.telefone = "";

  servicos.forEach(function (item) {
    item.classList.remove("selecionado");
  });

  barbeiros.forEach(function (item) {
    item.classList.remove("selecionado");
  });

  dataInput.value = dadosAgendamento.data;
  telaConfirmacao.hidden = true;
  formulario.hidden = false;
  mostrarEtapa(1);
});

mostrarEtapa(1);
