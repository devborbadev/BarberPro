function carregarDadosDaBarbearia() {
  let servicos = null;
  let barbeiros = null;

  try {
    servicos = JSON.parse(localStorage.getItem("barberpro_servicos") || "null");
    barbeiros = JSON.parse(localStorage.getItem("barberpro_barbeiros") || "null");
  } catch {
    servicos = null;
    barbeiros = null;
  }

  const areaServicos = document.querySelector("#servicos .lista-cards-servicos");
  const areaBarbeiros = document.querySelector("#barbeiros .lista-cards-barbeiros");

  if (Array.isArray(servicos) && areaServicos) {
    areaServicos.innerHTML = servicos.map(function (servico) {
      return `<div class="card-servico"><h3>${servico.nome}</h3><p class="preco-servico">R$ ${Number(servico.preco).toFixed(2).replace(".", ",")}</p></div>`;
    }).join("");
  }

  if (Array.isArray(barbeiros) && areaBarbeiros) {
    areaBarbeiros.innerHTML = barbeiros.map(function (barbeiro) {
      const foto = barbeiro.foto ? `<img src="${barbeiro.foto}" alt="${barbeiro.nome}">` : "";
      return `<div class="card-barbeiro"><div class="foto-barbeiro">${foto}</div><h3>${barbeiro.nome}</h3></div>`;
    }).join("");
  }
}

const coordenadasBarberPro = [-27.5480076, -48.4982175];

function iniciarMapa() {
  const elementoMapa = document.getElementById("mapa");

  if (!elementoMapa || typeof L === "undefined") {
    return;
  }

  const mapa = L.map(elementoMapa, {
    scrollWheelZoom: false
  }).setView(coordenadasBarberPro, 16);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19
  }).addTo(mapa);

  L.marker(coordenadasBarberPro)
    .addTo(mapa)
    .bindPopup("BarberPro")
    .openPopup();

  setTimeout(function () {
    mapa.invalidateSize();
  }, 250);
}

function iniciarHomepage() {
  carregarDadosDaBarbearia();
  iniciarMapa();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", iniciarHomepage);
} else {
  iniciarHomepage();
}
