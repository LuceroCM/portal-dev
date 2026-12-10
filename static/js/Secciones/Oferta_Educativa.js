function renderPrograms(items) {
  $("#careerCount").textContent = `${items.length} ${items.length === 1 ? "PROGRAMA" : "PROGRAMAS"}`;
  $("#careerList").innerHTML = items.length ? items.map(p => `
    <article class="career-card">
      <div class="career-icon">⌘</div>
      <h3>${escapeHTML(p.carrera)}</h3>
      <div class="career-meta"><span>${escapeHTML(p.nivel)}</span><span>${escapeHTML(p.modalidad)}</span></div>
      <div class="career-plantel">Plantel: <b>${escapeHTML(p.plantel)}</b></div>
    </article>`).join("") : `<div class="empty-state">No hay programas que coincidan con tu búsqueda.</div>`;
}

async function loadPrograms() {
  const q = $("#careerSearch").value.trim();
  const plantel = $("#careerPlantel").value;
  const params = new URLSearchParams({ q, plantel });
  try {
    renderPrograms(await getJSON(`/api/oferta?${params}`));
  } catch (e) {
    $("#careerList").innerHTML = `<div class="empty-state">${escapeHTML(e.message)}</div>`;
  }
}

async function initOfertaEducativa() {
  $("#careerSearch")?.addEventListener("input", loadPrograms);
  $("#careerPlantel")?.addEventListener("change", loadPrograms);
  $$(".topic-chip").forEach(btn => btn.addEventListener("click", () => {
    $("#careerSearch").value = btn.dataset.query;
    loadPrograms();
  }));

  try {
    state.programas = await getJSON("/api/oferta");
    renderPrograms(state.programas);
  } catch (e) {
    $("#careerList").innerHTML = `<div class="empty-state">No se pudo conectar con el servidor.</div>`;
  }
}