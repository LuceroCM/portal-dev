(() => {
  const { state, utils } = window.PortalDET;
  const { escapeHTML, formatSiteLabel, getJSON, showToast } = utils;

  function renderPlanteles(items) {
    state.visiblePlanteles = items;
    const countEl = $("#plantelCount");
    const listEl = $("#plantelList");
    if (countEl) countEl.textContent = `${items.length} ${items.length === 1 ? "PLANTEL" : "PLANTELES"}`;
    if (listEl) {
      listEl.innerHTML = items.length ? items.map(p => `
        <article class="plantel-item" data-plantel-row="${p.id}">
          <div class="plantel-badge">${escapeHTML(p.siglas)}</div>
          <div class="plantel-info">
            <h3>${escapeHTML(p.nombre)}</h3>
            <p>${escapeHTML(p.municipio)} · <span class="plantel-type">${escapeHTML(p.tipo)}</span></p>
            ${p.sitio ? `<a class="plantel-site-link" href="${escapeHTML(p.sitio)}" target="_blank" rel="noopener" title="${escapeHTML(p.sitio)}">${escapeHTML(formatSiteLabel(p.sitio))} ↗</a>` : ""}
          </div>
          ${p.sitio
            ? `<a class="arrow-link" title="Visitar sitio oficial de ${escapeHTML(p.nombre)}" href="${escapeHTML(p.sitio)}" target="_blank" rel="noopener" aria-label="Visitar sitio oficial de ${escapeHTML(p.nombre)}">↗</a>`
            : `<button class="arrow-link" title="Ver información" data-plantel="${p.id}">↗</button>`}
        </article>`).join("") : `<div class="empty-state">No encontramos planteles con esos criterios.</div>`;
    }
    renderPlantelMap(items);
  }

  function renderPlantelMap(items) {
    const group = $("#plantelMapMarkers");
    if (!group) return;
    const coincident = new Map();
    const placed = [];
    const offsets = [[0,0],[48,0],[-48,0],[0,48],[0,-48],[36,36],[-36,36],[36,-36],[-36,-36],[60,24],[-60,-24],[0,72]];

    group.innerHTML = items.map(p => {
      const latitude = Number(p.lat);
      const longitude = Number(p.lon);
      const x = 49.1 + (longitude + 98.6) / 5.05 * 861.79;
      const mercator = value => Math.log(Math.tan(Math.PI / 4 + value * Math.PI / 360));
      const north = mercator(22.47);
      const south = mercator(17.15);
      const y = -2 + (north - mercator(latitude)) / (north - south) * 964;
      const key = `${p.lat},${p.lon}`;
      const offset = coincident.get(key) || 0;
      coincident.set(key, offset + 1);
      const candidates = offset ? offsets.slice(1) : offsets;
      let point = candidates.map(([dx, dy]) => [x + dx, y + dy]).find(([px, py]) => placed.every(([qx, qy]) => Math.hypot(px - qx, py - qy) >= 44));
      if (!point) point = [x + (offset % 2 ? 12 : -12), y + 12];
      placed.push(point);
      return `<g class="map-marker" transform="translate(${point[0]} ${point[1]})" data-map-plantel="${p.id}" tabindex="0" role="button" aria-label="${escapeHTML(p.nombre)} en ${escapeHTML(p.municipio)}"><circle r="20"></circle><text y="5">${escapeHTML(p.id)}</text><title>${escapeHTML(p.nombre)} · ${escapeHTML(p.municipio)}</title></g>`;
    }).join("");

    if ($("#mapCount")) $("#mapCount").textContent = `${items.length} ${items.length === 1 ? "punto" : "puntos"}`;
    if ($("#mapLegendCount")) $("#mapLegendCount").textContent = items.length;
  }

  async function loadPlanteles() {
    const q = $("#plantelSearch")?.value.trim() || "";
    const tipo = $("#plantelType")?.value || "";
    const params = new URLSearchParams({ q, tipo });
    try {
      renderPlanteles(await getJSON(`/api/planteles?${params}`));
    } catch (e) {
      if ($("#plantelList")) $("#plantelList").innerHTML = `<div class="empty-state">${escapeHTML(e.message)}</div>`;
    }
  }

  function selectPlantel(id) {
    const row = $(`[data-plantel-row="${CSS.escape(String(id))}"]`);
    if (!row) return;
    $$(".plantel-item.selected").forEach(item => item.classList.remove("selected"));
    row.classList.add("selected");
    row.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  $("#plantelSearch")?.addEventListener("input", loadPlanteles);
  $("#plantelType")?.addEventListener("change", loadPlanteles);

  document.addEventListener("click", e => {
    const plantelBtn = e.target.closest("[data-plantel]");
    if (plantelBtn) {
      const p = state.planteles.find(x => x.id === Number(plantelBtn.dataset.plantel));
      if (p) showToast(`${p.nombre} · ${p.municipio}`);
    }
    const marker = e.target.closest("[data-map-plantel]");
    if (marker) selectPlantel(marker.dataset.mapPlantel);
  });

  $("#plantelMapMarkers")?.addEventListener("keydown", e => {
    if ((e.key === "Enter" || e.key === " ") && e.target.closest("[data-map-plantel]")) {
      e.preventDefault();
      selectPlantel(e.target.closest("[data-map-plantel]").dataset.mapPlantel);
    }
  });

  window.PortalDET.planteles = { renderPlanteles, loadPlanteles, selectPlantel };
})();