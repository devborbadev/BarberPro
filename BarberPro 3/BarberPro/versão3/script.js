// Inicializa o mapa na localização do SENAI Florianópolis
const coordenadasSenai = [-27.5480076, -48.4982175];

const mapa = L.map("mapa").setView(coordenadasSenai, 17);

// Carrega as imagens do mapa (ruas, quadras e terrenos)
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  maxZoom: 19,
}).addTo(mapa);

// Marca o endereço do SENAI
L.marker(coordenadasSenai).addTo(mapa).bindPopup("BarberPro").openPopup();
