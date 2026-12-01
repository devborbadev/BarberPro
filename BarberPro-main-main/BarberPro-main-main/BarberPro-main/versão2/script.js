const mapa = L.map('mapa').setView([-27.5750, -48.5060], 16);

L.marker([-27.5750, -48.5060])
    .addTo(mapa)
    .bindPopup('BarberPro')
    .openPopup();