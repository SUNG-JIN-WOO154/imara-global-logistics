(() => {
  const R = window.IMARA_ROUTES, box = document.getElementById('imara-map');
  if (!R || !box) return;
  const TXT = {
    en: { origin: 'Origin · Port of Dar es Salaam', dest: 'Destinations', from: 'From the Port of Dar es Salaam', line: 'Link (not the road itinerary)', quote: 'Request a quote', reset: 'Show all', fail: 'The map could not be loaded. Our destinations are listed below.', tz: 'Tanzania' },
    fr: { origin: 'Départ · Port de Dar es Salaam', dest: 'Destinations', from: 'Au départ du port de Dar es Salaam', line: 'Liaison (pas le trajet routier)', quote: 'Demander un devis', reset: 'Tout voir', fail: "La carte n'a pas pu être chargée. Nos destinations sont indiquées ci-dessous.", tz: 'Tanzanie' },
    sw: { origin: 'Mwanzo · Bandari ya Dar es Salaam', dest: 'Maeneo ya kufikisha', from: 'Kutoka Bandari ya Dar es Salaam', line: 'Muunganisho (si njia halisi ya barabara)', quote: 'Omba makadirio', reset: 'Onyesha yote', fail: 'Ramani haikuweza kupakiwa. Maeneo yetu yameorodheshwa hapa chini.', tz: 'Tanzania' }
  };
  const lang = () => TXT[document.documentElement.lang] ? document.documentElement.lang : 'en';
  const li = () => ['en', 'fr', 'sw'].indexOf(lang());

  /* Country cards and form options, built from the list above */
  const dest = document.querySelector('#routes .dest');
  const select = document.getElementById('destination');
  if (select) select.length = 1;
  R.countries.forEach((c) => {
    const card = dest.querySelector(`[data-country="${c.code}"]`);
    if (card) card.querySelector('ul').replaceChildren(...c.cities.map((v) => Object.assign(document.createElement('li'), { textContent: v.name })));
    if (select) c.cities.forEach((v) => select.add(new Option(v.name, v.name)));
  });

  const legend = document.getElementById('map-legend');
  function drawLegend() {
    const t = TXT[lang()];
    legend.innerHTML = `<span><i class="k-origin"></i>${t.origin}</span>` +
      R.countries.map((c) => `<span><i style="background:${c.color}"></i>${c.flag} ${c.name[li()]}</span>`).join('') +
      `<span><i class="k-line"></i>${t.line}</span>`;
  }

  let map, markers = [];
  function popup(m) {
    const t = TXT[lang()];
    if (!m.c) return `<b>🇹🇿 ${R.origin.name}</b><span>${t.tz}</span><em>${t.origin}</em>`;
    return `<b>${m.c.flag} ${m.city.name}</b><span>${m.c.name[li()]}</span><em>${t.from}</em><a href="#quote" data-city="${m.city.name}">${t.quote}</a>`;
  }
  function relabel() {
    drawLegend();
    markers.forEach((m) => m.marker.setPopupContent(popup(m)));
    const b = document.getElementById('map-reset'); if (b) b.textContent = TXT[lang()].reset;
    if (!map && box.classList.contains('failed')) box.textContent = TXT[lang()].fail;
  }

  // gentle arc between two points: a visual link, not a road
  function arc(a, b, bend) {
    const mid = [(a[0] + b[0]) / 2 + (b[1] - a[1]) * bend, (a[1] + b[1]) / 2 - (b[0] - a[0]) * bend];
    return Array.from({ length: 61 }, (_, k) => {
      const s = k / 60, u = 1 - s;
      return [0, 1].map((n) => u * u * a[n] + 2 * u * s * mid[n] + s * s * b[n]);
    });
  }

  function build() {
    if (!window.L) { box.classList.add('failed'); box.textContent = TXT[lang()].fail; return; }
    const touch = matchMedia('(pointer: coarse)').matches;
    map = L.map(box, { scrollWheelZoom: false, dragging: !touch, zoomSnap: 0.25 });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 12, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
    const points = [R.origin.at, ...R.countries.flatMap((c) => c.cities.map((v) => v.at))];
    const bounds = L.latLngBounds(points);
    const fit = () => map.fitBounds(bounds, { paddingTopLeft: [55, 70], paddingBottomRight: [80, 55] });
    fit();

    let n = 0;
    R.countries.forEach((c) => c.cities.forEach((city, k) => {
      const path = arc(R.origin.at, city.at, 0.07 + k * 0.035);
      L.polyline(path, { color: '#071A2E', weight: 6, opacity: 0.85, interactive: false, className: 'r-base' }).addTo(map);
      const line = L.polyline(path, { color: c.color, weight: 2.5, dashArray: '9 9', interactive: false, className: 'r-flow' }).addTo(map);
      const icon = L.divIcon({ className: 'pin-wrap', iconSize: [34, 34], iconAnchor: [17, 17], html: `<span class="pin-dot" style="--c:${c.color};--d:${0.3 + n++ * 0.15}s"></span>` });
      const marker = L.marker(city.at, { icon, title: `${city.name}, ${c.name[li()]}`, alt: city.name, riseOnHover: true }).addTo(map);
      const m = { marker, c, city };
      // label side per city, so names do not overlap on small screens
      const side = { Bujumbura: 'left', Kolwezi: 'top', Mukambo: 'bottom' }[city.name] || 'right';
      const offset = { left: [-11, 0], right: [11, 0], top: [0, -11], bottom: [8, 11] }[side];
      marker.bindTooltip(city.name, { permanent: true, direction: side, offset, className: 'city-tip' });
      marker.bindPopup(popup(m), { className: 'imara-pop', autoPanPadding: [56, 62] });
      marker.on('mouseover popupopen', () => line.setStyle({ weight: 5 }));
      marker.on('mouseout popupclose', () => line.setStyle({ weight: 2.5 }));
      markers.push(m);
    }));

    const port = L.marker(R.origin.at, { zIndexOffset: 1000, title: R.origin.name, alt: R.origin.name, icon: L.divIcon({ className: 'pin-wrap', iconSize: [46, 46], iconAnchor: [23, 23], html: '<span class="port-pin">⚓</span>' }) }).addTo(map);
    port.bindTooltip(R.origin.name, { permanent: true, direction: 'bottom', offset: [-18, 20], className: 'city-tip port-tip' });
    const om = { marker: port };
    port.bindPopup(popup(om), { className: 'imara-pop' });
    markers.push(om);

    const Reset = L.Control.extend({ options: { position: 'topright' }, onAdd() {
      const b = L.DomUtil.create('button', 'map-reset'); b.type = 'button'; b.id = 'map-reset'; b.textContent = TXT[lang()].reset;
      L.DomEvent.disableClickPropagation(b); b.onclick = () => { map.closePopup(); fit(); }; return b;
    } });
    map.addControl(new Reset());
    new ResizeObserver(() => { map.invalidateSize(); if (!document.querySelector('.imara-pop')) fit(); }).observe(box);
  }

  // "Request a quote" inside a popup preselects the city
  box.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-city]');
    if (a && select) select.value = a.dataset.city;
  });

  drawLegend();
  new MutationObserver(relabel).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  // build when the visitor arrives at the map, so the animation is seen
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((list) => {
      if (list[0].isIntersecting) { io.disconnect(); build(); }
    }, { threshold: 0.2 });
    io.observe(box);
  } else build();
})();
