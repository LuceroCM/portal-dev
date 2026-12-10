function renderPlanteles(items) {
  $("#plantelCount").textContent = `${items.length} ${items.length === 1 ? "PLANTEL" : "PLANTELES"}`;
  $("#plantelList").innerHTML = items.length ? items.map(p => `
    <article class="plantel-item">
      <div class="plantel-badge">${escapeHTML(p.siglas)}</div>
      <div class="plantel-info"><h3>${escapeHTML(p.nombre)}</h3>
      <p>${escapeHTML(p.municipio)} · <span class="plantel-type">${escapeHTML(p.tipo)}</span></p></div>
      <button class="arrow-link" title="Ver información" data-plantel="${p.id}">↗</button>
    </article>`).join("") : `<div class="empty-state">No encontramos planteles con esos criterios.</div>`;
}

async function loadPlanteles() {
  const q = $("#plantelSearch").value.trim();
  const tipo = $("#plantelType").value;
  const params = new URLSearchParams({ q, tipo });
  try {
    renderPlanteles(await getJSON(`/api/planteles?${params}`));
  } catch (e) {
    $("#plantelList").innerHTML = `<div class="empty-state">${escapeHTML(e.message)}</div>`;
  }
}

async function initPlanteles() {
  $("#plantelSearch")?.addEventListener("input", loadPlanteles);
  $("#plantelType")?.addEventListener("change", loadPlanteles);

  document.addEventListener("click", e => {
    const plantelBtn = e.target.closest("[data-plantel]");
    if (!plantelBtn) return;
    const p = state.planteles.find(x => x.id === Number(plantelBtn.dataset.plantel));
    if (p) {
      $("#toast").textContent = `${p.nombre} · ${p.municipio}`;
      $("#toast").classList.add("show");
      setTimeout(() => $("#toast").classList.remove("show"), 2500);
    }
  });

  try {
    state.planteles = await getJSON("/api/planteles");
    renderPlanteles(state.planteles);
    const names = [...new Set(state.planteles.map(p =>
      p.nombre
        .replace(/^Instituto Tecnológico Superior de /, "ITS de ")
        .replace(/^Universidad Tecnológica de /, "UT de ")
        .replace(/^Universidad Politécnica de /, "UP de ")
    ))];
    if ($("#careerPlantel")) {
      $("#careerPlantel").innerHTML = `<option value="">Todos los planteles</option>` + names.map(n => `<option>${escapeHTML(n)}</option>`).join("");
    }
  } catch (e) {
    $("#plantelList").innerHTML = `<div class="empty-state">No se pudo conectar con el servidor.</div>`;
  }
}